/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — „Aktywność” i „Statystyka” z listy postępów na innej stronie (zadania-oi-oij.html)

   Zalogowany widzi te same dane co w progress-app: listę, zadania ze strony, ze Szkopuła, Codeforces i CodeChefa, na żywo.
   Bez konta są tu przykładowe dane, przygaszone i nieklikalne, a na nich zachęta do logowania (.pp-zacheta).
   Strona daje HTML sekcji #postepy i okna #kontoOkno, a przed tym plikiem Chart.js. Wygląd: konto/postepy.css.
   Rysuje progress-app/aktywnosc.js, liczy progress-app/postep.js, logowaniem zajmuje się okno.js.
   ══════════════════════════════════════════════════════════════════ */

import { haszKomputera } from "./pamiec.js";
import { rysujPostepy, wyczyscWybor } from "/progress-app/aktywnosc.js";
import { completionEvents, dolaczStrone, elementSzkopul, elementyKont, katalogOij, CPP_URL, OIJ_URL } from "/progress-app/postep.js";
import { odswiezCicho, nazwySzkopula } from "/progress-app/szkopul.js";
import "./okno.js";

const $ = id => document.getElementById(id), DZIEN = 86400000;
const karty = $("ppKarty"), okno = $("kontoOkno");

/* ─ przykładowe dane ─
   Zawsze takie same względem dzisiejszego dnia, żeby wykres nie zmieniał się przy każdym odświeżeniu. */
const PRZYKLAD_URL = ["https://t-olimpians.com/", "https://t-olimpians.com/", "https://szkopul.edu.pl/", "https://t-olimpians.com/", "https://szkopul.edu.pl/", "https://codeforces.com/", "https://atcoder.jp/"];
function przyklad(){
  const dzis = new Date(), out = [];
  dzis.setHours(12, 0, 0, 0);
  let x = 20261;
  const los = () => (x = (x * 48271) % 2147483647) / 2147483647;
  for(let i = 363; i >= 0; i--){
    const d = new Date(dzis);
    d.setDate(d.getDate() - i);
    const weekend = d.getDay() === 0 || d.getDay() === 6, a = los(), b = los();
    if(i > 3 && a > 0.16 + 0.5 * (1 - i / 363) + (weekend ? 0.16 : 0)) continue;
    for(let n = 1 + Math.floor(b * b * (weekend ? 8 : 5)); n > 0; n--){
      const r = los();
      out.push({ t: +d, kind: r < 0.8 ? "zadanie" : r < 0.93 ? "film" : "temat", title: "", url: PRZYKLAD_URL[Math.floor(los() * PRZYKLAD_URL.length)] });
    }
  }
  return out;
}

/* ─ dane konta ─ */

const pliki = {};
const plik = (url, zrob) => pliki[url] ||= fetch(url).then(r => { if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(zrob)
  .catch(e => { console.error("Postępy:", url, e); return false; });
const kompendium = () => plik("/network-data.json", d => Array.isArray(d) && d);
const kursy = () => plik(CPP_URL, d => !!d && Array.isArray(d.kursy) && d);
const oij = () => plik(OIJ_URL, katalogOij);

let sesja = null;            // { hash, stop: [funkcje], lista, strona, szkopul, cf, cc, blad }; dane z bazy: undefined = jeszcze nie przyszły
let narysowane = false;

async function pokaz(s){
  if(!s.lista || !s.strona || !s.szkopul || !s.cf || !s.cc) return;
  const [komp, cpp, katalog, nazwy] = await Promise.all([kompendium(), kursy(), s.strona.oij ? oij() : null, s.szkopul.daty ? nazwySzkopula() : null]);
  if(sesja !== s) return;
  const zeSzkopula = elementSzkopul(s.szkopul, nazwy), { items, strona } = dolaczStrone(s.lista, s.strona, komp, cpp, katalog || null, zeSzkopula);
  rysujPostepy({ gotowe: true, zdarzenia: completionEvents([...items, strona, zeSzkopula, ...elementyKont(s.cf, s.cc)], komp, cpp), dopisane: strona.dopisane });
}
function blad(s, e){
  console.error("Postępy:", e);
  if(sesja !== s || s.blad) return;
  s.blad = true;
  rysujPostepy({ komunikat: "Nie udało się połączyć z bazą. Sprawdź internet i odśwież stronę." });
}
async function otworz(hash){
  const s = sesja = { hash, stop: [] };
  rysujPostepy({});
  try{
    const [u, k, fs] = await Promise.all([import("/progress-app/uczniowie.js"), import("/progress-app/konta.js"), import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")]);
    const profil = await u.fetchProfile(hash);
    if(sesja !== s || !profil) return;       // konta już nie ma: wyloguje je konto.js
    const sluchaj = (gdzie, zrob) => s.stop.push(fs.onSnapshot(gdzie, x => { if(sesja === s){ zrob(x); pokaz(s); } }, e => blad(s, e)));
    sluchaj(fs.collection(u.db, u.itemsCollectionOf(hash, profil)), x => { s.lista = x.docs.filter(d => d.id !== u.PROFILE_ID).map(d => ({ id: d.id, ...d.data() })); });
    sluchaj(u.stronaRef(hash), x => { s.strona = x.data() || {}; });
    // zadania zrobione przed chwilą na Szkopule, Codeforces i CodeChefie: przy wejściu i po powrocie do karty, tak jak w progress-app
    const zeSzkopula = () => { if(!document.hidden && s.szkopul && s.szkopul.login) odswiezCicho(hash, s.szkopul, d => fs.setDoc(u.szkopulRef(hash), d), () => sesja === s); };
    const zCodeforces = () => { if(!document.hidden) k.odswiezCodeforces({ wez: () => s.cf, zapisz: d => k.zapiszKonto(hash, "cf", d), zyje: () => sesja === s }); };
    const zCodechefa = () => { if(!document.hidden) k.odswiezCodechef({ wez: () => s.cc, zapisz: d => k.zapiszKonto(hash, "cc", d), zyje: () => sesja === s }); };
    s.odswiez = () => { zeSzkopula(); zCodeforces(); zCodechefa(); };
    sluchaj(u.szkopulRef(hash), x => { const pierwszy = !s.szkopul; s.szkopul = x.data() || {}; if(pierwszy) zeSzkopula(); });
    sluchaj(u.cfRef(hash), x => { const pierwszy = !s.cf; s.cf = x.data() || {}; if(pierwszy) zCodeforces(); });
    sluchaj(u.ccRef(hash), x => { const pierwszy = !s.cc; s.cc = x.data() || {}; if(pierwszy) zCodechefa(); });
  }catch(e){ blad(s, e); }
}
function zamknij(){
  if(sesja) for(const f of sesja.stop) f();
  sesja = null;
  wyczyscWybor();
}
/* Rysuje to, co pasuje do zalogowanej osoby; można wołać, ile się chce. */
function dopasuj(){
  const h = haszKomputera();
  if(narysowane && (sesja ? sesja.hash : null) === h) return;
  narysowane = true;
  zamknij();
  for(const x of karty.querySelectorAll(".pp-karta > :not(.pp-nagl)")) x.inert = !h;     // nagłówek zostaje: „Statystykę” zwija też gość
  if(h) otworz(h);
  else rysujPostepy({ gotowe: true, zdarzenia: przyklad() });
}
addEventListener("tol:konto", dopasuj);
addEventListener("online", () => { if(sesja && sesja.blad){ narysowane = false; dopasuj(); } });
document.addEventListener("visibilitychange", () => { if(sesja && sesja.odswiez) sesja.odswiez(); });
dopasuj();

/* ─ zwijanie ─ */

const KLUCZ_ZWIN = "tolimpians:postepy-zwiniete", zwin = $("ppZwin");
function ustawZwin(tak){
  document.documentElement.classList.toggle("pp-zwiniete", tak);
  zwin.textContent = tak ? "Pokaż" : "Zwiń";
  zwin.setAttribute("aria-expanded", String(!tak));
}
zwin.addEventListener("click", () => {
  const tak = !document.documentElement.classList.contains("pp-zwiniete");
  ustawZwin(tak);
  try{ tak ? localStorage.setItem(KLUCZ_ZWIN, "1") : localStorage.removeItem(KLUCZ_ZWIN); }catch(e){}
});
ustawZwin(document.documentElement.classList.contains("pp-zwiniete"));

/* sama „Statystyka”: schowana, dopóki ktoś jej nie otworzy; wybór pamięta przeglądarka */
const KLUCZ_STAT = "tolimpians:statystyka-otwarta", stZwin = $("stZwin");
function ustawStat(otwarta){
  document.documentElement.classList.toggle("st-otwarta", otwarta);
  stZwin.textContent = otwarta ? "Zwiń" : "Pokaż";
  stZwin.setAttribute("aria-expanded", String(otwarta));
}
stZwin.addEventListener("click", () => {
  const otwarta = !document.documentElement.classList.contains("st-otwarta");
  ustawStat(otwarta);
  try{ otwarta ? localStorage.setItem(KLUCZ_STAT, "1") : localStorage.removeItem(KLUCZ_STAT); }catch(e){}
});
ustawStat(document.documentElement.classList.contains("st-otwarta"));

/* ─ okno konta: otwieranie i zamykanie (treść rysuje okno.js) ─ */

let skad = null;
function zamknijOkno(){
  if(!okno.classList.contains("active")) return;
  okno.classList.remove("active");
  document.body.style.overflow = "";
  if(skad && skad.isConnected) skad.focus({ preventScroll: true });
}
// przechwytywanie: okno ma być widoczne, zanim okno.js ustawi kursor w polu
document.addEventListener("click", e => {
  const b = e.target.closest("[data-konto]");
  if(!b) return;
  skad = b;
  okno.classList.add("active");
  document.body.style.overflow = "hidden";
  okno.querySelector("[data-zamknij]").focus();
}, true);
okno.addEventListener("click", e => { if(e.target === okno || e.target.closest("[data-zamknij]")) zamknijOkno(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") zamknijOkno(); });
// kliknięcie w przykładowe dane też prowadzi do logowania
$("ppSrodek").addEventListener("click", e => { if(!haszKomputera() && !e.target.closest("[data-konto], #stZwin")) $("ppZaloz").click(); });
