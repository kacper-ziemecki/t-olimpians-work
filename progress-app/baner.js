/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — baner ucznia: odznaki, statystyki, rysowanie i karta widoczna dla innych

   Używają tego: liga.js (publikowanie karty), profil.js (okno edycji), admin.html (usuwanie kart), liga/ (strona i panel konkursów).
   Wygląd: baner.css, rysunki odznak: img/odznaki/<id>.svg (romby w stylu rang „Klawisz”), ramki: ramki.js.

   DANE
     training_items_<hasz>_liga/profil    to, co uczeń ustawił w oknie edycji:
       { nick, kolor, ramka, avatar, baner, film, odznaki: [id|""×3], staty: [id|""×3], wart: { id: "812" }, wlasna: { n, w }, t }
       avatar i baner = data:image/… (obrazki przycięte i zmniejszone w przeglądarce: 256×256 i 480×640)
       film = "" albo odsyłacz do filmiku (film.js); baner jest wtedy jego pierwszą klatką
     training_items_liga_<liga>/<id karty>    karta ucznia, którą widzą inni z tej ligi (karta() niżej): uczestnicy konkursów ligi.
       Powstaje, gdy uczeń wybierze ligę, odświeża się przy wejściu na listę postępów, a po zmianie ligi przechodzi do nowej.
       ID karty = skrót SHA-256 hasza — z karty nie da się odczytać hasza ucznia.
   Karty innych uczniów pochodzą z bazy, więc przed narysowaniem zawsze przechodzą przez czystaKarta().
   ══════════════════════════════════════════════════════════════════ */

import { doc, collection, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, PREFIX, idKarty } from "/progress-app/uczniowie.js";
import { ramkaOf, ramkaHTML } from "/progress-app/ramki.js";
import { film, filmHTML } from "/progress-app/film.js";
import { faktyOlimp, statOlimp } from "/olimpiady/olimp.js";

/* od = rating, od którego zaczyna się liga (pasy na wykresie); opis = zakres zadań, url = materiały do tego zakresu */
export const LIGI = [
  { id: "braz",     nazwa: "Brąz",     od: 0,    opis: "1. sekcja C++", url: "/materialy.html#etap-1", kolor: "#b08a64" },
  { id: "srebro",   nazwa: "Srebro",   od: 500,  opis: "2. sekcja C++", url: "/materialy.html#etap-2", kolor: "#d0d0d0" },
  { id: "zloto",    nazwa: "Złoto",    od: 1000, opis: "3. sekcja C++", url: "/materialy.html#etap-3", kolor: "#c9b752" },
  { id: "platyna",  nazwa: "Platyna",  od: 1500, opis: "proste algorytmy na finalistę OIJ", kolor: "#5eacb7" },
  { id: "master",   nazwa: "Master",   od: 2000, opis: "algorytmy na laureata OIJ", kolor: "#afa1d8" },
  { id: "predator", nazwa: "Predator", od: 2500, opis: "algorytmy na finalistę OI", kolor: "#d07f8c" }
];
export const ligaOf = id => LIGI.find(l => l.id === id) || null;

/* ─ odznaki ─
   Z polem „ile” odblokowują się same (faktyZ() niżej). Pozostałe uczeń zakłada na słowo.
   olimp = sprawdzane w oficjalnych wynikach po imieniu i nazwisku z konta (olimpiady/olimp.js).
   konto = serwis, z którym trzeba się połączyć, żeby było wiadomo, ile się ma (konta.js); odznaki za rating liczą się od najwyższego. */
export const ODZNAKI = [
  { grupa: "Olimpiady informatyczne", olimp: true, lista: [
    { id: "oij-etap1", nazwa: "Przejście 1 etapu OIJ", ile: 1, z: "oijEtap1", olimp: true },
    { id: "oij-finalista", nazwa: "Finalista OIJ", ile: 1, z: "oijFinal", olimp: true },
    { id: "oij-laureat", nazwa: "Laureat OIJ", ile: 1, z: "oijLaureat", olimp: true },
    { id: "oij-test-max", nazwa: "Etap 1 OIJ – test na maksa", ile: 1, z: "oijTest", olimp: true },
    { id: "oij-szkolny-max", nazwa: "Etap 1 OIJ – część szkolna na maksa", ile: 1, z: "oijSzkolny", olimp: true },
    { id: "oij-domowy-max", nazwa: "Etap 1 OIJ – część domowa na maksa", ile: 1, z: "oijDomowy", olimp: true },
    { id: "oi-etap1", nazwa: "Przejście 1 etapu OI", ile: 1, z: "oiEtap1", olimp: true },
    { id: "oi-finalista", nazwa: "Finalista OI", ile: 1, z: "oiFinal", olimp: true },
    { id: "oi-laureat", nazwa: "Laureat OI", ile: 1, z: "oiLaureat", olimp: true },
    { id: "oi-etap1-max", nazwa: "I etap OI na maksa", ile: 1, z: "oiMaks", olimp: true }
  ] },
  { grupa: "Olimpiady matematyczne", lista: [
    { id: "omj-etap1", nazwa: "Przejście 1 etapu OMJ", ile: 1, z: "omjEtap1", olimp: true },
    { id: "omj-finalista", nazwa: "Finalista OMJ", ile: 1, z: "omjFinal", olimp: true },
    { id: "omj-laureat", nazwa: "Laureat OMJ", ile: 1, z: "omjLaureat", olimp: true },
    { id: "om-etap1", nazwa: "Przejście 1 etapu OM", ile: 1, z: "omEtap1", olimp: true },
    { id: "om-finalista", nazwa: "Finalista OM", ile: 1, z: "omFinal", olimp: true },
    { id: "om-laureat", nazwa: "Laureat OM", ile: 1, z: "omLaureat", olimp: true }
  ] },
  { grupa: "InstaLogik", lista: [
    { id: "instalogik-finalista", nazwa: "Finalista InstaLogik", ile: 1, z: "ilFinal", olimp: true, brak: "Nie ma w wynikach edycji I–VI" },      // VII edycja nie ogłosiła nazwisk
    { id: "instalogik-laureat", nazwa: "Laureat InstaLogik", ile: 1, z: "ilLaureat", olimp: true, brak: "Nie ma w wynikach edycji I–VI" }
  ] },
  { grupa: "Reprezentacja Polski", lista: [
    { id: "ioi", nazwa: "Reprezentant na IOI" },
    { id: "ioi-medal", nazwa: "Medalista IOI" },
    { id: "ceoi", nazwa: "Reprezentant na CEOI" },
    { id: "boi", nazwa: "Reprezentant na BOI" },
    { id: "ejoi", nazwa: "Reprezentant na EJOI" }
  ] },
  { grupa: "Inne konkursy", lista: [
    { id: "slazak-laureat", nazwa: "Laureat Zdolnego Ślązaka" },
    { id: "slazak-finalista", nazwa: "Finalista Zdolnego Ślązaka" },
    { id: "logia-laureat", nazwa: "Laureat LOGII" }
  ] },
  { grupa: "Codeforces i CodeChef", konta: true, lista: [
    { id: "cf-1000", nazwa: "Codeforces 1000+", ile: 1000, z: "cfMax", konto: "Codeforces" },
    { id: "cf-1400", nazwa: "Codeforces 1400+", ile: 1400, z: "cfMax", konto: "Codeforces" },
    { id: "cf-1600", nazwa: "Codeforces 1600+", ile: 1600, z: "cfMax", konto: "Codeforces" },
    { id: "cf-1900", nazwa: "Codeforces 1900+", ile: 1900, z: "cfMax", konto: "Codeforces" },
    { id: "cf-2100", nazwa: "Codeforces 2100+", ile: 2100, z: "cfMax", konto: "Codeforces" },
    { id: "cf-zad-50", nazwa: "50 zadań na Codeforces", ile: 50, z: "cf", konto: "Codeforces", ewolucje: [
      { id: "cf-zad-100", nazwa: "100 zadań na Codeforces", ile: 100, z: "cf" },
      { id: "cf-zad-500", nazwa: "500 zadań na Codeforces", ile: 500, z: "cf" },
      { id: "cf-zad-1000", nazwa: "1000 zadań na Codeforces", ile: 1000, z: "cf" }
    ] },
    { id: "cc-1000", nazwa: "CodeChef 1000+", ile: 1000, z: "ccMax", konto: "CodeChef" },
    { id: "cc-1400", nazwa: "CodeChef 1400+", ile: 1400, z: "ccMax", konto: "CodeChef" },
    { id: "cc-1600", nazwa: "CodeChef 1600+", ile: 1600, z: "ccMax", konto: "CodeChef" },
    { id: "cc-1800", nazwa: "CodeChef 1800+", ile: 1800, z: "ccMax", konto: "CodeChef" },
    { id: "cc-2000", nazwa: "CodeChef 2000+", ile: 2000, z: "ccMax", konto: "CodeChef" },
    { id: "cc-2200", nazwa: "CodeChef 2200+", ile: 2200, z: "ccMax", konto: "CodeChef" },
    { id: "cc-2500", nazwa: "CodeChef 2500+", ile: 2500, z: "ccMax", konto: "CodeChef" },
    { id: "cc-zad-50", nazwa: "50 zadań na CodeChefie", ile: 50, z: "cc", konto: "CodeChef", ewolucje: [
      { id: "cc-zad-100", nazwa: "100 zadań na CodeChefie", ile: 100, z: "cc" },
      { id: "cc-zad-500", nazwa: "500 zadań na CodeChefie", ile: 500, z: "cc" },
      { id: "cc-zad-1000", nazwa: "1000 zadań na CodeChefie", ile: 1000, z: "cc" }
    ] }
  ] },
  { grupa: "Odblokowywane na T-Olimpians", auto: true, lista: [
    { id: "tol-10", nazwa: "10 zadań T-Olimpians", ile: 10, z: "zadania", ewolucje: [
      { id: "tol-50", nazwa: "50 zadań T-Olimpians", ile: 50, z: "zadania" },
      { id: "tol-100", nazwa: "100 zadań T-Olimpians", ile: 100, z: "zadania" },
      { id: "tol-300", nazwa: "300 zadań T-Olimpians", ile: 300, z: "zadania" },
      { id: "tol-500", nazwa: "500 zadań T-Olimpians", ile: 500, z: "zadania" }
    ] },
    { id: "szkopul-10", nazwa: "10 zadań na Szkopule", ile: 10, z: "szkopul", konto: "Szkopuł", ewolucje: [
      { id: "szkopul-50", nazwa: "50 zadań na Szkopule", ile: 50, z: "szkopul" },
      { id: "szkopul-100", nazwa: "100 zadań na Szkopule", ile: 100, z: "szkopul" },
      { id: "szkopul-500", nazwa: "500 zadań na Szkopule", ile: 500, z: "szkopul" }
    ] },
    { id: "seria-7", nazwa: "7 dni z rzędu", ile: 7, z: "seria" },
    { id: "seria-30", nazwa: "30 dni z rzędu", ile: 30, z: "seria" },
    { id: "seria-100", nazwa: "100 dni z rzędu", ile: 100, z: "seria" },
    { id: "runda-1", nazwa: "Zwycięzca rundy", ile: 1, z: "wygrane", ewolucje: [
      { id: "runda-2", nazwa: "Zwycięzca 2 rund", ile: 2, z: "wygrane" },
      { id: "runda-5", nazwa: "Zwycięzca 5 rund", ile: 5, z: "wygrane" },
      { id: "runda-10", nazwa: "Zwycięzca 10 rund", ile: 10, z: "wygrane" }
    ] },
    { id: "runda-passa-2", nazwa: "Zwycięzca 2 rund pod rząd", ile: 2, z: "passa" }
  ] }
];
/* dawne osobne odznaki: w profilu → podstawowe id ewolucji, na starej karcie szkopul-200 (już nie ma) → szkopul-100 */
const W_PROFILU = { "szkopul-50": "szkopul-10", "szkopul-100": "szkopul-10", "szkopul-200": "szkopul-10" }, NA_KARCIE = { "szkopul-200": "szkopul-100" };
const zamien = (v, m) => Array.isArray(v) ? v.map(id => m[id] || id).map((id, i, t) => t.indexOf(id) === i ? id : "") : v;      // ta sama odznaka dwa razy → drugi slot pusty
const ODZNAKA = new Map(ODZNAKI.flatMap(g => g.lista).flatMap(o => [o, ...(o.ewolucje || [])]).map(o => [o.id, o]));
export const odznakaOf = id => ODZNAKA.get(id) || null;
export const odznakaUrl = id => `/img/odznaki/${id}.svg`;
/** Czy uczeń może ją nosić: odznaki „na słowo” zawsze, automatyczne po spełnieniu warunku. */
export const odblokowana = (o, f) => !o.ile || (f[o.z] || 0) >= o.ile;
/** Odznaka z ewolucjami: w profilu zostaje jej podstawowe id, a na banerze widać najwyższy zdobyty stopień. */
export const stopien = (o, f) => (o.ewolucje || []).filter(e => odblokowana(e, f)).pop() || o;

/* ─ statystyki ─
   auto = wartość z faktów (null = jeszcze jej nie znamy); reszta = to, co uczeń wpisał. konto = jak przy odznakach. */
export const STATY = [
  { id: "szkopul", nazwa: "Zadania na Szkopule", auto: "szkopul", reczna: true },
  { id: "cf", nazwa: "Zadania na Codeforces", auto: "cf", konto: "Codeforces" },
  { id: "cf-rating", nazwa: "Rating na Codeforces", auto: "cfRating", konto: "Codeforces" },
  { id: "cc", nazwa: "Zadania na CodeChefie", auto: "cc", konto: "CodeChef" },
  { id: "cc-rating", nazwa: "Rating na CodeChefie", auto: "ccRating", konto: "CodeChef" },
  { id: "lata", nazwa: "Lata nauki" },
  { id: "tol", nazwa: "Ukończone zadania T-Olimpians", auto: "zadania" },
  { id: "tol-tematy", nazwa: "Ukończone tematy T-Olimpians", auto: "tematy" },
  { id: "seria", nazwa: "Najdłuższa seria dni", auto: "seria" },
  { id: "zawody", nazwa: "Rundy T-Olimpians", auto: "zawody" },
  { id: "atcoder", nazwa: "Zadania na AtCoderze" },
  { id: "cses", nazwa: "Zadania na CSES" },
  { id: "leetcode", nazwa: "Zadania na LeetCode" },
  { id: "starty", nazwa: "Starty w konkursach" },
  { id: "algorytm", nazwa: "Ulubiony algorytm", tekst: true },
  { id: "wlasna", nazwa: "Własna statystyka", tekst: true, wlasna: true }
];
/** Także miejsca z olimpiad: „oi-30-2” = II etap XXX OI (nie ma ich w STATY, bo każdy ma inne). */
export const statOf = id => STATY.find(s => s.id === id) || (typeof id === "string" ? statOlimp(id) : null);
export const MAX = { nick: 20, wart: 9, tekst: 20, nazwa: 24 };

/** Wartość statystyki do pokazania ("" = nie ma czego pokazać). */
export function statWartosc(s, p, f){
  if(s.olimp) return (f.olimp || {})[s.id] || "";
  if(s.auto && f[s.auto] !== null && f[s.auto] !== undefined) return String(f[s.auto]);
  if(s.auto && !s.reczna) return "";
  return s.wlasna ? p.wlasna.w : (p.wart[s.id] || "");
}
const statNazwa = (s, p) => s.wlasna ? p.wlasna.n : s.nazwa;

/* kolor ramki; "" = kolor własny ramki (zielony kod), a jak go nie ma — kolor ligi */
export const KOLORY = [
  { id: "", nazwa: "Domyślny" },
  { id: "zielen", nazwa: "Zieleń", kolor: "#5a9e6c" },
  { id: "kosc", nazwa: "Kość", kolor: "#dcd6c8" },
  { id: "zloto", nazwa: "Złoto", kolor: "#cdb44f" },
  { id: "morski", nazwa: "Morski", kolor: "#5eacb7" },
  { id: "fiolet", nazwa: "Fiolet", kolor: "#afa1d8" },
  { id: "czerwien", nazwa: "Czerwień", kolor: "#d25c69" },
  { id: "pomarancz", nazwa: "Pomarańcz", kolor: "#d98a4e" },
  { id: "blekit", nazwa: "Błękit", kolor: "#6c97d6" },
  { id: "roz", nazwa: "Róż", kolor: "#d487b4" }
];
export const kolorRamki = (kolor, ramka, liga) => (KOLORY.find(x => x.id === kolor) || {}).kolor || (ramkaOf(ramka) || {}).kolor || (ligaOf(liga) || {}).kolor || "#5a9e6c";

/* ─ porządkowanie danych z bazy ─ */

const OBRAZ = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/;
const obraz = v => typeof v === "string" && v.length < 400000 && OBRAZ.test(v) ? v : "";
const tekst = (v, n) => typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim().slice(0, n) : "";
const trzy = (v, ok) => [0, 1, 2].map(i => Array.isArray(v) && ok(v[i]) ? v[i] : "");
const liczba = v => Number.isFinite(v) ? v : 0;

export function czystyProfil(p, imie){
  p = p && typeof p === "object" ? p : {};
  const w = p.wart && typeof p.wart === "object" ? p.wart : {}, wl = p.wlasna && typeof p.wlasna === "object" ? p.wlasna : {};
  return {
    nick: tekst(p.nick, MAX.nick) || tekst(String(imie || "").trim().split(/\s+/)[0], MAX.nick) || "Uczeń",
    kolor: KOLORY.some(k => k.id === p.kolor) ? p.kolor : "", ramka: ramkaOf(p.ramka) ? p.ramka : "",
    avatar: obraz(p.avatar), baner: obraz(p.baner), film: film(p.film),
    odznaki: trzy(zamien(p.odznaki, W_PROFILU), odznakaOf), staty: trzy(p.staty, statOf),
    wart: Object.fromEntries(STATY.map(s => [s.id, tekst(w[s.id], s.tekst ? MAX.tekst : MAX.wart)]).filter(x => x[1])),
    wlasna: { n: tekst(wl.n, MAX.nazwa), w: tekst(wl.w, MAX.tekst) }
  };
}

/** Karta = to, co widać na banerze; tylko to trafia do innych uczestników (bez listy zadań, loginu i hasza). */
export function karta(p, f){
  return {
    nick: p.nick, kolor: p.kolor, ramka: p.ramka, baner: p.baner, film: p.film, liga: f.liga || "", rating: f.liga ? f.rating : 0,
    odznaki: p.odznaki.filter(id => id && odblokowana(odznakaOf(id), f)).map(id => stopien(odznakaOf(id), f).id),
    staty: p.staty.map(statOf).filter(Boolean).map(s => ({ n: statNazwa(s, p), w: statWartosc(s, p, f) })).filter(s => s.n && s.w)
  };
}
export function czystaKarta(id, k){
  return {
    id, nick: tekst(k.nick, MAX.nick) || "Uczeń", kolor: KOLORY.some(x => x.id === k.kolor) ? k.kolor : "", ramka: ramkaOf(k.ramka) ? k.ramka : "", baner: obraz(k.baner), film: film(k.film),
    liga: ligaOf(k.liga) ? k.liga : "", rating: Math.round(liczba(k.rating)), t: liczba(k.t),
    odznaki: (Array.isArray(k.odznaki) ? zamien(k.odznaki, NA_KARCIE) : []).filter(odznakaOf).slice(0, 3),
    staty: (Array.isArray(k.staty) ? k.staty : []).filter(s => s && typeof s === "object").map(s => ({ n: tekst(s.n, 40), w: tekst(s.w, MAX.tekst) })).filter(s => s.n && s.w).slice(0, 3)
  };
}

/* ─ karta w bazie ─ */

/* zadania zaliczone na stronie (dokument „strona”, konto/konto.js) */
const zeStrony = d => d ? ["zad", "oij"].reduce((n, k) => n + Object.values(d[k] && typeof d[k] === "object" ? d[k] : {}).filter(Boolean).length, 0) : null;
/** Liczby, z których korzystają odznaki i statystyki. dokumenty = { szkopul, liga, cf, cc, olimp, strona } z kolekcji ligi ucznia,
    a = { zadania, tematy, seria } z listy postępów; null = jeszcze nieznane albo konto niepołączone.
    Liga nie zna listy postępów (a = null), więc zadania T-Olimpians liczy z dokumentu „strona”. */
export function faktyZ(dokumenty, a){
  const l = dokumenty.liga, h = (l && Array.isArray(l.historia) ? l.historia : []).filter(x => x && Number.isFinite(x.po)), s = dokumenty.szkopul;
  const konto = (id, pole) => { const k = dokumenty[id]; return k && k.login && k.sync ? liczba(k[pole]) : null; };
  return {
    liga: l && ligaOf(l.liga) ? l.liga : "", rating: h.length ? h[h.length - 1].po : 0,
    szkopul: s && s.login ? (Array.isArray(s.zrobione) ? s.zrobione.length : 0) : null,
    cf: konto("cf", "zadania"), cfRating: konto("cf", "rating"), cfMax: konto("cf", "max"),
    cc: konto("cc", "zadania"), ccRating: konto("cc", "rating"), ccMax: konto("cc", "max"),
    ...faktyOlimp(dokumenty.olimp),
    zadania: a ? a.zadania : zeStrony(dokumenty.strona), tematy: a ? a.tematy : null, seria: a ? a.seria : null,
    zawody: h.length, wygrane: h.filter(x => x.miejsce === 1).length,
    passa: h.reduce((p, x) => { const n = x.miejsce === 1 ? p.n + 1 : 0; return { n, max: Math.max(p.max, n) }; }, { n: 0, max: 0 }).max      // najwięcej wygranych pod rząd
  };
}
export const kartyLigiCol = liga => collection(db, PREFIX + "liga_" + liga);
export const kartaLigiRef = (liga, idK) => doc(db, PREFIX + "liga_" + liga, idK);
export { idKarty };
/** Dopisuje kartę uczniowi, który wybrał ligę, ale jeszcze jej nie ma (np. nie wchodził na listę postępów od czasu wprowadzenia kart).
    dokumenty = { szkopul, liga, profil }. Istniejącej karty nie rusza, bo ta z listy postępów ma więcej statystyk. idK podaje konto otwarte (liga/konto.js). */
export async function dopiszKarte(hash, imie, dokumenty, idK = ""){
  const f = faktyZ(dokumenty, null);
  if(!f.liga) return false;
  const ref = kartaLigiRef(f.liga, idK || await idKarty(hash));
  if((await getDoc(ref)).exists()) return false;
  await setDoc(ref, { ...karta(czystyProfil(dokumenty.profil, imie), f), t: Date.now() });
  return true;
}
/** Kasuje kartę we wszystkich ligach oprócz podanej (b = writeBatch). */
export function skasujKarty(b, idK, oprocz = ""){
  for(const l of LIGI) if(l.id !== oprocz) b.delete(kartaLigiRef(l.id, idK));
}
/** Uczestnicy od najwyższego ratingu; przy remisie wcześniej zapisani wyżej. Remis = to samo miejsce. */
export function ranking(docs){
  const k = docs.map(d => czystaKarta(d.id, d.data())).sort((a, b) => b.rating - a.rating || a.t - b.t);
  const remis = k.every(x => x.rating === (k[0] || {}).rating);      // pierwsza runda: wszyscy mają 0, więc nie ma miejsc
  k.forEach((x, i) => { x.miejsce = remis ? 0 : i && k[i - 1].rating === x.rating ? k[i - 1].miejsce : i + 1; });
  return k;
}

/* ─ rysowanie banera ─ */

export function esc(s){
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
/** Nazwa statystyki; „T-Olimpians” nie łamie się na łączniku. */
export const nazwaHTML = n => esc(n).replace(/T-Olimpians/g, "<nobr>$&</nobr>");
const ladna = w => /^\d{5,}$/.test(w) ? w.replace(/\B(?=(\d{3})+$)/g, " ") : w;

/* k.zywy = wgrywany właśnie filmik: zamiast obrazka jest płótno, po którym rysuje edytor (profil.js) */
export function banerHTML(k, { puste = false } = {}){
  const l = ligaOf(k.liga), kolor = kolorRamki(k.kolor, k.ramka, k.liga);
  const tlo = k.zywy ? `<canvas class="bn-foto" data-zywy width="480" height="640"></canvas>` : k.baner ? `<img class="bn-foto" src="${k.baner}" alt="">${filmHTML(k.film)}`
    : `<span class="bn-foto bn-brak"><svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice"><path d="M150 40 250 110 180 180 280 250 170 330 240 400M150 40 120 120 180 180 130 260 170 330M250 110 300 60M280 250 300 190M130 260 90 330 170 330"/><g>${[[150, 40], [250, 110], [180, 180], [280, 250], [170, 330], [120, 120], [130, 260], [90, 330]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join("")}</g></svg>${l ? `<img src="/img/rangi/klawisz-${l.id}.svg" alt="">` : `<img src="/img/logo/t-olimpians-znak.svg" alt="">`}</span>`;
  const odz = puste ? [0, 1, 2].map(i => k.odznaki[i] || "") : k.odznaki;
  const st = puste ? [0, 1, 2].map(i => k.staty[i] || null) : k.staty;
  return `<article class="bn${k.ramka ? " z-ramka" : ""}${(ramkaOf(k.ramka) || {}).duza ? " duza" : ""}${(ramkaOf(k.ramka) || {}).obraz ? " z-obrazu" : ""}" style="--a:${kolor}" aria-label="Baner: ${esc(k.nick)}"><div class="bn-in">
    ${tlo}<i class="bn-ukos" aria-hidden="true"></i><i class="bn-panel" aria-hidden="true"></i>
    <b class="bn-nick" style="--len:${Math.max(9, k.nick.length)}">${esc(k.nick)}</b>
    ${l ? `<span class="bn-liga"><img src="/img/rangi/klawisz-${l.id}.svg" alt="Liga ${l.nazwa}"><b>${k.rating}</b></span>` : ""}
    <span class="bn-odz">${odz.map(id => id ? `<img src="${odznakaUrl(id)}" alt="${esc(odznakaOf(id).nazwa)}" title="${esc(odznakaOf(id).nazwa)}">` : `<i aria-hidden="true"></i>`).join("")}</span>
    <span class="bn-staty">${st.map(s => s ? `<span${s.w.length > 9 ? ' class="dl"' : ""}><small>${nazwaHTML(s.n)}</small><b>${esc(ladna(s.w))}</b></span>` : `<span class="pusty"><small>Wolne miejsce</small><b>–</b></span>`).join("")}</span>
  </div>${ramkaHTML(k.ramka, kolor)}</article>`;
}

/* banery w rzędzie: jeden w podglądzie poniżej i w prezentacji na starcie konkursu (liga/prezentacja.js), trzy na podium (liga/widoki.js) */
export const trojkaHTML = (karty, ja = "") => `<ol class="pb-trojka" data-n="${karty.length}">${karty.map((k, j) => `<li class="${k.id === ja ? "ja" : ""}" style="--i:${j}">
          <div class="pb-kto">${k.miejsce ? `<b>#${k.miejsce}</b>` : ""}${k.id === ja ? "<span>Ty</span>" : ""}</div>${banerHTML(k)}</li>`).join("")}</ol>`;

/* ─ podgląd w edytorze (profil.js): baner ucznia tak, jak na starcie konkursu; prawdziwa prezentacja jest w liga/prezentacja.js ─ */

export function pokazBaner({ tytul, opis = "", karta, ja = "" }){
  const d = document.createElement("dialog");
  d.className = "pb";
  d.setAttribute("aria-label", tytul);
  d.innerHTML = `
    <header class="pb-gora"><div><h2>${esc(tytul)}</h2><p>${esc(opis)}</p></div><button type="button" class="btn-primary">Zamknij</button></header>
    <div class="pb-scena">${trojkaHTML([karta], ja)}</div>`;
  d.querySelector(".pb-gora button").addEventListener("click", () => d.close());
  d.addEventListener("close", () => d.remove());
  document.body.appendChild(d);
  d.showModal();
}
