/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — sekcja „Liga i zawody” na liście postępów (progress-app/index.html)

   Kolejne ekrany:
     1. logowanie do Szkopuła  →  2. „Synchronizowanie danych”  →  3. wybór ligi
     →  4. wykres ratingu (po lewej) i nadchodzące zawody tej ligi (po prawej)

   Konkursy tworzy admin w /liga/admin.html dla konkretnej ligi; tutaj pokazują się same (liga/konkursy.js),
   a odliczanie, prezentacja banerów i zadania są na stronie konkursu /liga/?k=<id>.
   Runda łączona (kilka lig ze wspólnym końcem, pole grupa) ma na liście osobny wpis dla każdej swojej ligi, z jej godziną startu.
   Uczestnikami są wszyscy z ligi, dlatego karta ucznia (baner, baner.js) jest widoczna dla jego ligi od chwili jej wybrania.

   HASŁO DO SZKOPUŁA nie jest nigdzie zapisywane. Leci raz przez nasze proxy (szkopul-proxy/worker.js)
   prosto do Szkopuła, a wraca sesja, która zostaje tylko w przeglądarce ucznia (szkopul.js).

   DANE — Firestore, kolekcja training_items_<hasz>_liga (ligaCollection w uczniowie.js):
     szkopul  { login, zrobione: [klucz…], proby: [klucz…], daty, sync, ukryte }
                klucz = kawałek adresu https://szkopul.edu.pl/problemset/problem/<klucz>/site/,
                ten sam co w zadania-oi.json i zadania-oij.json.
                zrobione = 100 pkt, proby = wysłane, ale bez kompletu punktów.
                daty = { klucz: ms } kiedy padło 100 pkt (znaki i braki opisuje szkopul.js). Z nich zadania ze Szkopuła
                trafiają do statystyk i mapy aktywności ucznia, także w panelu admina (elementSzkopul w postep.js).
                ukryte = kiedy ostatnio sprawdziliśmy zadania spoza listy publicznej Szkopuła (zbadajUkryte w szkopul.js)
                Zadania na zawody dobieramy spoza zrobionych (i prób) wszystkich uczestników.
     liga     { liga: "zloto", wybrano, historia: [{ t, nazwa, po, miejsce }] }
                historia = zawody ucznia od najstarszych, po = rating po zawodach. Pusta → rating 0.
     profil   zdjęcie profilowe i baner (opis w baner.js, okno edycji w profil.js, filmik na banerze w film.js)
     cf, cc, ac, lc   konta na Codeforces, CodeChefie, AtCoderze i LeetCode (konta.js, podaje się je w oknie banera)
     strona   zadania zrobione na stronie (konto/konto.js); pokazuje je index.html, a liga liczy z nich odznakę za zadania T-Olimpians (baner.js)
   ══════════════════════════════════════════════════════════════════ */

import { collection, doc, setDoc, getDoc, onSnapshot, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, ligaCollection } from "/progress-app/uczniowie.js";
import { LIGI, ligaOf, esc, czystyProfil, karta, faktyZ, idKarty, kartaLigiRef, skasujKarty } from "/progress-app/baner.js";
import { film, filmRef, dokumentFilmu } from "/progress-app/film.js";
import { KONTA, zapiszKonto as zapiszKontoW, odswiezKonta } from "/progress-app/konta.js";
import { szkopul, sesjaSzkopul, zalogujSzkopul, zapomnijSzkopul, czystyDok, pobierzListe, dopiszDaty, bezDaty, zbadajUkryte, zUkrytymi, AUTO_SYNC_MS, UKRYTE_CO_MS } from "/progress-app/szkopul.js";
import { oddajZalegle } from "/liga/oddaj.js";
import { konkursyCol, czystyKonkurs, faza, koniec, teraz, ustawZegar, adresKonkursu, plural, ileZadan, ileTrwa, zaIle, zegarek } from "/liga/konkursy.js";
export { zapomnijSzkopul };

const RATING_MAX = 3000;
const DOBA = 24 * 60 * 60 * 1000;
const WYNIKI_MS = 14 * DOBA;                   // tak długo zakończony konkurs zostaje na liście z linkiem do wyników

const box = document.getElementById("ligaBody");
const meta = document.getElementById("ligaMeta");

let ucz = null;              // { hash, preview, imie(), aktywnosc(), zmiana() } — otwarty uczeń
let dane = null;             // { szkopul, liga, profil, cf, cc } z bazy; null = jeszcze się wczytuje
let blad = "";               // komunikat pod formularzem / przy statusie
let zajete = "";             // "login" | "sync" | "liga" — trwająca operacja
let ukryte = null;           // { co, ile, z } — trwa druga część synchronizacji (dociagnij); nie blokuje reszty
let wybor = false;           // „Zmień ligę”
let ponownie = false;        // formularz logowania mimo zapisanych danych (sesja wygasła)
let unsub = null;
let zawody = null;           // konkursy wszystkich lig; null = wczytuje się, false = błąd
let unsubZawody = null;
let wykres = null;
let zegar = null, stanListy = "";   // co sekundę: odliczanie i zmiany stanu konkursów
let kartaWBazie = null;             // { liga, json } — ostatnio zapisana karta; null = jeszcze nie sprawdzona
let kartaZegar = 0;

/* pobiera ruszone zadania i zapisuje je uczniowi */
async function pobierzZadania(u, s){
  const nowe = await pobierzListe(s, dane && dane.szkopul);
  if(ucz === u) await zapiszZadania(u, nowe);
}
async function zapiszZadania(u, nowe){
  await setDoc(doc(db, ligaCollection(u.hash), "szkopul"), nowe);
  if(ucz === u && dane) dane.szkopul = nowe;
}

/* Druga część synchronizacji, o każde zadanie osobne pytanie: daty zrobionych i (poza) zadania spoza listy publicznej.
   Za pierwszym razem trwa do paru minut, więc idzie w tle. */
async function dociagnij(u, s, cicho, poza){
  const dok = () => dane && dane.szkopul && dane.szkopul.login === s.login ? dane.szkopul : null;
  if(ucz !== u || ukryte || u.preview || !dok() || !(poza || bezDaty(dok()).length)) return;
  const moje = ukryte = { co: "Pobieram daty", ile: 0, z: 0 };
  const zyje = () => ucz === u && ukryte === moje;
  const pytaj = sciezka => szkopul(s, sciezka), postep = (ile, z) => { moje.ile = ile; moje.z = z; if(zyje()) rysujMeta(); };
  rysujMeta();
  try{
    await dopiszDaty({ wez: dok, zapisz: d => zapiszZadania(u, d), pytaj, postep, zyje });
    if(!poza || !zyje() || !dok()) return;
    moje.co = "Sprawdzam zadania";
    const { wyniki, komplet } = await zbadajUkryte({ pytaj, pomin: new Set(dok().zrobione), zyje, postep });
    if(!zyje() || !dok()) return;
    await zapiszZadania(u, zUkrytymi(dane.szkopul, { wyniki, komplet }));
    if(!komplet && !cicho && ucz === u) blad = "Nie udało się sprawdzić wszystkich zadań ze Szkopuła — kliknij „Synchronizuj” za kilka minut.";
  }catch(e){
    if(ucz !== u) return;
    console.error("Szkopuł, daty i zadania spoza listy:", e);
    if(e.expired) zapomnijSzkopul();
    if(!cicho) blad = e.expired ? "Sesja Szkopuła wygasła, zanim sprawdziliśmy wszystkie zadania — kliknij „Synchronizuj” i zaloguj się ponownie." : komunikat(e);
  }finally{
    if(ukryte === moje) ukryte = null;
    if(ucz === u && !zajete){ if(cicho) rysujMeta(); else rysuj(); }
  }
}

async function zaloguj(login, haslo){
  const u = ucz;
  blad = ""; zajete = "login"; rysuj();
  try{
    const s = await zalogujSzkopul(u.hash, login, haslo);
    if(ucz !== u) return;
    await pobierzZadania(u, s);
    if(ucz !== u) return;
    ponownie = false;
    dociagnij(u, s, false, true);
  }catch(e){
    if(ucz !== u) return;
    console.error("Szkopuł:", e);
    blad = komunikat(e);
  }finally{
    if(ucz === u){ zajete = ""; rysuj(); }
  }
}

async function synchronizuj(cicho){
  const u = ucz, s = sesjaSzkopul(u.hash);
  if(zajete || ukryte || u.preview) return;
  if(!s){ ponownie = true; blad = ""; rysuj(); return; }
  blad = ""; zajete = "sync"; rysujMeta();
  try{
    await pobierzZadania(u, s);
    if(ucz === u) dociagnij(u, s, cicho, !cicho || Date.now() - dane.szkopul.ukryte > UKRYTE_CO_MS);
  }catch(e){
    if(ucz !== u) return;
    console.error("Szkopuł:", e);
    if(e.expired){
      zapomnijSzkopul();
      if(!cicho){ ponownie = true; blad = "Sesja Szkopuła wygasła — zaloguj się ponownie."; }
    }else if(!cicho) blad = komunikat(e);
  }finally{
    if(ucz === u){ zajete = ""; if(cicho) rysujMeta(); else rysuj(); }
  }
}
/* uczeń wraca do karty, np. po wysłaniu zadania na Szkopule */
function powrot(){
  if(document.hidden || !ucz || ucz.preview || !dane || !dane.szkopul || ponownie || zajete || ukryte) return;
  if(sesjaSzkopul(ucz.hash) && Date.now() - dane.szkopul.sync > AUTO_SYNC_MS) synchronizuj(true);
}
document.addEventListener("visibilitychange", powrot);
addEventListener("focus", powrot);

/* błędy Firestore są po angielsku — uczeń dostaje zdanie po polsku */
const komunikat = e => e && e.code ? "Nie udało się zapisać danych — spróbuj ponownie." : (e && e.message) || "Coś poszło nie tak — spróbuj ponownie.";

async function wybierzLige(id){
  const u = ucz;
  if(zajete) return;
  blad = ""; zajete = "liga"; rysuj();
  try{
    const idK = await idKarty(u.hash), b = writeBatch(db);
    b.set(doc(db, ligaCollection(u.hash), "liga"), { liga: id, wybrano: Date.now() }, { merge: true });
    // karta przechodzi do nowej ligi razem z uczniem
    const k = karta(profil(), { ...fakty(), liga: id });
    skasujKarty(b, idK, id);
    b.set(kartaLigiRef(id, idK), { ...k, t: teraz() });
    await b.commit();
    if(ucz === u){
      wybor = false;
      if(dane && dane.liga) dane.liga.liga = id;
      kartaWBazie = { liga: id, json: podpis(k) };
    }
  }catch(e){
    if(ucz !== u) return;
    console.error("Liga:", e);
    blad = komunikat(e);
  }finally{
    if(ucz === u){ zajete = ""; rysuj(); }
  }
}

/* ─ otwarcie i zamknięcie (index.html: signIn / signOut) ─ */

/* imie() = imię z profilu, aktywnosc() = { zadania, tematy, seria } z listy (null = lista się wczytuje), zmiana() = przyszły nowe dane */
export function openLiga({ hash, preview, imie, aktywnosc, zmiana }){
  closeLiga();
  const u = ucz = { hash, preview: !!preview, imie, aktywnosc, zmiana };
  rysuj();
  zegar = setInterval(tik, 1000);
  ustawZegar().then(() => { if(ucz === u) rysujZawody(); });
  unsubZawody = onSnapshot(konkursyCol(), snap => {
    if(ucz !== u) return;
    zawody = snap.docs.map(d => czystyKonkurs(d.id, d.data())).filter(Boolean);
    rysujZawody();
  }, err => {
    if(ucz !== u) return;
    console.error("Konkursy:", err);
    zawody = false;
    rysujZawody();
  });
  let pierwsze = true;
  unsub = onSnapshot(collection(db, ligaCollection(hash)), snap => {
    if(ucz !== u) return;
    const samo = ids => !pierwsze && snap.docChanges().every(z => ids.includes(z.doc.id));
    if(samo(["strona"])) return;      // zrobione zadanie, nic z ligi (konto/konto.js)
    const d = Object.fromEntries(snap.docs.map(x => [x.id, x.data()]));
    const l = d.liga, polaczony = !!(dane && dane.szkopul);
    const tab = v => Array.isArray(v) ? v : [];
    dane = {
      szkopul: czystyDok(d.szkopul),
      liga: l && ligaOf(l.liga) ? { liga: l.liga, historia: tab(l.historia).filter(h => h && Number.isFinite(h.po)) } : null,
      profil: d.profil || null, ...Object.fromEntries(KONTA.map(k => [k.id, d[k.id] || null])), olimp: d.olimp || null
    };
    if(polaczony && dane.szkopul && samo(["szkopul"])) rysujMeta();      // sama synchronizacja
    else if(!zajete && !samo(["strona", "olimp", ...KONTA.map(k => k.id)])) rysuj();      // liczb z Codeforces i CodeChefa ani wyników z olimpiad tu nie widać, a ktoś może właśnie wpisywać hasło
    u.zmiana();
    odswiezKarte();
    if(pierwsze){
      pierwsze = false;
      if(!u.preview) odswiezKonta(dane, (id, k) => ucz === u ? zapiszKonto(id, k) : null);
      if(!u.preview) idKarty(u.hash).then(id => oddajZalegle(u.hash, id)).catch(e => console.error("Rozwiązania z rund:", e));      // rozwiązania z rund ligi na Szkopuł ucznia
      if(!u.preview && dane.szkopul && sesjaSzkopul(u.hash)
        && (Date.now() - dane.szkopul.sync > AUTO_SYNC_MS || !dane.szkopul.ukryte || bezDaty(dane.szkopul).length)) synchronizuj(true);
    }
  }, err => {
    if(ucz !== u) return;
    console.error("Liga:", err);
    dane = null;
    zniszczWykres();
    meta.innerHTML = "";
    box.innerHTML = `<div class="empty">⚠ Nie udało się wczytać ligi — odśwież stronę albo spróbuj później.</div>`;
  });
}
export function closeLiga(){
  if(unsub) unsub();
  if(unsubZawody) unsubZawody();
  clearInterval(zegar);
  clearTimeout(kartaZegar);
  zegar = null; stanListy = ""; zawody = null; kartaWBazie = null;
  unsub = null; unsubZawody = null; ucz = null; dane = null; blad = ""; zajete = ""; ukryte = null; wybor = false; ponownie = false;
  zniszczWykres();
  box.innerHTML = ""; meta.innerHTML = "";
}

function rysujZawody(){
  const el = document.getElementById("lgZawody");
  if(el && dane && dane.liga) el.innerHTML = zawodyHTML(dane.liga.liga);
}

/* ─ baner ucznia i jego karta w lidze ─ */

/** Liczby, z których korzystają odznaki i statystyki na banerze. null = jeszcze się wczytuje albo brak konta Szkopuł. */
export const fakty = () => faktyZ(dane || {}, ucz && ucz.aktywnosc ? ucz.aktywnosc() : null);
/** Ustawienia banera z bazy albo null, póki się nie wczytają (wtedy nie wolno ich nadpisywać). */
export const profil = () => dane && ucz ? czystyProfil(dane.profil, ucz.imie()) : null;

/** Czy uczeń połączył konto Szkopuł; null = jeszcze nie wiadomo. Bez niego „Liga” w pasku jest zablokowana (blokada-ligi.js). */
export const polaczonySzkopul = () => dane ? !!dane.szkopul : null;

/** Konto na Codeforces („cf”), CodeChefie („cc”) albo nazwisko z wynikami olimpiad („olimp”); k = null odłącza. Karta w lidze odświeży się sama, gdy wróci zapis z bazy. */
export async function zapiszKonto(id, k){
  const u = ucz;
  if(!u || !dane) throw new Error("Dane jeszcze się wczytują — spróbuj za chwilę.");
  await zapiszKontoW(u.hash, id, k);
  if(ucz === u && dane) dane[id] = k;
}
export const konta = () => Object.fromEntries([...KONTA.map(k => k.id), "olimp"].map(id => [id, dane && dane[id]]));

/** plik = nowy filmik na baner (Blob z film.js); bez niego zostaje ten z p.film, a puste p.film kasuje stary z bazy. */
export async function zapiszProfil(p, plik){
  const u = ucz;
  if(!u || !dane) throw new Error("Dane jeszcze się wczytują — spróbuj za chwilę.");
  const b = writeBatch(db), idK = await idKarty(u.hash), stary = film((dane.profil || {}).film);
  if(plik){
    const f = await dokumentFilmu(plik, idK);
    p.film = f.id;
    b.set(filmRef(idK), f.dane);
  }else if(!p.film && stary) b.delete(filmRef(idK));
  b.set(doc(db, ligaCollection(u.hash), "profil"), { ...p, t: Date.now() });
  await b.commit();
  if(ucz !== u) return;
  dane.profil = p;
  await zapiszKarte(u);
}
/* Karta w lidze: tyle widzą o uczniu inni. Zapisujemy ją tylko, gdy coś się zmieniło. */
const podpis = k => JSON.stringify([k.nick, k.kolor, k.ramka, k.baner, k.film || "", k.liga, k.rating, k.odznaki, (k.staty || []).map(s => [s.n, s.w])]);
/** Przyszły nowe dane (z bazy ligi albo z listy postępów) — sprawdź, czy karta jest aktualna. */
export function odswiezKarte(){
  clearTimeout(kartaZegar);
  const u = ucz;
  if(!u || u.preview || !dane || !dane.liga || !u.aktywnosc()) return;       // bez aktywności brakowałoby statystyk
  kartaZegar = setTimeout(() => zapiszKarte(u).catch(e => console.error("Karta:", e)), 1500);
}
async function zapiszKarte(u){
  if(ucz !== u || u.preview || !dane || !dane.liga) return;
  const k = karta(profil(), fakty()), json = podpis(k), idK = await idKarty(u.hash), ref = kartaLigiRef(k.liga, idK);
  if(!kartaWBazie || kartaWBazie.liga !== k.liga){
    const d = (await getDoc(ref)).data();
    if(ucz !== u) return;
    kartaWBazie = { liga: k.liga, json: d ? podpis(d) : "", jest: !!d };
  }
  if(kartaWBazie.json === json) return;
  await setDoc(ref, kartaWBazie.jest === false ? { ...k, t: teraz() } : k, { merge: true });      // merge: zostaje t (kolejność dołączania)
  if(ucz === u) kartaWBazie = { liga: k.liga, json };
}

function tik(){
  if(!dane || !dane.liga || !Array.isArray(zawody)) return;
  const t = teraz(), stan = zawody.map(k => faza(k, t)).join();
  if(stan !== stanListy){ stanListy = stan; rysujZawody(); return; }
  for(const el of box.querySelectorAll("[data-odlicz]")){
    const k = zawody.find(x => x.id === el.dataset.odlicz);
    if(k) el.textContent = stanKonkursu(k, t);
  }
}

/* ─ rysowanie ─ */

function rysuj(){
  rysujMeta();
  zniszczWykres();
  if(!dane) box.innerHTML = `<div class="empty">Ładowanie…</div>`;
  else if(zajete === "login") box.innerHTML = `
    <div class="lg-sync" role="status"><span class="lg-spin" aria-hidden="true"><i></i><i></i><i></i></span>
      <b>Synchronizowanie danych</b>
      <span>Pobieramy ze Szkopuła listę Twoich zadań. Przy dużej liczbie może to potrwać do minuty — nie zamykaj strony.</span></div>`;
  else if(!dane.szkopul || ponownie) box.innerHTML = logowanieHTML();
  else if(!dane.liga || wybor) box.innerHTML = wyborHTML();
  else{
    box.innerHTML = panelHTML();
    rysujWykres();
  }
}

function rysujMeta(){
  const s = dane && dane.szkopul;
  if(!s || ponownie || zajete === "login"){ meta.innerHTML = ""; return; }
  const n = s.zrobione.length, sesja = ucz.preview || !!sesjaSzkopul(ucz.hash);
  const kiedy = s.sync ? new Date(s.sync).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  meta.innerHTML = `<span>Szkopuł: <b>${esc(s.login)}</b> · <b>${n}</b> ${plural(n, "zrobione zadanie", "zrobione zadania", "zrobionych zadań")}${kiedy ? " · " + esc(kiedy) : ""}${sesja ? "" : ". Zaloguj się ponownie, żeby nowe zadania dochodziły same."}</span>`
    + (ucz.preview ? "" : `<button type="button" class="btn-ghost" data-lg="sync" ${zajete || ukryte ? "disabled" : ""}>${!sesja ? "Zaloguj do Szkopuła" : ukryte && ukryte.z ? `${ukryte.co}… ${ukryte.ile}/${ukryte.z}` : zajete === "sync" || ukryte ? "Synchronizowanie…" : "Synchronizuj"}</button>`);
}

const bladHTML = () => `<div class="lg-msg" role="alert">${esc(blad)}</div>`;

function logowanieHTML(){
  if(ucz.preview) return `<div class="empty">Uczeń nie połączył jeszcze konta Szkopuł. Musi to zrobić sam, po zalogowaniu na swoją listę.</div>`;
  return `
    <div class="lg-login">
      <div class="lg-login-t">
        <b>${ponownie ? "Zaloguj się ponownie do Szkopuła, żeby odświeżyć listę zadań." : "Aby wziąć udział w lidze T-Olimpians oraz zawodach, proszę zalogować się do konta Szkopuł."}</b>
        <p>Dzięki temu wiemy, które zadania masz już zrobione, i na konkursy wybieramy takie, których nikt z uczestników jeszcze nie robił.</p>
        <p>Zadania zrobione na Szkopule policzą się też w Twoich statystykach i aktywności, w dniu, w którym padło 100 punktów.</p>
        <p>Hasła nie zapisujemy. Służy tylko do jednorazowego zalogowania na Szkopule. Zapisujemy Twój login i listę zadań z datami.</p>
      </div>
      <form id="lgForm">
        <label><span class="field-label">Login na Szkopule</span><input type="text" name="login" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" required value="${esc(ponownie && dane.szkopul ? dane.szkopul.login : "")}"></label>
        <label><span class="field-label">Hasło do Szkopuła</span><input type="password" name="haslo" autocomplete="current-password" required></label>
        ${blad ? bladHTML() : ""}
        <div class="lg-btns">
          <button type="submit" class="btn-primary">Zaloguj i synchronizuj</button>
          ${ponownie ? `<button type="button" class="btn-ghost" data-lg="anuluj">Anuluj</button>` : ""}
        </div>
      </form>
    </div>`;
}

/* odznaka ligi: klawisz z img/rangi (sześć diod dookoła zapala się z rangą) */
const odznakaHTML = l => `<span class="lg-odznaka" aria-hidden="true"><img src="/img/rangi/klawisz-${l.id}.svg" width="240" height="240" alt=""></span>`;

function wyborHTML(){
  const teraz = dane.liga && dane.liga.liga;
  return `
    <p class="lg-lead">${wybor ? "Wybierz nową ligę albo kliknij swoją, żeby wrócić. Twój rating i historia zawodów zostają." : "Dane zsynchronizowane. Wybierz ligę, w której chcesz startować."} Inni z tej ligi zobaczą Twój baner: nick, rating, odznaki, statystyki i zdjęcie albo filmik, jeśli go w nim ustawisz.</p>
    <div class="lg-ligi" role="group" aria-label="Wybór ligi">
      ${LIGI.map(l => `<button type="button" class="lg-liga" data-liga="${l.id}" style="--lk:${l.kolor}" ${zajete ? "disabled" : ""} ${teraz === l.id ? 'aria-current="true"' : ""}>
        ${odznakaHTML(l)}<b>${l.nazwa}</b><small>${teraz === l.id ? "Twoja liga" : l.opis}</small></button>`).join("")}
    </div>
    ${blad ? bladHTML() : ""}`;
}

function panelHTML(){
  const l = ligaOf(dane.liga.liga), h = dane.liga.historia;
  const rating = h.length ? h[h.length - 1].po : 0;
  return `
    ${blad ? bladHTML() : ""}
    <div class="lg-panel">
      <div class="st-panel lg-rating">
        <div class="lg-kto" style="--lk:${l.kolor}">
          ${odznakaHTML(l)}
          <div><small>Liga</small><b>${l.nazwa}</b></div>
          <div class="lg-pkt"><small>Rating</small><b>${rating}</b></div>
          <button type="button" class="btn-ghost" data-lg="zmien">Zmień ligę</button>
        </div>
        <p class="lg-zakres">Zakres: ${l.url ? `<a href="${l.url}" target="_blank" rel="noopener">${l.opis}</a>` : l.opis}</p>
        <div class="lg-wykres"><canvas id="lgWykres" role="img" aria-label="Wykres ratingu, teraz ${rating}"></canvas></div>
        <p class="lg-nota">${h.length ? h.length + " " + plural(h.length, "zawody", "zawody", "zawodów") + " za Tobą." : "Startujesz od zera. Rating zmieni się po pierwszych zawodach."}</p>
      </div>
      <div class="st-panel">
        <div class="st-panel-h"><span>Konkursy ligi</span><small>liga ${l.nazwa}</small></div>
        <div id="lgZawody">${zawodyHTML(l.id)}</div>
      </div>
    </div>`;
}

/** „za 2 h 5 min” / „Trwa, zostało 1:12:40” */
function stanKonkursu(k, t = teraz()){
  const f = faza(k, t);
  if(f === "przed") return k.start - t > 3600000 ? zaIle(k.start - t) : "za " + zegarek(k.start - t);
  if(f === "prezentacja") return "Prezentacja uczestników";
  if(f === "koniec") return "Zakończony";
  return "Trwa, zostało " + zegarek(koniec(k) - t);
}
function zawodyHTML(id){
  if(zawody === null) return `<div class="lg-pusto">Ładowanie…</div>`;
  if(zawody === false) return `<div class="lg-pusto">⚠ Nie udało się wczytać konkursów — odśwież stronę.</div>`;
  const t = teraz(), rundy = new Set(zawody.filter(k => k.liga === id && k.grupa).map(k => k.grupa));       // rundy łączone, w których startuje ta liga
  const moje = zawody.filter(k => k.liga === id || rundy.has(k.grupa));
  const aktualne = moje.filter(k => faza(k, t) !== "koniec").sort((a, b) => a.start - b.start);
  const stare = moje.filter(k => faza(k, t) === "koniec" && t - koniec(k) < WYNIKI_MS).sort((a, b) => b.start - a.start);
  const wiersz = k => {
    const d = new Date(k.start), f = faza(k, t), trwa = f !== "przed" && f !== "koniec" && k.liga === id, l = k.grupa && ligaOf(k.liga);
    const opis = [l && (k.liga === id ? "Twoja liga" : "Liga " + l.nazwa), d.toLocaleString("pl-PL", { weekday: "long", hour: "2-digit", minute: "2-digit" }), ileTrwa(k.trwa), k.ile ? ileZadan(k.ile) : ""].filter(Boolean).map(x => x.replace(/ /g, "\u00a0")).join(" · ");
    return `<li class="${trwa ? "trwa" : f === "koniec" ? f : "przed"}"><span class="lg-kiedy"><span class="lg-data"><b>${d.getDate()}</b>${esc(d.toLocaleString("pl-PL", { month: "short" }))}</span>${l ? odznakaHTML(l) : ""}</span>
      <div><b>${esc(k.nazwa)}</b><small>${esc(opis)}</small>
        <div class="lg-akcje"><a class="${trwa ? "btn-primary" : "btn-ghost"}" href="${esc(adresKonkursu(k.id))}">${trwa ? "Wejdź na konkurs" : f === "koniec" ? "Wyniki" : "Strona konkursu"}</a>
        ${f === "koniec" ? "" : `<span class="lg-stan" data-odlicz="${esc(k.id)}">${esc(stanKonkursu(k, t))}</span>`}</div></div></li>`;
  };
  return (aktualne.length ? `<ul class="lg-zawody">${aktualne.map(wiersz).join("")}</ul>`
      : `<div class="lg-pusto${stare.length ? " male" : ""}"><span aria-hidden="true">🏁</span><b>Brak zaplanowanych konkursów</b>Gdy ogłosimy konkurs dla ligi ${ligaOf(id).nazwa}, pojawi się tutaj.</div>`)
    + (stare.length ? `<h3 class="lg-h3">Zakończone</h3><ul class="lg-zawody">${stare.map(wiersz).join("")}</ul>` : "")
    + `<p class="lg-nota">Startuje cała liga, bez zapisów. Na początku konkursu wszyscy zobaczą Twój baner. <button type="button" class="lg-link" data-lg="baner">Edytuj baner</button></p>`;
}

/* ─ wykres ratingu: pasy lig w tle jak na Codeforces, start zawsze od zera ─ */

function zniszczWykres(){
  if(wykres) wykres.destroy();
  wykres = null;
}
const pasy = {
  id: "pasyLig",
  beforeDatasetsDraw(c){
    const { ctx, chartArea: a, scales: { y } } = c;
    ctx.save();
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = "700 12px Syne, sans-serif";
    LIGI.forEach((l, i) => {
      const g = y.getPixelForValue(i + 1 < LIGI.length ? LIGI[i + 1].od : y.max), d = y.getPixelForValue(l.od);
      ctx.globalAlpha = .3;
      ctx.fillStyle = l.kolor;
      ctx.fillRect(a.left, g, a.right - a.left, d - g - 2);      // 2 px przerwy między ligami
      ctx.globalAlpha = 1;
      ctx.fillText(l.nazwa, a.right - 10, (g + d) / 2);
    });
    ctx.restore();
  }
};
function rysujWykres(){
  const canvas = document.getElementById("lgWykres");
  if(!canvas || typeof Chart === "undefined") return;
  const punkty = [{ x: 0, y: 0, nazwa: "Start" }, ...dane.liga.historia.map((h, i) => ({ x: i + 1, y: h.po, nazwa: h.nazwa || "Zawody " + (i + 1), t: h.t, miejsce: h.miejsce }))];
  const mono = { family: "JetBrains Mono", size: 11 };
  wykres = new Chart(canvas, {
    type: "line",
    data: { datasets: [{ data: punkty, borderColor: "#e9e5db", borderWidth: 2.5, pointRadius: 6, pointHoverRadius: 8,
      pointBackgroundColor: "#e9e5db", pointBorderColor: "#1d1e20", pointBorderWidth: 2, tension: 0, clip: false }] },
    plugins: [pasy],
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      layout: { padding: { top: 8, right: 4, bottom: 4 } },
      interaction: { mode: "nearest", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          displayColors: false, backgroundColor: "#141517", padding: 12, cornerRadius: 10,
          titleColor: "#e9e5db", bodyColor: "#d4d2ce", titleFont: { family: "DM Sans", size: 13, weight: "700" }, bodyFont: { family: "JetBrains Mono", size: 12 },
          callbacks: {
            title: it => it[0].raw.nazwa,
            label: it => "rating " + it.raw.y + (it.raw.miejsce ? " · miejsce " + it.raw.miejsce : ""),
            footer: it => it[0].raw.t ? new Date(it[0].raw.t).toLocaleDateString("pl-PL") : ""
          }
        }
      },
      scales: {
        x: { type: "linear", min: 0, max: Math.max(6, punkty.length), offset: false, display: false },
        y: { min: 0, max: Math.max(RATING_MAX, ...punkty.map(p => Math.ceil(p.y / 500) * 500)), border: { display: false }, grid: { display: false },
             ticks: { color: "#a6a298", font: mono, padding: 8 }, afterBuildTicks: s => { s.ticks = LIGI.map(l => ({ value: l.od })); } }
      }
    }
  });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => wykres && wykres.update());
}

/* ─ zdarzenia ─ */

box.addEventListener("submit", e => {
  if(e.target.id !== "lgForm") return;
  e.preventDefault();
  const login = e.target.login.value.trim(), haslo = e.target.haslo.value;
  if(!login || !haslo || zajete || !ucz || ucz.preview) return;
  zaloguj(login, haslo);                       // przerysowanie od razu usuwa pole z hasłem ze strony
});
document.getElementById("liga").addEventListener("click", e => {
  const b = e.target.closest("[data-lg],[data-liga]");
  if(!b || !ucz || !dane) return;
  if(b.dataset.liga){
    if(dane.liga && dane.liga.liga === b.dataset.liga){ wybor = false; rysuj(); }
    else wybierzLige(b.dataset.liga);
  }
  else if(b.dataset.lg === "sync") synchronizuj(false);
  else if(b.dataset.lg === "zmien"){ wybor = true; blad = ""; rysuj(); }
  else if(b.dataset.lg === "anuluj"){ ponownie = false; blad = ""; rysuj(); }
  else if(b.dataset.lg === "baner") document.dispatchEvent(new Event("tol-edytuj-baner"));   // okno otwiera profil.js
});
