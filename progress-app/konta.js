/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — konta ucznia na Codeforces, CodeChefie, AtCoderze i LeetCode

   Uczeń podaje sam login (w oknie banera, profil.js), a wyniki są publiczne, więc hasła nie potrzebujemy.
   Z liczb z Codeforces i CodeChefa odblokowują się odznaki i statystyki na banerze (baner.js, faktyZ).
   Zadania ze wszystkich serwisów trafiają do statystyk i mapy aktywności, z dokładnym czasem (elementyKont w postep.js):
   na liście postępów, na stronie z zadaniami OI i OIJ i w panelu admina.

   DANE: training_items_<hasz>_liga/cf, …/cc, …/ac i …/lc = { login, rating, max, zadania, sync, lista }, a w „cc” jeszcze hist i do
     rating = teraz (0 = konto bez startów), max = najwyższy w historii, zadania = ile rozwiązanych, sync = kiedy pobraliśmy wszystko
     lista = zaliczone zadania od najnowszego, każde w swoim wierszu: „1234/A 1798556438 Nazwa” (sekundy pierwszego zaliczenia).
     To jeden napis, a nie mapa, bo Firestore indeksuje każde pole mapy i przy paru tysiącach zadań skończyłby się limit dokumentu.
     Na AtCoderze wiersz zaczyna się od „abc123/abc123_a” (konkurs i zadanie), na LeetCode od nazwy z adresu zadania.
     LeetCode pokazuje publicznie tylko 20 ostatnich zadań, więc lista rośnie od dnia połączenia konta, a zadania to pełna liczba z profilu.
     Ratingu z AtCodera nie znamy (0), bo AtCoder nie wpuszcza naszego proxy.
     CodeChef nie podaje nazw (zostaje sam kod) ani sekund, a przy świeżym zgłoszeniu bywa samo „2 hours ago”: taki czas ma „~” i poprawia się później.
     hist = od której strony historii zgłoszeń na CodeChefie pobierać dalej (-1 = mamy całą), do = sekundy najnowszego zgłoszenia, które już znamy.
     Dokument „cc” zapisujemy z merge, bo liczby z profilu i listę zadań pobiera się osobno.
     Dokument z samym loginem zapisuje też strona konkursu (liga/strona.js, tylko „cf”) i okno nowego konta (konto/okno.js), gdy serwis akurat
     nie odpowiada; liczby dochodzą przy najbliższym odświeżeniu.
   Codeforces odpowiada przeglądarce, zadania z AtCodera też (z AtCoder Problems, serwisu społeczności). CodeChef, LeetCode
   i nazwy zadań z AtCodera idą przez nasze proxy (szkopul-proxy/worker.js). CodeChef przyjmuje od proxy razem około 10 zapytań na minutę.
   ══════════════════════════════════════════════════════════════════ */

import { doc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, ligaCollection } from "/progress-app/uczniowie.js";
import { PROXY } from "/progress-app/szkopul.js";
import { zadaniaKonta } from "/progress-app/postep.js";
import { odswiezony } from "/olimpiady/olimp.js";

const ODSWIEZ_MS = 6 * 60 * 60 * 1000;
const NOWE_MS = 3 * 60 * 1000;         // przy wejściu na stronę i powrocie do karty pytamy o ostatnie zgłoszenia najwyżej co 3 minuty
const CC_STRON = 3;                    // tyle stron historii z CodeChefa w jednym zapytaniu do proxy (strona = 12 zgłoszeń)
const CC_PRZERWA_MS = 20000;           // i taka przerwa między zapytaniami: razem 9 stron na minutę, a CodeChef przyjmuje około 10
const CC_PROB = 5;                     // tyle razy czekamy, gdy CodeChef prosi o wolniej (np. ktoś inny też właśnie pobiera)
const AC_API = "https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=", AC_STRONA = 500;      // AtCoder Problems oddaje najwyżej 500 zgłoszeń naraz
const MAX_ZADAN = 8000;                   // tyle zadań na pewno mieści się w dokumencie (limit 1 MB)
/* na, z = nazwa w miejscowniku i dopełniaczu; pobierz(login, stare) = całe konto, nowe(login, zadania) = dopisuje ostatnie zadania */
export const KONTA = [
  { id: "cf", nazwa: "Codeforces", na: "Codeforces", z: "Codeforces", profil: "https://codeforces.com/profile/", link: /codeforces\.com\/profile\/([^/?#\s]+)/i, pobierz: zCodeforces, nowe: noweCF },
  { id: "cc", nazwa: "CodeChef", na: "CodeChefie", z: "CodeChefa", profil: "https://www.codechef.com/users/", link: /codechef\.com\/users\/([^/?#\s]+)/i, pobierz: zCodeChefa },
  { id: "ac", nazwa: "AtCoder", na: "AtCoderze", z: "AtCodera", profil: "https://atcoder.jp/users/", link: /atcoder\.jp\/users\/([^/?#\s]+)/i, pobierz: zAtCodera, nowe: noweAC },
  { id: "lc", nazwa: "LeetCode", na: "LeetCode", z: "LeetCode", profil: "https://leetcode.com/u/", link: /leetcode\.com\/(?:u\/)?([^/?#\s]+)/i, pobierz: zLeetCode, nowe: noweLC }
];
export const kontoOf = id => KONTA.find(k => k.id === id);

const doOsoby = t => Object.assign(new Error(t), { doOsoby: true });
const zlyLogin = t => Object.assign(doOsoby(t), { zlyLogin: true });      // serwis odpowiedział, że nie ma takiego konta
const liczba = v => Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
const czekaj = ms => new Promise(r => setTimeout(r, ms));

async function cf(metoda){
  for(let proba = 0; ; proba++){
    let d = null;
    try{ d = await (await fetch("https://codeforces.com/api/" + metoda)).json(); }catch(e){}
    if(d && d.status === "OK") return d.result;
    const opis = (d && d.comment) || "";
    if(/not found/i.test(opis)) throw zlyLogin("Nie ma takiego konta na Codeforces. Sprawdź login.");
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
async function noweCF(login, zadania){ dolicz(zadania, await cf("user.status?handle=" + encodeURIComponent(login) + "&from=1&count=100")); }

/* profil przez nasze proxy */
async function zProxy(id, sciezka, login){
  const k = kontoOf(id);
  let d = null;
  try{ d = await (await fetch(PROXY + sciezka + encodeURIComponent(login))).json(); }catch(e){}
  if(d && d.brakKonta) throw zlyLogin("Nie ma takiego konta na " + k.na + ". Sprawdź login.");
  if(!d || d.error || !d.user) throw doOsoby(k.nazwa + " nie odpowiada. Spróbuj za chwilę.");
  return d;
}
/* zadanie z czasem w sekundach → do mapy, z najwcześniejszym czasem */
function dopisz(zadania, id, t, nazwa){
  const bylo = zadania.get(id), n = String(nazwa || "").replace(/\s+/g, " ").trim();
  if(!bylo || t * 1000 < bylo.t) zadania.set(id, { t: t * 1000, nazwa: n || (bylo ? bylo.nazwa : "") });
}

/* ─ AtCoder ─ */
let nazwyAC = null;
async function noweAC(login, zadania){
  const ostatnie = Math.max(0, ...[...zadania.values()].map(z => z.t / 1000));
  let od = ostatnie ? ostatnie - 24 * 60 * 60 : 0;      // dzień wstecz, bo AtCoder Problems dopisuje zgłoszenia z opóźnieniem
  let user = "";
  const znane = new Map([...zadania.keys()].map(id => [id.split("/")[1], id]));      // to samo zadanie bywa w dwóch konkursach
  for(;;){
    let d = null;
    try{ d = await (await fetch(AC_API + encodeURIComponent(login) + "&from_second=" + od)).json(); }catch(e){}
    if(!Array.isArray(d)) throw doOsoby("AtCoder Problems nie odpowiada. Spróbuj za chwilę.");
    for(const s of d){
      user = s.user_id;
      if(s.result !== "AC") continue;
      const id = znane.get(s.problem_id) || s.contest_id + "/" + s.problem_id;
      znane.set(s.problem_id, id);
      dopisz(zadania, id, s.epoch_second, "");
    }
    if(d.length < AC_STRONA) break;
    od = Math.max(od + 1, d[d.length - 1].epoch_second);
    await czekaj(1100);                // prośba autorów: najwyżej jedno zapytanie na sekundę
  }
  if(![...zadania.values()].some(z => !z.nazwa)) return { user };
  nazwyAC ||= fetch(PROXY + "/atcoder-zadania").then(r => r.json()).then(l => new Map(l.map(p => [p.id, p.name]))).catch(e => { console.warn("Nazwy zadań z AtCodera:", e); nazwyAC = null; return new Map(); });
  const nazwy = await nazwyAC;         // najświeższych zadań może tam jeszcze nie być: nazwa dojdzie później
  for(const [id, z] of zadania) if(!z.nazwa) z.nazwa = String(nazwy.get(id.split("/")[1]) || "").replace(/\s+/g, " ").trim();
  return { user };
}
async function zAtCodera(login, stare){
  const zadania = zadaniaKonta(stare), l = (await noweAC(login, zadania)).user || (stare && stare.login);
  if(!l) throw zlyLogin("Na tym koncie AtCoder nie widać żadnych zgłoszeń. Sprawdź login.");      // AtCoder Problems nie odróżnia nowego konta od literówki
  return { login: l, rating: 0, max: 0, zadania: zadania.size, lista: naListe(zadania) };
}

/* ─ LeetCode ─ */
async function noweLC(login, zadania){
  const d = await zProxy("lc", "/leetcode/", login);
  for(const w of d.rows || []) if(w.p && w.t > 0) dopisz(zadania, w.p, w.t, w.n);
  return d;
}
async function zLeetCode(login, stare){
  const zadania = zadaniaKonta(stare), d = await noweLC(login, zadania);
  return { login: d.user, rating: liczba(d.rating), max: liczba(d.rating), zadania: Math.max(liczba(d.solved), zadania.size), lista: naListe(zadania) };
}

/* ─ CodeChef ─ */
async function zCodeChefa(login){
  const d = await zProxy("cc", "/codechef/", login);
  if(!Number.isFinite(d.solved)) throw doOsoby("CodeChef nie odpowiada. Spróbuj za chwilę.");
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
async function zgloszeniaCC(login, od, ile, moje){
  let d = null;
  for(let proba = 0; ; proba++){
    try{ d = await (await fetch(PROXY + "/codechef/" + encodeURIComponent(login) + "/submissions?from=" + od + "&pages=" + ile)).json(); }catch(e){}
    if(!d || !d.limit || proba === CC_PROB) break;
    await czekaj(30000 + Math.random() * 15000);      // losowo, żeby dwie osoby naraz nie wchodziły sobie w drogę
    if(!moje()) break;
  }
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
  const toSamo = l => !!(stare && stare.login) && String(stare.login).toLowerCase() === l.toLowerCase();
  const d = await kontoOf(id).pobierz(login, toSamo(login) ? stare : null), to = toSamo(d.login);
  return { ...d, max: Math.max(d.max, to ? liczba(stare.max) : 0), sync: Date.now(), ...(id === "cc" && !to ? { lista: "", hist: 0, do: 0 } : {}) };      // inne konto: lista od zera
}
/** d = null odłącza konto. Tak samo zapisuje się dokument „olimp” (olimpiady/olimp.js). */
export const zapiszKonto = (hash, id, d) => d ? setDoc(doc(db, ligaCollection(hash), id), d, { merge: id === "cc" }) : deleteDoc(doc(db, ligaCollection(hash), id));

/** Konto starsze niż 6 godzin albo sprzed czasu, gdy zapisywaliśmy listę zadań. */
export const doOdswiezenia = (k, id) => !!(k && k.login) && (!(Date.now() - k.sync < ODSWIEZ_MS) || id !== "cc" && typeof k.lista !== "string");
/** Odświeża konta starsze niż 6 godzin. dokumenty = { cf, cc, ac, lc, olimp }, zapisz(id, d) = co zrobić z nowymi liczbami.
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
/** Nowe zadania z serwisu po cichu: przy wejściu na stronę i powrocie do karty. wez() = aktualny dokument konta, zapisz(dokument) → Promise,
    zyje() = false przerywa. Zwraca false, gdy nie ma co pytać tego serwisu o następne konta. */
export const odswiezZadania = (id, co) => id === "cc" ? odswiezCodechef(co) : odswiezNowe(id, co);

/* Co 6 godzin idzie całe konto (rating, cofnięte zaliczenia), a w międzyczasie tylko ostatnie zgłoszenia; zapis jest wtedy, gdy zmieniła się lista. */
async function odswiezNowe(id, { wez, zapisz, zyje = () => true }){
  const k = wez(), login = maly(k), cale = doOdswiezenia(k, id), klucz = id + "/" + login;
  if(!login || Date.now() - (sprawdzone.get(klucz) || 0) < NOWE_MS || !cale && Date.now() - k.sync < NOWE_MS) return true;
  sprawdzone.set(klucz, Date.now());
  try{
    let nowy = null;
    if(cale) nowy = await pobierzKonto(id, k.login, k);
    else{
      const zadania = zadaniaKonta(k), bylo = zadania.size;
      const d = await kontoOf(id).nowe(k.login, zadania), lista = naListe(zadania);
      if(lista !== k.lista) nowy = { ...k, zadania: liczba(d && d.solved) || liczba(k.zadania) + zadania.size - bylo, lista };
    }
    if(nowy && zyje() && maly(wez()) === login) await zapisz(nowy);      // w międzyczasie uczeń mógł odłączyć konto albo podać inne
  }catch(e){ console.warn(kontoOf(id).nazwa + ":", e); }
  return true;
}

/* CodeChef. Lista zgłoszeń ma strony po 12, więc historia dochodzi partiami, a przerwana rusza następnym razem dalej
   (nowe zgłoszenia tylko przesuwają stare na dalsze strony, więc nic nie wypada). zapisz(pola) dopisuje same podane pola.
   W jednej przeglądarce pobiera naraz tylko jedna karta, a następne czekają w kolejce, bo limit CodeChefa jest wspólny. */
const czekajaCC = new Set();           // loginy, o które ta strona już pyta albo czeka z nimi w kolejce
async function odswiezCodechef(co){
  const login = maly(co.wez());
  if(!login || czekajaCC.has(login)) return true;
  czekajaCC.add(login);
  try{ return await (navigator.locks ? navigator.locks.request("tol-codechef", () => historiaCC(co)) : historiaCC(co)); }
  finally{ czekajaCC.delete(login); }
}
async function historiaCC({ wez, zapisz, zyje = () => true }){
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
        const d = await zgloszeniaCC(k.login, od, od ? CC_STRON : 1, moje);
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
      const d = await zgloszeniaCC(k.login, hist, CC_STRON, moje), pierwsza = !hist;
      if(!moje()) return true;
      hist = d.next >= d.maxPage ? -1 : d.next;
      await zapisz({ lista: lista(d), hist, ...(pierwsza ? { do: najnowsze(d.rows) } : {}) });
    }
    return true;
  }catch(e){
    if(!moje()) return true;
    console.warn("CodeChef:", e);
    return false;
  }
}
