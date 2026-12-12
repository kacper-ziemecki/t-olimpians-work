/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — strona konkursu ligi

     /liga/           konkursy ligi zalogowanego ucznia
     /liga/?k=<id>    jeden konkurs: odliczanie i uczestnicy → prezentacja banerów → zadania i ranking → zakończenie (zakonczenie.js) → wyniki

   Uczeń loguje się tym samym haszem co na liście postępów. Dane i fazy konkursu: konkursy.js. Treści ze Szkopuła: tresc.js. Wygląd: widoki.js i strona.css.
   Skąd są wyniki:
     T-Olimpians   kod wkleja się tutaj, sprawdza go sedzia.js
     Szkopuł       kod wysyłamy przez proxy albo uczeń wysyła sam na Szkopule; wynik bierzemy z listy jego zgłoszeń
     Codeforces    uczeń wysyła na Codeforces; wynik bierzemy z publicznego API po jego loginie
   Każde ocenione zgłoszenie zapisuje się też w przeglądarce i jest dosyłane do bazy, gdyby na chwilę padł internet.
   ══════════════════════════════════════════════════════════════════ */

import { collection, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, parseHash, savedStudentHash, saveStudentHash, forgetStudentHash, fetchProfile, savedPanelId, ligaCollection } from "/progress-app/uczniowie.js";
import { ligaOf, idKarty, kartyLigiCol, dopiszKarte, ranking } from "/progress-app/baner.js";
import { przygotujFilmy } from "/progress-app/film.js";
import { szkopul, sesjaSzkopul, zalogujSzkopul, zapomnijSzkopul } from "/progress-app/szkopul.js";
import {
  teraz, ustawZegar, dobreId, konkursyCol, konkursRef, wynikiCol, wynikRef, czystyKonkurs, wczytajZadania, zamrozSklad, rozdzielWyniki, uczestnicy, tablicaKonkursu,
  faza, poczatek, koniec, WERDYKTY, zgloszenia, plural, zegarek, zaIle
} from "/liga/konkursy.js";
import { prezentacja } from "/liga/prezentacja.js";
import { przebieg, zakonczenie } from "/liga/zakonczenie.js";
import { wczytajMuzyke } from "/liga/muzyka.js";
import { ocen } from "/liga/sedzia.js";
import { zeSzkopula, zCodeforces } from "/liga/wyniki-zewnetrzne.js";
import { trescSzkopula } from "/liga/tresc.js";
import * as W from "/liga/widoki.js";

const $ = s => document.querySelector(s);
const tresc = $("#tresc");
const ID = new URLSearchParams(location.search).get("k");
const spij = ms => new Promise(r => setTimeout(r, ms));

let ja = null;               // { hash, idK, imie, liga, cf } — zalogowany uczeń; null = admin
let k = null;                // konkurs
let karty = [];              // karty ligi na żywo (ze zdjęciami)
let kartySa = false;
let sklad = null;            // skład zamrożony na starcie
let rating = null;           // zmiany ratingu; null = admin jeszcze nie naliczył
let wyniki = new Map();      // id karty → dokument z wynikami
let zadania = null;          // dopiero po starcie
let wersjaZadan = null, bladZadan = "";
let widok = "";              // co jest teraz narysowane (faza i zakładka)
let narysowane = {};         // HTML ruchomych części, żeby nie rysować tego samego od nowa
let zakladka = "zadania", wybrane = 0;
let pokaz = null;            // trwająca prezentacja
let final = null;            // trwające zakończenie
let finalBylo = false;       // skończyło się samo albo ktoś je zamknął; potem tylko na życzenie
let mrozenie = 0;            // kiedy ostatnio próbowaliśmy zamrozić skład
let sprawdzane = "";         // klucz zadania, które jest właśnie wysyłane albo oceniane przez sędziego
const czeka = new Set();     // zadania, dla których pytamy Szkopuł albo Codeforces o wynik
const status = {};           // klucz zadania → { ton, tekst, log }

/* ─ pamięć przeglądarki ─ */
const czytaj = (n, d) => { try{ return JSON.parse(localStorage.getItem(n)) ?? d; }catch(e){ return d; } };
const zapisz = (n, v) => { try{ localStorage.setItem(n, JSON.stringify(v)); }catch(e){} };
const kodKey = klucz => "tol_kod_" + ID + "_" + klucz;
const zglKey = () => "tol_zgl_" + ID + "_" + ja.idK;

let dymekZegar = 0;
function dymek(t){
  const d = $("#dymek");
  d.textContent = t; d.classList.add("on");
  clearTimeout(dymekZegar);
  dymekZegar = setTimeout(() => d.classList.remove("on"), 3200);
}

/* ═══ START ═══ */

const komunikat = (...a) => { tresc.innerHTML = W.komunikat(...a); };
const BRAK_SIECI = ["Brak połączenia", "Nie udało się połączyć z bazą. Sprawdź internet i odśwież stronę."];

(async function start(){
  const zegar = ustawZegar();
  setInterval(ustawZegar, 600000);
  if(ID !== null && !dobreId(ID)) return komunikat("Nie ma takiego konkursu", "Link jest niepełny albo zmieniony.", "/liga/", "Konkursy mojej ligi");
  try{
    const hash = savedStudentHash();
    await zegar;                                           // bez zegara serwera strona mogłaby na chwilę pokazać złą fazę
    if(hash && await zaloguj(hash)) return;
    if(ID && savedPanelId()) return otworz();              // admin ogląda konkurs bez konta ucznia
    tresc.innerHTML = W.logowanie();
  }catch(e){ console.error(e); komunikat(...BRAK_SIECI); }
})();

async function zaloguj(hash){
  const p = await fetchProfile(hash);
  if(!p) return false;
  const u = { hash, idK: await idKarty(hash), imie: typeof p.name === "string" && p.name.trim() || "Uczeń", liga: "", cf: "" };
  await new Promise((ok, zle) => {
    let pierwszy = true;
    onSnapshot(collection(db, ligaCollection(hash)), s => {
      const d = Object.fromEntries(s.docs.map(x => [x.id, x.data()])), przed = u.liga;
      u.liga = d.liga && ligaOf(d.liga.liga) ? d.liga.liga : "";
      u.cf = d.cf && typeof d.cf.login === "string" ? d.cf.login : "";
      if(pierwszy) dopiszKarte(hash, u.imie, d).catch(e => console.error("Karta:", e));
      else if(u.liga !== przed) location.reload();         // zmiana ligi w innej karcie przeglądarki
      pierwszy = false;
      ok();
    }, zle);
  });
  ja = u;
  ID ? otworz() : listaLigi();
  return true;
}

/* ═══ LISTA KONKURSÓW LIGI ═══ */

function listaLigi(){
  if(!ja.liga) return komunikat("Nie masz jeszcze ligi", "Połącz konto Szkopuł i wybierz ligę na liście postępów. Wtedy zobaczysz tu jej konkursy.", "/progress-app/", "Wybierz ligę");
  let lista = null, stan = "";
  const rysuj = () => { tresc.innerHTML = W.lista(ja.liga, lista, teraz()); };
  onSnapshot(konkursyCol(), s => { lista = s.docs.map(d => czystyKonkurs(d.id, d.data())).filter(x => x && x.liga === ja.liga); rysuj(); },
    e => { console.error(e); komunikat(...BRAK_SIECI); });
  setInterval(() => {
    if(!lista) return;
    const t = teraz(), s = lista.map(x => faza(x, t) + (faza(x, t) === "przed" ? zaIle(x.start - t) : "")).join();
    if(s !== stan){ stan = s; rysuj(); }
  }, 1000);
}

/* ═══ KONKURS ═══ */

function otworz(){
  let liga = "", odlacz = null;
  const blad = e => { console.error(e); if(!k) komunikat(...BRAK_SIECI); else dymek("Połączenie z bazą przerwane. Odśwież stronę."); };
  onSnapshot(konkursRef(ID), s => {
    k = czystyKonkurs(ID, s.data());
    if(!k){ widok = ""; zamknijPokaz(); if(final) final.zamknij(); return komunikat("Nie ma takiego konkursu", "Mógł zostać usunięty.", "/liga/", "Konkursy mojej ligi"); }
    document.title = k.nazwa + " — T-Olimpians";
    if(k.liga !== liga){
      liga = k.liga;
      if(odlacz) odlacz();
      odlacz = onSnapshot(kartyLigiCol(liga), s => { karty = ranking(s.docs); kartySa = true; odswiez(); }, blad);
    }
    odswiez(true);
  }, blad);
  onSnapshot(wynikiCol(ID), s => {
    ({ sklad, rating, wyniki } = rozdzielWyniki(s.docs));
    odswiez();
  }, blad);
  setInterval(tik, 200);
  setInterval(dosylaj, 5000);
  addEventListener("focus", () => sprawdzZewnetrzne(20000));
}

const moge = () => !!ja && (ja.liga === k.liga || !!(sklad && sklad.some(x => x.id === ja.idK)));
/** Moje zgłoszenia: z bazy i te, które jeszcze czekają w przeglądarce na dosłanie. */
function moje(){
  if(!ja) return [];
  const d = wyniki.get(ja.idK);
  return zgloszenia(k, { zgl: { ...czytaj(zglKey(), {}), ...(d && d.zgl) } });
}

let bylaFaza = "", filmyOd = 30000 + Math.random() * 60000;
function tik(){
  if(!k) return;
  const t = teraz(), f = faza(k, t);
  if(f !== bylaFaza){
    const przed = bylaFaza;
    bylaFaza = f;
    if(f === "koniec"){
      zakladka = "ranking";
      // zgłoszenia sprzed końca mogą się jeszcze oceniać
      if(przed === "trwa"){ setTimeout(() => sprawdzZewnetrzne(0), 3000); setTimeout(() => sprawdzZewnetrzne(0), 60000); }
    }
    odswiez(true);
  }
  // pierwszy uczestnik na stronie zamraża skład; gdyby się nie udało, próbujemy znowu co 2 s
  if(f === "sklad" && kartySa && moge() && karty.some(x => x.id === ja.idK) && t - mrozenie > 2000){
    mrozenie = t;
    zamrozSklad(k, karty).catch(e => console.error("Skład:", e));
  }
  if(f === "prezentacja" && sklad && kartySa){
    if(!pokaz) pokaz = prezentacja(k, uczestnicy(sklad, karty), ja ? ja.idK : "");
    pokaz.tik(t);
  }else if(pokaz) zamknijPokaz();
  if(f === "przed"){
    W.odliczaj($("#odliczanie"), k.start - t);
    if(k.start - t < 30000) wczytajMuzyke().catch(() => {});
  }
  if(f === "przed" && kartySa && k.start - t < filmyOd){      // filmiki pierwszych osób; każdy zaczyna pobieranie w innej chwili
    filmyOd = 0;
    przygotujFilmy(karty.slice(0, 4));
  }
  if(f === "trwa" && koniec(k) - t < 30000) wczytajMuzyke().catch(() => {});
  if(final) final.tik();
  else if(f === "koniec" && !finalBylo && k.prez && zadania && sklad && kartySa){
    if(t < koniec(k) + przebieg(daneFinalu()).razem) zacznijFinal(koniec(k));
    else finalBylo = true;
  }
  for(const el of tresc.querySelectorAll("[data-zegar]")) el.textContent = zegarek((f === "prezentacja" ? poczatek(k) : koniec(k)) - t);
  const p = tresc.querySelector("[data-postep]");
  if(p) p.style.transform = `scaleX(${Math.max(0, Math.min(1, (t - poczatek(k)) / (k.minuty * 60000)))})`;
}
function zamknijPokaz(){ if(pokaz) pokaz.zamknij(); pokaz = null; }

const daneFinalu = () => ({ k, zadania, ludzie: tablicaKonkursu(k, zadania, sklad, karty, wyniki), wyniki });
function zacznijFinal(od){ final = zakonczenie(daneFinalu(), ja ? ja.idK : "", od, () => { final = null; finalBylo = true; }); }

/* zadania pobieramy dopiero po starcie (i od nowa, gdy admin coś w nich poprawi) */
async function pobierzZadania(){
  if(wersjaZadan === k.wersja) return;
  const w = wersjaZadan = k.wersja;
  try{
    const z = await wczytajZadania(ID);
    if(w !== wersjaZadan) return;
    const bylo = zadania && zadania[wybrane], gdzie = bylo ? z.findIndex(x => x.k === bylo.k) : 0;
    zadania = z; bladZadan = ""; wybrane = Math.max(0, gdzie);
    sprawdzZewnetrzne(0);
  }catch(e){
    console.error("Zadania:", e);
    if(w !== wersjaZadan) return;
    bladZadan = "Nie udało się wczytać zadań. Próbuję ponownie…";
    setTimeout(() => { if(w === wersjaZadan){ wersjaZadan = null; odswiez(true); } }, 3000);
  }
  odswiez(true);
}

/* wszystko, czego potrzebują widoki */
const stan = f => ({
  k, f, ja, zadania, bladZadan, wybrane, zakladka, kartySa, sprawdzane, moge: moge(), ludzie: uczestnicy(sklad, karty), moje: zadania && ja ? moje() : [],
  tabela: zadania ? tablicaKonkursu(k, zadania, sklad, karty, wyniki) : null, rating, status, sesjaSzk: !!ja && !!sesjaSzkopul(ja.hash), kod: klucz => czytaj(kodKey(klucz), "")
});
const zakladki = f => f === "koniec" ? ["ranking", "zadania", "uczestnicy"] : moge() ? ["zadania", "ranking", "uczestnicy"] : ["ranking", "uczestnicy"];

/** Rysuje to, co się zmieniło. calosc = od nowa, inaczej tylko ruchome części (żeby nie kasować wpisywanego loginu ani kodu). */
function odswiez(calosc){
  if(!k) return;
  const f = faza(k);
  if(f === "trwa" || f === "koniec") pobierzZadania();
  if(!zakladki(f).includes(zakladka)) zakladka = "ranking";
  if(final && zadania) final.dane(daneFinalu());
  const s = stan(f), w = [f, zakladka, s.moge].join();
  if(calosc || w !== widok){
    widok = w;
    const kod = $("#kod"), kursor = kod && document.activeElement === kod ? [kod.selectionStart, kod.selectionEnd, kod.dataset.k, kod.scrollTop] : null;
    narysowane = W.ruchome(s);
    tresc.innerHTML = W.konkurs(s, zakladki(f), narysowane);
    const t = tresc.querySelector("[data-szkopul]");
    if(t) t.replaceWith(trescSzkopula(t.dataset.szkopul));
    const n = $("#kod");
    if(n && kursor && n.dataset.k === kursor[2]){ n.focus(); n.setSelectionRange(kursor[0], kursor[1]); n.scrollTop = kursor[3]; }
    return tik();
  }
  const r = W.ruchome(s);
  for(const [id, html] of Object.entries(r)){
    const el = document.getElementById(id);
    if(el && narysowane[id] !== html) el.innerHTML = html;
  }
  narysowane = r;
}

/* ═══ WYNIKI ═══ */

function ustawStatus(z, ton, tekst, log = ""){
  status[z.k] = { ton, tekst, log };
  odswiez();
  const b = $("[data-wyslij]");
  if(b) b.disabled = !!sprawdzane;
}
function dodajZgloszenie(nr, z, s){
  const l = czytaj(zglKey(), {});
  if(l[nr] || !(s.t >= poczatek(k) && s.t < koniec(k))) return false;
  l[nr] = { k: z.k, t: s.t, w: s.w, p: s.p };
  zapisz(zglKey(), l);
  dosylaj();
  return true;
}
/* wszystko, czego jeszcze nie ma w bazie */
let dosylanie = false;
async function dosylaj(){
  if(!ja || !k || dosylanie || !moge()) return;
  const d = wyniki.get(ja.idK), brak = Object.fromEntries(Object.entries(czytaj(zglKey(), {})).filter(([nr]) => !(d && d.zgl && d.zgl[nr])));
  if(!Object.keys(brak).length) return;
  dosylanie = true;
  try{
    const karta = karty.find(x => x.id === ja.idK);
    await setDoc(wynikRef(ID, ja.idK), { nick: karta ? karta.nick : ja.imie.split(/\s+/)[0], zgl: brak }, { merge: true });
  }catch(e){ console.error("Wynik:", e); dymek("Nie udało się zapisać wyniku. Próbuję ponownie."); }
  finally{ dosylanie = false; }
}
const ILE = s => k.punktacja === "oi" ? s.p + " pkt" : WERDYKTY[s.w];

/* ─ T-Olimpians: sędzia w przeglądarce ─ */

const losowe = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, "0")).join("");
async function wyslijTol(z, kod){
  const t = teraz();
  sprawdzane = z.k;
  ustawStatus(z, "trwa", "Kompilowanie…");
  try{
    const r = await ocen(z, kod, { wszystkie: k.punktacja === "oi", postep: (i, n) => ustawStatus(z, "trwa", `Test ${i} z ${n}`) });
    sprawdzane = "";
    dodajZgloszenie("t" + losowe(), z, { t, w: r.w, p: r.p });
    if(r.w === "OK"){
      ustawStatus(z, "ok", `Zaliczone, ${r.razem} ${plural(r.razem, "test", "testy", "testów")}${r.ms ? ", najwolniejszy " + r.ms + " ms" : ""}`);
      const s = czytaj("tolimpians:solved", []);                         // ta sama lista co w zadaniach tematycznych
      if(Array.isArray(s) && !s.includes(z.id)) zapisz("tolimpians:solved", [...s, z.id]);
    }else if(r.w === "CE") ustawStatus(z, "zle", "Błąd kompilacji. Nie liczy się jako próba.", r.log.slice(0, 4000));
    else ustawStatus(z, r.p ? "cz" : "zle", `${ILE(r)}. Test ${r.test} z ${r.razem}: ${WERDYKTY[r.w].toLowerCase()}`);
  }catch(e){
    console.error("Sędzia:", e);
    sprawdzane = "";
    ustawStatus(z, "zle", "Sprawdzarka nie odpowiada. To zgłoszenie się nie liczy, wyślij jeszcze raz.");
  }
}

/* ─ Szkopuł i Codeforces ─ */

async function wyslijSzkopul(z, kod){
  const t = teraz();
  sprawdzane = z.k;
  ustawStatus(z, "trwa", "Wysyłam na Szkopuł…");
  try{
    const f = new FormData();
    f.append("file", new Blob([kod], { type: "text/x-c++src" }), "rozwiazanie.cpp");
    const { id } = await szkopul(sesjaSzkopul(ja.hash), "/submit/" + encodeURIComponent(z.id), { method: "POST", body: f });
    sprawdzane = "";
    sprawdz(z, { nr: id || -1, kiedyWyslane: t, glosno: true });
  }catch(e){
    console.error("Szkopuł:", e);
    sprawdzane = "";
    bladZewnetrzny(z, e, true);
  }
}
function bladZewnetrzny(z, e, glosno){
  if(e.expired){ zapomnijSzkopul(); odswiez(true); }
  if(glosno || e.expired) ustawStatus(z, "zle", e.expired ? "Sesja Szkopuła wygasła. Zaloguj się ponownie." : e.message);
}
/** Pyta o wyniki, aż nic nie czeka na ocenę (najwyżej ok. 6 minut). */
async function sprawdz(z, { nr = null, kiedyWyslane, glosno = false } = {}){
  if(czeka.has(z.k) || !moge()) return;
  czeka.add(z.k);
  const ktos = z.z === "cf" ? "Codeforces" : "Szkopuł";
  if(glosno) ustawStatus(z, "trwa", nr ? "Wysłane. Szkopuł ocenia…" : "Sprawdzam…");
  try{
    let nowe = null;
    for(let i = 0; i < 50; i++){
      const { zgl, czekamy } = await (z.z === "cf" ? zCodeforces(ja.cf, z.id) : zeSzkopula(sesjaSzkopul(ja.hash), z.id, { nr, kiedyWyslane }));
      for(const s of zgl.sort((a, b) => a.t - b.t)) if(dodajZgloszenie(s.nr, z, s)) nowe = s;
      const widac = !nr || nr < 0 || zgl.some(s => s.nr === "s" + nr);
      if(!czekamy && (widac || i >= 4)) break;             // świeże zgłoszenie bywa na liście dopiero po chwili
      ustawStatus(z, "trwa", ktos + " ocenia…");
      await spij(i < 6 ? 2500 : 8000);
    }
    if(nowe) ustawStatus(z, nowe.w === "OK" ? "ok" : nowe.p ? "cz" : "zle", nowe.w === "CE" ? "Błąd kompilacji. Nie liczy się jako próba." : `${ktos}: ${ILE(nowe)}`);
    else if(status[z.k] && status[z.k].ton === "trwa") ustawStatus(z, "", moje().some(s => s.k === z.k) ? "Nie ma nowych zgłoszeń." : `Nie ma jeszcze zgłoszeń z czasu konkursu. Wyślij rozwiązanie i sprawdź ponownie.`);
  }catch(e){
    console.error("Wyniki:", e);
    bladZewnetrzny(z, e, glosno || (status[z.k] && status[z.k].ton === "trwa"));
  }finally{ czeka.delete(z.k); }
}
let ostatnio = 0;
function sprawdzZewnetrzne(odstep){
  if(!k || !zadania || !moge() || Date.now() - ostatnio < odstep || !["trwa", "koniec"].includes(faza(k)) || teraz() > koniec(k) + 600000) return;
  ostatnio = Date.now();
  zadania.filter(z => z.z === "cf" ? ja.cf : z.z === "szkopul" && sesjaSzkopul(ja.hash))
    .forEach((z, i) => setTimeout(() => sprawdz(z), i * 2100));                // Codeforces przyjmuje jedno pytanie na 2 s
}

/* ═══ ZDARZENIA ═══ */

const otwarte = () => zadania && zadania[wybrane];
tresc.addEventListener("click", async e => {
  const b = e.target.closest("button");
  if(!b) return;
  if(b.dataset.zak){ zakladka = b.dataset.zak; odswiez(true); }
  else if(b.dataset.zad){ wybrane = +b.dataset.zad; odswiez(true); }
  else if("zakonczenie" in b.dataset){ if(!final) zacznijFinal(teraz()); }
  else if("kopiuj" in b.dataset){
    try{ await navigator.clipboard.writeText(b.closest("div").querySelector("pre").textContent); b.textContent = "Skopiowano"; }
    catch(err){ b.textContent = "Nie udało się"; }
    setTimeout(() => { b.textContent = "Kopiuj"; }, 1500);
  }
  else if("sprawdz" in b.dataset) sprawdz(otwarte(), { glosno: true });
  else if("wyslij" in b.dataset){
    const z = otwarte(), kod = $("#kod").value;
    if(sprawdzane || faza(k) !== "trwa") return;
    if(!kod.trim()) return ustawStatus(z, "zle", "Najpierw wklej kod.");
    z.z === "tol" ? wyslijTol(z, kod) : wyslijSzkopul(z, kod);
  }
});
tresc.addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector("button:not([type=button])");
  if(f.id === "hasz"){
    const h = parseHash(f.h.value), pamietaj = f.pamietaj.checked, zle = t => { tresc.innerHTML = W.logowanie(t); };
    if(!h) return zle("To nie wygląda na hasz. Ma 16 znaków: cyfry i litery a–f.");
    b.disabled = true;
    try{
      if(await fetchProfile(h)){ saveStudentHash(h, pamietaj); await zaloguj(h); }
      else zle("Nie ma ucznia z takim haszem.");
    }catch(err){ console.error(err); forgetStudentHash(); zle("Nie udało się połączyć z bazą. Sprawdź internet."); }
  }else if(f.id === "szk"){
    const z = otwarte(), l = f.login.value.trim(), h = f.haslo.value;
    f.haslo.value = ""; b.disabled = true;
    ustawStatus(z, "trwa", "Loguję do Szkopuła…");
    try{ await zalogujSzkopul(ja.hash, l, h); delete status[z.k]; odswiez(true); sprawdzZewnetrzne(0); }
    catch(err){ console.error("Szkopuł:", err); b.disabled = false; ustawStatus(z, "zle", err.message); }
  }else if(f.id === "cf"){
    const z = otwarte(), l = f.login.value.trim();
    if(!/^[\w.-]{2,24}$/.test(l)) return ustawStatus(z, "zle", "Wpisz sam login, bez adresu strony.");
    b.disabled = true;
    try{ await setDoc(doc(db, ligaCollection(ja.hash), "cf"), { login: l }); ja.cf = l; odswiez(true); sprawdz(z, { glosno: true }); }
    catch(err){ console.error(err); b.disabled = false; ustawStatus(z, "zle", "Nie udało się zapisać loginu. Spróbuj ponownie."); }
  }
});
tresc.addEventListener("input", e => { if(e.target.id === "kod") zapisz(kodKey(e.target.dataset.k), e.target.value); });
tresc.addEventListener("change", async e => {
  if(e.target.id !== "plik" || !e.target.files[0]) return;
  const p = e.target.files[0], t = $("#kod");
  if(p.size > 200000) return ustawStatus(otwarte(), "zle", "Ten plik jest za duży na kod programu.");
  t.value = await p.text();
  e.target.value = "";
  t.dispatchEvent(new Event("input", { bubbles: true }));
});
/* Tab wstawia wcięcie, Enter je przedłuża; Esc, a potem Tab wychodzi z pola */
let bezTab = false;
tresc.addEventListener("keydown", e => {
  const t = e.target;
  if(t.id !== "kod") return;
  if(e.key === "Escape"){ bezTab = true; return; }
  const wstaw = s => { e.preventDefault(); document.execCommand("insertText", false, s); };       // execCommand zostawia działające Ctrl+Z
  if(e.key === "Tab" && !e.shiftKey && !bezTab) wstaw("    ");
  else if(e.key === "Enter" && !e.ctrlKey){
    const w = t.value.slice(0, t.selectionStart).split("\n").pop();
    wstaw("\n" + /^[ \t]*/.exec(w)[0] + (/\{\s*$/.test(w) ? "    " : ""));
  }
  bezTab = false;
});
