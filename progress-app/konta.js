/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — konta ucznia na Codeforces i CodeChefie

   Uczeń podaje sam login (w oknie banera, profil.js), a wyniki są publiczne, więc hasła nie potrzebujemy.
   Z tych liczb odblokowują się odznaki i statystyki na banerze (baner.js, faktyZ).
   Zadania z obu serwisów trafiają też do statystyk i mapy aktywności, z dokładnym czasem (elementyKont w postep.js):
   na liście postępów, na stronie z zadaniami OI i OIJ i w panelu admina.

   DANE: training_items_<hasz>_liga/cf i …/cc = { login, rating, max, zadania, sync, lista }, a w „cc” jeszcze hist i do
     rating = teraz (0 = konto bez startów), max = najwyższy w historii, zadania = ile rozwiązanych, sync = kiedy pobraliśmy wszystko
     lista = zaliczone zadania od najnowszego, każde w swoim wierszu: „1234/A 1798556438 Nazwa” (sekundy pierwszego zaliczenia).
     To jeden napis, a nie mapa, bo Firestore indeksuje każde pole mapy i przy paru tysiącach zadań skończyłby się limit dokumentu.
     CodeChef nie podaje nazw (zostaje sam kod) ani sekund, a przy świeżym zgłoszeniu bywa samo „2 hours ago”: taki czas ma „~” i poprawia się później.
     hist = od której strony historii zgłoszeń na CodeChefie pobierać dalej (-1 = mamy całą), do = sekundy najnowszego zgłoszenia, które już znamy.
     Dokument „cc” zapisujemy z merge, bo liczby z profilu i listę zadań pobiera się osobno.
     Dokument „cf” z samym loginem zapisuje też strona konkursu (liga/strona.js); liczby dochodzą przy najbliższym odświeżeniu.
   Codeforces ma publiczne API, które odpowiada przeglądarce; CodeChef idzie przez nasze proxy (szkopul-proxy/worker.js).
   ══════════════════════════════════════════════════════════════════ */

import { doc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, ligaCollection } from "/progress-app/uczniowie.js";
import { PROXY } from "/progress-app/szkopul.js";
import { zadaniaKonta } from "/progress-app/postep.js";
import { odswiezony } from "/olimpiady/olimp.js";

const ODSWIEZ_MS = 6 * 60 * 60 * 1000;
const NOWE_MS = 3 * 60 * 1000;         // przy wejściu na stronę i powrocie do karty pytamy o ostatnie zgłoszenia najwyżej co 3 minuty
const CC_STRON = 9;                    // tyle stron historii z CodeChefa w jednym zapytaniu do proxy (strona = 12 zgłoszeń)
const CC_PRZERWA_MS = 2500;            // i taka przerwa między zapytaniami: szybciej odpytywany CodeChef przestaje odpowiadać
const MAX_ZADAN = 8000;                   // tyle zadań na pewno mieści się w dokumencie (limit 1 MB)
export const KONTA = [
  { id: "cf", nazwa: "Codeforces", link: /codeforces\.com\/profile\/([^/?#\s]+)/i, pobierz: zCodeforces },
  { id: "cc", nazwa: "CodeChef", link: /codechef\.com\/users\/([^/?#\s]+)/i, pobierz: zCodeChefa }
];
export const kontoOf = id => KONTA.find(k => k.id === id);

const doOsoby = t => Object.assign(new Error(t), { doOsoby: true });
const liczba = v => Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
const czekaj = ms => new Promise(r => setTimeout(r, ms));

async function cf(metoda){
  for(let proba = 0; ; proba++){
    let d = null;
    try{ d = await (await fetch("https://codeforces.com/api/" + metoda)).json(); }catch(e){}
    if(d && d.status === "OK") return d.result;
    const opis = (d && d.comment) || "";
    if(/not found/i.test(opis)) throw doOsoby("Nie ma takiego konta na Codeforces. Sprawdź login.");
    if(proba || !/limit/i.test(opis)) throw doOsoby("Codeforces nie odpowiada. Spróbuj za chwilę.");
    await czekaj(2200);      // API przyjmuje jedno zapytanie na dwie sekundy
  }
}
/* zaliczone zgłoszenia → mapa zadań (jak w zadaniaKonta); zostaje najwcześniejszy czas */
function dolicz(zadania, zgloszenia){
  for(const s of zgloszenia){
    if(s.verdict !== "OK" || !s.problem) continue;
    const id = [s.problem.contestId || s.problem.problemsetName, s.problem.index].join("/"), t = s.creationTimeSeconds * 1000, bylo = zadania.get(id);
    if(!bylo || t < bylo.t) zadania.set(id, { t, nazwa: String(s.problem.name || "").replace(/\s+/g, " ").trim() });
  }
  return zadania;
}
const naListe = zadania => [...zadania].sort((a, b) => b[1].t - a[1].t).slice(0, MAX_ZADAN).map(([id, z]) => id + " " + (z.okolo ? "~" : "") + z.t / 1000 + " " + z.nazwa).join("\n");
async function zCodeforces(login){
  const l = encodeURIComponent(login), [u] = await cf("user.info?handles=" + l), zadania = dolicz(new Map(), await cf("user.status?handle=" + l));
  return { login: u.handle, rating: liczba(u.rating), max: liczba(u.maxRating), zadania: zadania.size, lista: naListe(zadania) };
}
async function zCodeChefa(login){
  let d = null;
  try{ d = await (await fetch(PROXY + "/codechef/" + encodeURIComponent(login))).json(); }catch(e){}
  if(d && d.brakKonta) throw doOsoby("Nie ma takiego konta na CodeChefie. Sprawdź login.");
  if(!d || !Number.isFinite(d.solved)) throw doOsoby("CodeChef nie odpowiada. Spróbuj za chwilę.");
  return { login: d.user || login, rating: liczba(d.rating), max: Math.max(liczba(d.max), liczba(d.rating)), zadania: liczba(d.solved) };
}

/* to samo z CodeChefa; dokładny czas zastępuje przybliżony */
function doliczCC(zadania, wiersze){
  for(const w of wiersze){
    if(!w.ok || !(w.t > 0)) continue;
    const t = w.t * 1000, okolo = !!w.okolo, bylo = zadania.get(w.p);
    if(!bylo || (bylo.okolo === okolo ? t < bylo.t : bylo.okolo)) zadania.set(w.p, { t, nazwa: "", okolo });
  }
  return zadania;
}
/* { rows, next, maxPage } od strony `od`; strona 0 = najnowsze */
async function zgloszeniaCC(login, od, ile){
  let d = null;
  try{ d = await (await fetch(PROXY + "/codechef/" + encodeURIComponent(login) + "/submissions?from=" + od + "&pages=" + ile)).json(); }catch(e){}
  if(!d || !Array.isArray(d.rows) || typeof d.maxPage !== "number") throw new Error("CodeChef nie odpowiada.");
  if(d.v !== 2) throw new Error("w Cloudflare jest stara wersja szkopul-proxy/worker.js.");
  if(!d.rows.length && od < d.maxPage) throw new Error("na liście zgłoszeń nie ma czego odczytać.");      // zmienił się układ strony: nie uznajemy tego za pustą historię
  return d;
}

/** Login z tego, co uczeń wpisał albo wkleił (także adres profilu); "" = to nie jest login. */
export function loginZ(id, tekst){
  const t = String(tekst || "").trim(), m = kontoOf(id).link.exec(t), l = m ? m[1] : t.replace(/^@/, "");
  return /^[\w.-]{2,40}$/.test(l) ? l : "";
}
/** Świeży dokument konta. stare = poprzedni; najwyższy rating tego samego konta nigdy nie maleje.
    Kilka miejsc na stronie może poprosić o to samo naraz: idzie wtedy jedno pobieranie. */
const wToku = new Map();
export function pobierzKonto(id, login, stare){
  const klucz = id + "/" + String(login).toLowerCase();
  if(!wToku.has(klucz)) wToku.set(klucz, pobierzCale(id, login, stare).finally(() => wToku.delete(klucz)));
  return wToku.get(klucz);
}
async function pobierzCale(id, login, stare){
  const d = await kontoOf(id).pobierz(login), to = stare && String(stare.login).toLowerCase() === d.login.toLowerCase();
  return { ...d, max: Math.max(d.max, to ? liczba(stare.max) : 0), sync: Date.now(), ...(id === "cc" && !to ? { lista: "", hist: 0, do: 0 } : {}) };      // inne konto: lista od zera
}
/** d = null odłącza konto. Tak samo zapisuje się dokument „olimp” (olimpiady/olimp.js). */
export const zapiszKonto = (hash, id, d) => d ? setDoc(doc(db, ligaCollection(hash), id), d, { merge: id === "cc" }) : deleteDoc(doc(db, ligaCollection(hash), id));

/** Konto starsze niż 6 godzin albo Codeforces sprzed czasu, gdy zapisywaliśmy listę zadań. */
export const doOdswiezenia = (k, id) => !!(k && k.login) && (!(Date.now() - k.sync < ODSWIEZ_MS) || id === "cf" && typeof k.lista !== "string");
/** Odświeża konta starsze niż 6 godzin. dokumenty = { cf, cc, olimp }, zapisz(id, d) = co zrobić z nowymi liczbami.
    Wyniki z olimpiad sprawdza od nowa, gdy w bazie są nowe. Błąd jednego serwisu zostawia jego poprzednie liczby. */
export async function odswiezKonta(dokumenty, zapisz){
  const olimp = odswiezony(dokumenty.olimp).then(o => o && zapisz("olimp", o)).catch(e => console.warn("Wyniki olimpiad:", e));
  await Promise.all(KONTA.filter(k => doOdswiezenia(dokumenty[k.id], k.id)).map(async k => {
    const stare = dokumenty[k.id];
    try{ await zapisz(k.id, await pobierzKonto(k.id, stare.login, stare)); }
    catch(e){ console.warn(k.nazwa + ":", e); }
  }));
  await olimp;
}

const sprawdzone = new Map();          // serwis/login → kiedy ta strona ostatnio pytała
const maly = k => String(k && k.login || "").toLowerCase();
/** Nowe zadania z Codeforces po cichu: przy wejściu na stronę i powrocie do karty. Co 6 godzin idzie całe konto (rating, cofnięte
    zaliczenia), a w międzyczasie tylko 100 ostatnich zgłoszeń; zapis jest wtedy, gdy doszło zadanie.
    wez() = aktualny dokument „cf”, zapisz(dokument) → Promise, zyje() = false przerywa. */
export async function odswiezCodeforces({ wez, zapisz, zyje = () => true }){
  const k = wez(), login = maly(k), cale = doOdswiezenia(k, "cf");
  if(!login || Date.now() - (sprawdzone.get("cf/" + login) || 0) < NOWE_MS || !cale && Date.now() - k.sync < NOWE_MS) return;
  sprawdzone.set("cf/" + login, Date.now());
  try{
    let nowy = null;
    if(cale) nowy = await pobierzKonto("cf", k.login, k);
    else{
      const zadania = zadaniaKonta(k), bylo = zadania.size;
      dolicz(zadania, await cf("user.status?handle=" + encodeURIComponent(k.login) + "&from=1&count=100"));
      if(zadania.size > bylo) nowy = { ...k, zadania: liczba(k.zadania) + zadania.size - bylo, lista: naListe(zadania) };
    }
    if(nowy && zyje() && maly(wez()) === login) await zapisz(nowy);      // w międzyczasie uczeń mógł odłączyć konto albo podać inne
  }catch(e){ console.warn("Codeforces:", e); }
}

/** To samo z CodeChefa. Lista zgłoszeń ma strony po 12, więc historia dochodzi partiami, a przerwana rusza następnym razem dalej
    (nowe zgłoszenia tylko przesuwają stare na dalsze strony, więc nic nie wypada). zapisz(pola) dopisuje same podane pola.
    Zwraca false, gdy CodeChef odmówił albo proxy nie ma nowej wersji: wtedy nie ma co pytać o następne konta. */
export async function odswiezCodechef({ wez, zapisz, zyje = () => true }){
  const login = maly(wez());
  if(!login || Date.now() - (sprawdzone.get("cc/" + login) || 0) < NOWE_MS) return true;
  sprawdzone.set("cc/" + login, Date.now());
  const moje = () => zyje() && maly(wez()) === login, zebrane = [];
  const lista = d => { zebrane.push(...d.rows); return naListe(doliczCC(zadaniaKonta(wez()), zebrane)); };      // zebrane: baza mogła jeszcze nie oddać poprzedniej partii
  const najnowsze = w => Math.max(0, ...w.filter(x => !x.okolo).map(x => x.t));
  try{
    let k = wez(), hist = k.hist || 0;
    if(doOdswiezenia(k, "cc")){
      const n = await pobierzKonto("cc", k.login, k);
      if(!moje()) return true;
      await zapisz(n);
    }
    // nowe zgłoszenia: od najnowszego do ostatniego, które już znamy
    if(k.do){
      const nowe = [];
      let od = 0, mamy = false, tekst = "";
      while(!mamy && od < 15){
        if(od) await czekaj(CC_PRZERWA_MS);
        const d = await zgloszeniaCC(k.login, od, 3);
        if(!moje()) return true;
        nowe.push(...d.rows); tekst = lista(d); od = d.next;
        mamy = od >= d.maxPage || d.rows.some(w => !w.okolo && w.t <= k.do);
      }
      if(!mamy) hist = 0;               // przybyło ponad 180 zgłoszeń: czytamy całość od nowa
      const zmiany = { ...(tekst !== wez().lista ? { lista: tekst } : {}), ...(najnowsze(nowe) > k.do ? { do: najnowsze(nowe) } : {}), ...(mamy ? {} : { hist: 0 }) };
      if(Object.keys(zmiany).length) await zapisz(zmiany);
    }else hist = 0;
    while(hist >= 0){
      if(zebrane.length) await czekaj(CC_PRZERWA_MS);
      if(!moje()) return true;
      const d = await zgloszeniaCC(k.login, hist, CC_STRON), pierwsza = !hist;
      if(!moje()) return true;
      hist = d.next >= d.maxPage ? -1 : d.next;
      await zapisz({ lista: lista(d), hist, ...(pierwsza ? { do: najnowsze(d.rows) } : {}) });
    }
    return true;
  }catch(e){ console.warn("CodeChef:", e); return false; }
}
