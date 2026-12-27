/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — strona konkursu ligi

     /liga/           T-Olimpians League: konto, ligi, rundy i ranking (league.js)
     /liga/?k=<id>    jeden konkurs: odliczanie i uczestnicy → prezentacja banerów → zadania i ranking → zakończenie (zakonczenie.js) → podium i wyniki
     /liga/?k=r--<id>  runda łączona: przenosi do konkursu ligi tej osoby (laczona.js); admin i ktoś z innej ligi dostają listę lig
     /liga/?k=m--<id>  mistrzostwa 1 na 1: drabinka, program i walka na żywo (mistrz/strona.js)
     /liga/?k=<id walki>  jedna walka mistrzostw: zadania i wysyłanie stąd, a mata, zapowiedź i werdykt z mistrz/walka.js; bez rankingu, składu i prezentacji rundy
     /liga/?k=<id>&admin   to samo oczami admina (z ukrytym rankingiem), także gdy na tym komputerze jest zapisany hasz ucznia

   Zawodnik loguje się haszem (konto.js): uczeń tym z listy postępów, pozostali swoim z konta otwartego. Dane i fazy konkursu: konkursy.js. Treści ze Szkopuła: tresc.js. Wygląd: widoki.js i strona.css.
   Skąd są wyniki:
     T-Olimpians   kod wkleja się tutaj, sprawdza go sedzia.js
     Szkopuł       kod wysyła wspólne konto T-Olimpians (wyniki-zewnetrzne.js), żeby uczestnik nie dostał ze Szkopuła powiadomienia o punktach.
                   Jego własne zgłoszenia na Szkopule się nie liczą. Sekundę po rundzie najlepsze rozwiązania idą na jego konto (oddaj.js)
     Codeforces    uczeń wysyła na Codeforces; wynik bierzemy z publicznego API po jego loginie
   Zadania dodatkowe widzi w trakcie tylko ten, kto ma komplet punktów za zwykłe: najpierw wyskakują gratulacje (maks.js), a po ich zamknięciu dochodzą te zadania.
   Każde ocenione zgłoszenie zapisuje się też w przeglądarce i jest dosyłane do bazy, gdyby na chwilę padł internet.
   ══════════════════════════════════════════════════════════════════ */

import { doc, setDoc, onSnapshot, deleteField } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import "/konto/konto.js";
import { db, parseHash, savedStudentHash, saveStudentHash, savedPanelId, ligaCollection } from "/progress-app/uczniowie.js";
import { kartyLigiCol, ranking } from "/progress-app/baner.js";
import { przygotujFilmy } from "/progress-app/film.js";
import { sesjaSzkopul, zalogujSzkopul } from "/progress-app/szkopul.js";
import {
  teraz, ustawZegar, dobreId, czyGrupa, czyMistrz, wczytajGrupe, adresKonkursu, konkursRef, wynikiCol, wynikRef, czystyKonkurs, wczytajZadania, zamrozSklad, rozdzielWyniki, uczestnicy, tablicaKonkursu, wystartowal,
  faza, poczatek, koniec, pierwsze100, kiedyKomplet, kolumnyTablicy, punktyUkryte, rankingUkryty, WERDYKTY, zgloszenia, lepszyWynik, plural, zegarek, godzina, napis
} from "/liga/konkursy.js";
import { wejdz } from "/liga/konto.js";
import { prezentacja, probneSceny as probaStartu } from "/liga/prezentacja.js";
import { przebieg, zakonczenie, probneSceny as probaKonca } from "/liga/zakonczenie.js";
import { otworzGrupe } from "/liga/laczona.js";
import { prezentacjaLaczona, probneSceny as probaStartuLaczonej } from "/liga/laczona/start.js";
import { zakonczenieLaczonej, opisKonca, probneSceny as probaKoncaLaczonej } from "/liga/laczona/koniec.js";
import { proba, poProbie } from "/liga/kulisy.js";
import { wczytajMuzyke } from "/liga/muzyka.js";
import { wczytajTlo } from "/liga/tlo.js";
import { zTlami, przygotujTla, ozywTla } from "/liga/tla.js";
import { wczytajObrazy, pokazPierwsze100, zamknijPierwsze100, trwaPierwsze100, przygotujDzwiek, odlozDzwiek } from "/liga/pierwsze-100.js";
import { pokazMaks, zamknijMaks, trwaMaks } from "/liga/maks.js";
import { pokazPowiadomienie, zamknijPowiadomienie, trwaPowiadomienie, dzwonek } from "/liga/powiadomienia.js";
import { ocen } from "/liga/sedzia.js";
import { wyslijWspolnie, zeWspolnego, probneWspolnego, zCodeforces } from "/liga/wyniki-zewnetrzne.js";
import { zapamietaj, wyslaneWspolnie, czekajace, kodZgloszenia, stanOddania, oddaj } from "/liga/oddaj.js";
import { zachowajKod, doslijKody } from "/liga/kody.js";
import { przyklady, trescTestu, uruchomNa, roznica } from "/liga/testy.js";
import { trescSzkopula } from "/liga/tresc.js";
import * as W from "/liga/widoki.js";

const $ = s => document.querySelector(s);
const tresc = $("#tresc");
const ADRES = new URLSearchParams(location.search), ID = ADRES.get("k");
const spij = ms => new Promise(r => setTimeout(r, ms));

let ja = null;               // zalogowany zawodnik (wejdz() w konto.js); null = admin
let k = null;                // konkurs
let karty = [];              // karty ligi na żywo (ze zdjęciami)
let kartySa = false;
let sklad = null;            // skład zamrożony na starcie
let G = null;                // runda łączona, do której należy ten konkurs (laczona.js)
let inni = [];               // uczestnicy jej pozostałych lig, zamrożeni razem ze składem
let walka = null;            // walka mistrzostw (mistrz/walka.js), gdy ten konkurs nią jest
let naInnych = 0;            // od kiedy po rundzie czekamy na wyniki pozostałych lig
let wynikiSa = false;
let rating = null;           // zmiany ratingu; null = admin jeszcze nie naliczył
let wyniki = new Map();      // id karty → dokument z wynikami
let stoBylo = 0;             // chwila wysłania setki, dla której komunikat „Pierwsze 100 pkt” już tu był albo jest na niego za późno
let stoCzekam = false;       // strona była otwarta, zanim ktokolwiek miał 100 punktów
let stoObrazy = null;        // obrazy komunikatu pobieramy na starcie rundy, żeby potem wyskoczył od razu
let stoOd = 0;               // od kiedy ta strona wie, kto był pierwszy (kto dopiero wszedł: kiedy tamten wysłał rozwiązanie)
let powiadomienia = [];      // od admina, od najstarszego
let przeczytane = null;      // id tych, które ta osoba już zamknęła
const zadzwonione = new Set();   // id tych, o których dał znać dźwięk, gdy strona była w tle
let wszystkie = null;        // zadania rundy, także dodatkowe; dopiero po starcie
let zadania = null;          // te z nich, które widzi ta osoba (dobierzZadania)
let komplet = 0;             // kiedy ta osoba zdobyła 100 punktów za każde zwykłe zadanie; 0 = jeszcze nie
let maksBylo = 0;            // komplet, za który gratulacje już były; od tej pory widać zadania dodatkowe
let wersjaZadan = null, bladZadan = "";
let widok = "";              // co jest teraz narysowane (faza i zakładka)
let narysowane = {};         // HTML ruchomych części, żeby nie rysować tego samego od nowa
let zakladka = "zadania", wybrane = 0;
let pokaz = null;            // trwająca prezentacja
let final = null;            // trwające zakończenie
let finalBylo = false;       // skończyło się samo albo ktoś je zamknął; potem tylko na życzenie
let finalPusty = false;      // konkurs się skończył, ale nie było jeszcze czego pokazać; czekamy na wyniki
let finalZamkniety = false;  // w tej rundzie jakieś zakończenie już się zamknęło
let bylemWTrakcie = false;   // strona była otwarta podczas konkursu, więc należy się całe zakończenie, a nie samo podium
let mrozenie = 0;            // kiedy ostatnio próbowaliśmy zamrozić skład
let sprawdzane = "";         // klucz zadania, które jest właśnie wysyłane albo oceniane przez sędziego
const czeka = new Set();     // zadania, dla których pytamy Szkopuł albo Codeforces o wynik
const status = {};           // klucz zadania → { ton, tekst, log }
let probne = {};             // nr zgłoszenia ze Szkopuła → { w, test, testy } z testów przykładowych
const ogladane = {};         // klucz zadania → { nr, test }: które zgłoszenie i który zły test uczestnik sam rozwinął (test "" = żaden)
const uruchomione = new Map();   // „nr/test” → { stan: "trwa" | "blad" | "jest", ...wynik uruchomNa() }
const wyslane = {};          // klucz zadania → numer ostatniego zgłoszenia wysłanego stąd na Szkopuł
let oddajOd = 0;             // kiedy najwcześniej znowu sprawdzić, czy jest co oddać na konto uczestnika

/* ─ pamięć przeglądarki ─ */
const czytaj = (n, d) => { try{ return JSON.parse(localStorage.getItem(n)) ?? d; }catch(e){ return d; } };
const zapisz = (n, v) => { try{ localStorage.setItem(n, JSON.stringify(v)); }catch(e){} };
const kodKey = klucz => "tol_kod_" + ID + "_" + klucz;
const maksKey = () => "tol_maks_" + ID + "_" + ja.idK;
const stoKey = () => "tol_sto_" + ID + "_" + (ja ? ja.idK : "admin");
const powKey = () => "tol_pow_" + ID + "_" + (ja ? ja.idK : "admin");
const zglKey = () => "tol_zgl_" + ID + "_" + ja.idK, probneKey = () => "tol_probne_" + ID + "_" + ja.idK;

let dymekZegar = 0;
function dymek(t){
  const d = $("#dymek");
  d.textContent = t; d.classList.add("on");
  clearTimeout(dymekZegar);
  dymekZegar = setTimeout(() => d.classList.remove("on"), 3200);
}

/* ═══ START ═══ */

const komunikat = (...a) => { tresc.innerHTML = W.komunikat(...a); };
const BRAK_KONKURSU = ["Nie ma takiego konkursu", "Mógł zostać usunięty.", "/liga/", "Wszystkie rundy"], BRAK_MISTRZOSTW = ["Nie ma takich mistrzostw", "Mogły zostać usunięte.", "/liga/", "Wszystkie rundy"];
const BRAK_SIECI = ["Brak połączenia", "Nie udało się połączyć z bazą. Sprawdź internet i odśwież stronę."];

(async function start(){
  const zegar = ustawZegar();
  ozywTla();
  setInterval(ustawZegar, 600000);
  if(ID !== null && !dobreId(ID)) return komunikat("Nie ma takiego konkursu", "Link jest niepełny albo zmieniony.", "/liga/", "Wszystkie rundy");
  try{
    const hash = savedStudentHash();
    await zegar;                                           // bez zegara serwera strona mogłaby na chwilę pokazać złą fazę
    if(!ID) return await (await import("/liga/league.js")).otworzLeague(hash);
    if(ADRES.has("admin") && savedPanelId()) return otworz();
    if(hash && await zaloguj(hash)) return;
    if(savedPanelId()) return otworz();              // admin ogląda konkurs bez konta ucznia
    tresc.innerHTML = W.logowanie(ID);
  }catch(e){ console.error(e); komunikat(...BRAK_SIECI); }
})();

async function zaloguj(hash){
  // zmiana ligi albo blokada w innej karcie przeglądarki; gdy liga dopiero się pojawiła, wystarczy przerysować
  const u = await wejdz(hash, (u, przed) => { if((przed && u.liga !== przed) || u.blokada || !przed && u.liga && czyGrupa(ID)) location.reload(); else if(!przed && u.liga && k) odswiez(true); });
  if(!u) return false;
  if(u.blokada) komunikat("Konto zablokowane", "Administrator zablokował to konto.", "/liga/", "Wróć do ligi");
  else{ ja = u; probne = czytaj(probneKey(), {}); maksBylo = czytaj(maksKey(), 0); otworz(); }
  return true;
}
/* konto otwarte może założyć każdy, więc nie pokazujemy mu zdjęć uczniów; animowane tła widzi, bo to nasze pliki */
const bezZdjec = l => ja && ja.otwarte ? l.map(x => ({ ...x, baner: "", film: "" })) : l;

/** Link do całej rundy łączonej: każdy trafia do konkursu swojej ligi. */
async function otworzRunde(){
  const l = await wczytajGrupe(ID), moja = ja && l.find(k => k.liga === ja.liga);
  if(!l.length) return komunikat("Nie ma takiej rundy", "Mogła zostać usunięta.", "/liga/", "Wszystkie rundy");
  if(moja) return location.replace(adresKonkursu(moja.id));
  tresc.innerHTML = W.runda(l, ja);
}

/* ═══ KONKURS ═══ */

function otworz(){
  if(czyGrupa(ID)) return otworzRunde().catch(e => { console.error(e); komunikat(...BRAK_SIECI); });
  if(czyMistrz(ID)) return import("/liga/mistrz/strona.js").then(m => m.otworzMistrzostwa(ID, { ja, tresc, bezZdjec, brak: () => komunikat(...BRAK_MISTRZOSTW), blad: e => { console.error(e); komunikat(...BRAK_SIECI); } }), e => { console.error(e); komunikat(...BRAK_SIECI); });
  let liga = "", odlacz = null;
  const blad = e => { console.error(e); if(!k) komunikat(...BRAK_SIECI); else dymek("Połączenie z bazą przerwane. Odśwież stronę."); };
  onSnapshot(konkursRef(ID), s => {
    k = czystyKonkurs(ID, s.data(), true);
    if(!k){ widok = ""; zamknijPokaz(); if(final) final.zamknij(); return komunikat(...BRAK_KONKURSU); }
    tytul();
    if(k.mistrz) wejdzNaMate(blad);
    if(k.grupa && !G) G = otworzGrupe(k.grupa, ID, bezZdjec, () => odswiez());
    if(stoBylo < poczatek(k)) przygotujDzwiek();
    if(k.liga !== liga){
      liga = k.liga;
      if(odlacz) odlacz();
      odlacz = onSnapshot(kartyLigiCol(liga), s => { karty = zTlami(bezZdjec(ranking(s.docs)), s.docs); kartySa = true; odswiez(); }, blad);
    }
    odswiez(true);
  }, blad);
  onSnapshot(wynikiCol(ID), s => {
    ({ sklad, inni, rating, powiadomienia, wyniki } = rozdzielWyniki(s.docs)); wynikiSa = true;
    odswiez();
    if(!k || !k.mistrz) pokazPowiadomienia(teraz());             // w karcie w tle zegar tyka rzadko, a dźwięk ma być od razu
  }, blad);
  setInterval(tik, 200);
  setInterval(() => { dosylaj(); if(ja) doslijKody(ID, ja); }, 5000);
  addEventListener("focus", () => sprawdzZewnetrzne(20000));
  setInterval(() => { if(k && faza(k) === "trwa") sprawdzZewnetrzne(CO_ILE_MS - 5000); }, CO_ILE_MS);
}

/** Walka mistrzostw: mata i werdykt dochodzą z osobnego modułu, a do czasu jego wczytania strona czeka. */
let mataW = null;
function wejdzNaMate(blad){
  mataW ||= import("/liga/mistrz/walka.js").then(m => {
    walka = m.otworzWalke(() => k, { ja, bezZdjec, blad, zmiana: () => odswiez(), brak: () => komunikat(...BRAK_MISTRZOSTW) });
  }).catch(blad);
}

const moge = () => k.mistrz ? !!walka && walka.walcze() : !!ja && (ja.liga === k.liga || !!(sklad && sklad.some(x => x.id === ja.idK)));
/** Moje zgłoszenia: z bazy i te, które jeszcze czekają w przeglądarce na dosłanie. */
function moje(){
  if(!ja) return [];
  const d = wyniki.get(ja.idK), zgl = { ...(d && d.zgl) };
  for(const [nr, s] of Object.entries(czytaj(zglKey(), {}))) if(lepszyWynik(zgl[nr], s)) zgl[nr] = s;
  return zgloszenia(k, { zgl });
}
/** Moje zgłoszenia na Szkopule, które czekają na wynik (z = klucz zadania albo wszystkie). */
const bezWyniku = z => ja ? czekajace(k, ja.idK, wyniki.get(ja.idK), moje()).filter(x => !z || x.k === z) : [];

/* Niewidoczna próba obu prezentacji (kulisy.js): w poczekalni pod koniec odliczania. Kto otworzył stronę dopiero w trakcie rundy na przeglądarce,
   która jeszcze nie miała próby, ma ją parę sekund po wejściu. */
const wejscie = performance.now();
let probaByla = false;
function probaPokazow(f, t){
  const doStartu = k.start - t, styl = document.documentElement.classList;
  if(probaByla || !kartySa || !karty.length || G && !G.kartySa() || document.hidden || !styl.contains("hala") || styl.contains("glitch") || !(f === "przed" ? doStartu < 25000 && doStartu > 4000 : performance.now() - wejscie > 3000 && koniec(k) - t > 60000)) return;
  probaByla = true;
  if(f === "trwa" && poProbie()) return;
  const osoby = uczestnicy(sklad, karty), idK = ja ? ja.idK : "";
  let ukryta = false;                                              // w karcie w tle nic się nie rysuje, więc próba się nie liczy i odbędzie się od nowa
  const dalej = ms => !(ukryta ||= document.hidden) && !document.querySelector("dialog[open]") && faza(k) === f && (f === "trwa" || k.start - teraz() > ms + 700);
  const sceny = G ? [...probaStartuLaczonej(k, G.ligi(osoby), idK), ...probaKoncaLaczonej(k, G.ligi(osoby), idK)] : [...probaStartu(k, osoby, idK), ...probaKonca(k, osoby, idK)];
  proba(sceny, dalej).then(() => { if(ukryta) probaByla = false; }).catch(e => console.warn("Próba:", e));
}

let bylaFaza = "", filmyOd = 30000 + Math.random() * 60000;
const wczesniej = 30000 + Math.random() * 30000;               // tyle przed końcem rundy łączonej wczytujemy wyniki pozostałych lig; każdy w innej chwili
function tik(){
  if(!k) return;
  if(k.mistrz && !(walka && walka.gotowa())) return;
  const t = teraz();
  if(walka) k.konczy = walka.konczy(t);
  const f = faza(k, t);
  if(f !== bylaFaza){
    const przed = bylaFaza;
    bylaFaza = f;
    if(f === "koniec"){
      zakladka = walka ? "walka" : "ranking";
      if(k.ukryjPunkty) for(const x in status) delete status[x];      // od teraz widać prawdziwe wyniki
      // zgłoszenia sprzed końca mogą się jeszcze oceniać
      if(przed === "trwa"){ setTimeout(() => sprawdzZewnetrzne(0), 3000); setTimeout(() => sprawdzZewnetrzne(0), 60000); }
    }
    odswiez(true);
  }
  if(walka){                                                     // reszta tej funkcji to pokazy, skład i powiadomienia zwykłej rundy
    walka.tik(t);
    if(f === "przed" || f === "prezentacja") W.odliczaj($("#odliczanie"), poczatek(k) - t);
    if(f === "koniec" && !walka.czeka()) oddajNaKonto();
    return zegary(f, t);
  }
  // pierwszy uczestnik na stronie zamraża skład; gdyby się nie udało, próbujemy znowu co 2 s
  const zamrazam = f === "sklad" || k.grupa && wynikiSa && !sklad && (f === "prezentacja" && G.kartySa() || f === "trwa");      // w rundzie łączonej prez jest znane od razu, więc faza „sklad” nie występuje
  if(zamrazam && kartySa && moge() && karty.some(x => x.id === ja.idK) && t - mrozenie > 2000){
    mrozenie = t;
    zamrozSklad(k, karty, G ? G.inni() : []).catch(e => console.error("Skład:", e));
  }
  if(G && (f === "przed" || f === "prezentacja")) G.wczytajKarty();
  if(G && (f === "koniec" || f === "trwa" && koniec(k) - t < wczesniej)) G.wczytajWyniki();
  // runda łączona bez nikogo z tej ligi (np. ogląda sam admin): po chwili pokazujemy wszystkich na żywo
  if(f === "prezentacja" && kartySa && (sklad || G && wynikiSa && t - k.start > 4000) && (!G || G.kartySa())){
    if(!pokaz) pokaz = G ? prezentacjaLaczona(k, G.ligi(uczestnicy(sklad, karty), inni), ja ? ja.idK : "") : prezentacja(k, uczestnicy(sklad, karty), ja ? ja.idK : "");
    pokaz.tik(t);
  }else if(pokaz) zamknijPokaz();
  if(f === "przed"){
    W.odliczaj($("#odliczanie"), k.start - t);
    if(k.start - t < 30000){ wczytajMuzyke().catch(() => {}); wczytajTlo(); }
  }
  if(f === "przed" || f === "trwa") probaPokazow(f, t);
  if(f === "przed" && kartySa && k.start - t < filmyOd){      // filmiki pierwszych osób; każdy zaczyna pobieranie w innej chwili
    filmyOd = 0;
    przygotujFilmy(karty.slice(0, 4)); przygotujTla(karty.slice(0, 4));
  }
  if(f === "trwa" && koniec(k) - t < 30000){ wczytajMuzyke().catch(() => {}); wczytajTlo(); }
  if(f === "trwa"){ bylemWTrakcie = true; pokazSto(t); gratuluj(); pokazPowiadomienia(t); }
  else{ zamknijPierwsze100(); zamknijMaks(); zamknijPowiadomienie(); if(f !== "koniec") stoCzekam = true; }
  if(f === "koniec" && k.ukryjPunkty && ja && zadania && wynikiSa) oznaczPoKonkursie();
  if(f === "koniec" && t >= koniec(k) + 1000) oddajNaKonto();
  if(f !== "koniec"){                                            // także wtedy, gdy admin przedłużył skończony konkurs
    finalBylo = finalPusty = finalZamkniety = false;
    if(final) final.zamknij();
  }else if(final) final.tik();
  // w karcie w tle (ktoś siedzi na Szkopule) nic nie odtwarzamy: zakończenie rusza dopiero, gdy ktoś na nie patrzy
  else if(!finalBylo && !finalPusty && !document.hidden && zadania && wynikiSa && kartySa && (!G || G.wynikiSa() || t - (naInnych ||= t) > 8000)){
    const p = opisFinalu();
    if(k.prez && sklad && t < koniec(k) + p.odPodium && !(finalZamkniety && !p.kroki)) zacznijFinal(koniec(k), "razem");
    // wspólny pokaz minął, zanim ktoś wrócił do karty; bez zgłoszeń też, ale tylko raz (potem czekamy już tylko na spóźnione wyniki)
    else if(bylemWTrakcie && p.ludzie && (p.kroki || !finalZamkniety)) zacznijFinal(t, "calosc");
    else if(p.podium) zacznijFinal(t, "podium");          // ktoś zagląda później: od razu podium, całość pod guzikiem
    else finalPusty = true;
  }
  zegary(f, t);
}
function zegary(f, t){
  for(const el of tresc.querySelectorAll("[data-zegar]")) napis(el, zegarek(walka && f === "koniec" ? koniec(k) - poczatek(k) : (f === "prezentacja" ? poczatek(k) : koniec(k)) - t));
  const p = tresc.querySelector("[data-postep]");
  if(p){ const x = `scaleX(${Math.max(0, Math.min(1, (t - poczatek(k)) / (k.mistrz ? koniec(k) - poczatek(k) : k.minuty * 60000))).toFixed(4)})`; if(p.style.transform !== x) p.style.transform = x; }
}
/* ─ „Pierwsze 100 pkt”: raz na rundę wyskakuje u wszystkich ─
   Kto ma stronę otwartą, widzi go od razu, a gdy siedzi w innej karcie, po powrocie, byle nie za późno.
   Kto dopiero wchodzi, widzi go tylko wtedy, gdy zgłoszenie jest sprzed chwili. Po odświeżeniu już się nie pokazuje.
   Pamiętamy chwilę wysłania: gdy admin przesunie rundę, tamto zgłoszenie jest już sprzed jej początku i komunikat znowu się należy.
   Przy ukrytych punktach albo rankingu nie ma go wcale, bo zdradziłby wynik. */
const STO_POWROT_MS = 600000, STO_WEJSCIE_MS = 60000;
function pokazSto(t){
  if(stoBylo >= poczatek(k) || !wynikiSa || !zadania || rankingUkryty(k, t)) return;
  const p = pierwsze100(k, wszystkie, wyniki, t), icpc = k.punktacja === "icpc";
  if(!p){ stoCzekam = true; stoOd = 0; stoObrazy ||= wczytajObrazy(icpc); return; }
  stoOd ||= stoCzekam ? t : p.t;
  if(document.hidden) return;
  stoBylo = p.t;
  if(czytaj(stoKey(), 0) >= poczatek(k) || t - stoOd > (stoCzekam ? STO_POWROT_MS : STO_WEJSCIE_MS)) return odlozDzwiek();
  zapisz(stoKey(), p.t);
  pokazPierwsze100({ nick: p.nick, lit: wszystkie.find(z => z.k === p.k).lit, po: zegarek(p.t - poczatek(k)).replace(/^0/, ""), icpc }, odlozDzwiek);
}
/* ─ powiadomienia od admina ─
   Każde wisi, aż ktoś je zamknie, a kilka naraz czeka w kolejce. Kto wchodzi na stronę później, dostaje tylko te sprzed chwili; starsze ma na liście pod zegarem. */
const POW_WEJSCIE_MS = 600000;
let powOd = 0;               // starsze niż ta chwila już nie wyskakują
const tytul = () => { const t = (zadzwonione.size ? "(!) Powiadomienie · " : "") + k.nazwa + " — T-Olimpians"; if(document.title !== t) document.title = t; };
function pokazPowiadomienia(t){
  if(!k || !wynikiSa || faza(k, t) !== "trwa") return;
  powOd ||= t - POW_WEJSCIE_MS;
  przeczytane ||= new Set(czytaj(powKey(), []));
  const wisi = trwaPowiadomienie();
  if(wisi && !powiadomienia.some(p => p.id === wisi)) zamknijPowiadomienie();      // admin je wycofał
  const nowe = powiadomienia.filter(p => p.t >= Math.max(k.start, powOd) && !przeczytane.has(p.id));
  if(document.hidden){
    const ciche = nowe.filter(p => p.id !== wisi && !zadzwonione.has(p.id));
    if(ciche.length){ ciche.forEach(p => zadzwonione.add(p.id)); dzwonek(); tytul(); }
    return;
  }
  if(zadzwonione.size){ zadzwonione.clear(); tytul(); }
  if(!nowe.length || trwaPowiadomienie() || trwaMaks() || trwaPierwsze100()) return;
  const p = nowe[0];
  pokazPowiadomienie({ id: p.id, tekst: p.tekst, godz: godzina(p.t), runda: k.nazwa }, sam => { if(sam){ przeczytane.add(p.id); zapisz(powKey(), [...przeczytane]); } });
}
/* ─ zadania dodatkowe ─ */
const odslonione = () => faza(k) === "koniec" || maksBylo >= poczatek(k);        // gdy admin przesunie rundę, tamten komplet jest już sprzed jej początku
/* dodatkowe są zawsze na końcu, więc po ich odsłonięciu numer otwartego zadania się nie zmienia */
function dobierzZadania(){
  zadania = wszystkie && wszystkie.filter(z => !z.dod || odslonione());
  if(zadania) wybrane = Math.max(0, Math.min(wybrane, zadania.length - 1));
}
/** Komplet punktów w rundzie z zadaniami dodatkowymi: gratulacje, a po ich zamknięciu te zadania. Kto odświeży stronę bez zamykania, zobaczy je jeszcze raz. */
function gratuluj(){
  if(!komplet || !moge() || odslonione() || trwaMaks() || trwaPierwsze100() || document.hidden || !wszystkie.some(z => z.dod)) return;
  const chwila = komplet, dod = wszystkie.filter(z => z.dod);
  pokazMaks({ litery: wszystkie.filter(z => !z.dod).map(z => z.lit), dodatkowe: dod.map(z => z.lit), po: zegarek(chwila - poczatek(k)).replace(/^0/, ""), icpc: k.punktacja === "icpc" }, () => {
    zapisz(maksKey(), maksBylo = chwila);
    dobierzZadania();
    zakladka = "zadania"; wybrane = zadania.indexOf(dod[0]);
    odswiez(true);
    const b = tresc.querySelector(`[data-zad="${wybrane}"]`);
    if(b) b.focus();
  });
}
function zamknijPokaz(){ if(pokaz) pokaz.zamknij(); pokaz = null; }

const daneFinalu = () => { const l = kolumnyTablicy(k, wszystkie, wyniki); return { k, zadania: l, ludzie: tablicaKonkursu(k, l, sklad, karty, wyniki), wyniki }; };
const calyFinal = () => G ? G.dane(daneFinalu()) : daneFinalu();                        // w rundzie łączonej: dane wszystkich lig
/** Ile czego jest w zakończeniu: { odPodium (kiedy zaczyna się podium), kroki, podium, ludzie }. */
function opisFinalu(){
  if(G) return opisKonca(calyFinal());
  const d = daneFinalu(), p = przebieg(d);
  return { odPodium: p.odPodium, kroki: p.kroki.length, podium: p.podium.length, ludzie: d.ludzie.length };
}
function zacznijFinal(od, tryb){ final = (G ? zakonczenieLaczonej : zakonczenie)(calyFinal(), ja ? ja.idK : "", od, tryb, bylo => { final = null; finalZamkniety = true; finalBylo = bylo; }); }

/* zadania pobieramy dopiero po starcie (i od nowa, gdy admin coś w nich poprawi) */
async function pobierzZadania(){
  if(wersjaZadan === k.wersja) return;
  const w = wersjaZadan = k.wersja;
  try{
    const z = await wczytajZadania(ID);
    if(w !== wersjaZadan) return;
    const bylo = zadania && zadania[wybrane], gdzie = bylo ? z.findIndex(x => x.k === bylo.k) : 0;
    wszystkie = z; bladZadan = ""; wybrane = Math.max(0, gdzie);
    dobierzZadania();
    sprawdzZewnetrzne(0);
  }catch(e){
    console.error("Zadania:", e);
    if(w !== wersjaZadan) return;
    bladZadan = "Nie udało się wczytać zadań. Próbuję ponownie…";
    setTimeout(() => { if(w === wersjaZadan){ wersjaZadan = null; odswiez(true); } }, 3000);
  }
  odswiez(true);
}

/* po konkursie w zakładce „Uczestnicy” zostają tylko ci, którzy coś wysłali (tak jak w wynikach) */
const ludzieWidoku = f => f === "koniec" && wynikiSa ? uczestnicy(sklad, karty).filter(u => wystartowal(k, wyniki, u.id)) : uczestnicy(sklad, karty);
/* wszystko, czego potrzebują widoki */
const stan = (f, kolumny = wszystkie && kolumnyTablicy(k, wszystkie, wyniki)) => ({
  k, f, ja, czesci: G ? G.czesci : [], ligi: G && f === "przed" && kartySa ? G.ligi(karty) : null, powiadomienia, zadania, kolumny, bladZadan, wybrane, zakladka, kartySa, sprawdzane, moge: moge(), ludzie: ludzieWidoku(f), moje: zadania && ja ? moje() : [],
  tabela: kolumny && !k.mistrz ? tablicaKonkursu(k, kolumny, sklad, karty, wyniki) : null, bezPunktow: ukryte(), bezRankingu: !!ja && rankingUkryty(k), probne: wynikProbny, testy: zakladka === "zadania" ? testyZadania(zadania && zadania[wybrane]) : null, rating, status, sesjaSzk: !!ja && !!sesjaSzkopul(ja.hash), oddanie: klucz => ja ? stanOddania(ID, ja.idK, klucz) : "", kod: klucz => czytaj(kodKey(klucz), "")
});
const zakladki = f => walka ? walka.zakladki(f) : f === "koniec" ? ["ranking", "zadania", "uczestnicy"] : moge() ? ["zadania", "ranking", "uczestnicy"] : ["ranking", "uczestnicy"];

const ruchome = s => walka ? { ...W.ruchome(s), mwStan: walka.stan() } : W.ruchome(s);
/** Rysuje to, co się zmieniło. calosc = od nowa, inaczej tylko ruchome części (żeby nie kasować wpisywanego loginu ani kodu). */
function odswiez(calosc){
  if(!k || k.mistrz && !(walka && walka.gotowa())) return;
  if(walka) k.konczy = walka.konczy(teraz());
  const f = faza(k);
  finalPusty = false;
  if(f === "trwa" || f === "koniec") pobierzZadania();
  dobierzZadania();
  komplet = ja && wszystkie ? kiedyKomplet(k, wszystkie, moje()) : 0;
  if(!zakladki(f).includes(zakladka)) zakladka = walka ? "walka" : "ranking";
  if(final && zadania) final.dane(calyFinal());
  const s = stan(f), w = [f, zakladka, s.moge, ...s.czesci.map(x => [x.id, x.start, x.minuty, x.ile])].join();
  if(calosc || w !== widok){
    widok = w;
    const kod = $("#kod"), kursor = kod && document.activeElement === kod ? [kod.selectionStart, kod.selectionEnd, kod.dataset.k, kod.scrollTop] : null;
    const gdzie = kod && $(".prawa") ? [kod.dataset.k, $(".prawa").scrollTop] : null;
    narysowane = ruchome(s);
    tresc.innerHTML = walka ? walka.html(s, zakladki(f), narysowane) : W.konkurs(s, zakladki(f), narysowane);
    const gdzieMata = tresc.querySelector("[data-mata]");
    if(gdzieMata) gdzieMata.replaceWith(walka.mata);             // ten sam element przez całą walkę, żeby banery nie ruszały od nowa
    const t = tresc.querySelector("[data-szkopul]");
    if(t) t.replaceWith(trescSzkopula(t.dataset.szkopul));
    const n = $("#kod");
    if(n && gdzie && n.dataset.k === gdzie[0]) $(".prawa").scrollTop = gdzie[1];
    if(n && kursor && n.dataset.k === kursor[2]){ n.focus(); n.setSelectionRange(kursor[0], kursor[1]); n.scrollTop = kursor[3]; }
    zajmijTestami();
    return tik();
  }
  const r = ruchome(s);
  for(const [id, html] of Object.entries(r)){
    const el = document.getElementById(id);
    if(el && narysowane[id] !== html) el.innerHTML = html;
  }
  narysowane = r;
  zajmijTestami();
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
  if(!lepszyWynik(l[nr], s) || !(s.t >= poczatek(k) && s.t < koniec(k))) return false;
  l[nr] = { k: z.k, t: s.t, w: s.w, p: s.p, ...(s.pr === undefined ? {} : { pr: s.pr }) };
  zapisz(zglKey(), l);
  oddajOd = 0;
  dosylaj();
  return true;
}
const mojNick = () => { const karta = karty.find(x => x.id === ja.idK); return karta ? karta.nick : ja.imie.split(/\s+/)[0]; };
/* wszystko, czego jeszcze nie ma w bazie albo co jest tam z gorszym wynikiem, i numery zgłoszeń, które czekają na wynik */
let dosylanie = false;
async function dosylaj(){
  if(!ja || !k || !wynikiSa || dosylanie || !moge()) return;      // bez stanu bazy stary zapis z tej przeglądarki nadpisałby lepszy wynik
  const d = wyniki.get(ja.idK), brak = Object.fromEntries(Object.entries(czytaj(zglKey(), {})).filter(([nr, s]) => lepszyWynik(d && d.zgl && d.zgl[nr], s)));
  const czeka = Object.fromEntries(Object.entries(wyslaneWspolnie(ID, ja.idK)).filter(([nr]) => !(d && (d.czeka && d.czeka[nr] || d.zgl && d.zgl[nr]))));
  const co = { ...(Object.keys(brak).length && { zgl: brak }), ...(Object.keys(czeka).length && { czeka }) };
  if(!Object.keys(co).length) return;
  dosylanie = true;
  try{
    await setDoc(wynikRef(ID, ja.idK), { nick: mojNick(), ...co }, { merge: true });
  }catch(e){ console.error("Wynik:", e); dymek("Nie udało się zapisać wyniku. Próbuję ponownie."); }
  finally{ dosylanie = false; }
}

/* ─ ukryte punkty: do końca konkursu widać tylko wynik testów przykładowych ─ */

const ukryte = () => punktyUkryte(k);
const wynikProbny = s => s.w === "CE" ? { w: "CE" } : s.pr !== undefined ? { w: s.pr } : probne[s.nr] || null;
/** Dociąga ze Szkopuła wynik testów przykładowych. ocenione = zgłoszenie ma już wynik końcowy, więc na wstępny nie ma co czekać. */
async function pobierzProbne(z, nr, ocenione){
  if(probne[nr] && probne[nr].testy) return probne[nr];
  try{
    const w = await probneWspolnego(ID, ja.hash, z.id, +nr.slice(1)) || (ocenione ? { w: "", testy: [] } : null);
    if(w){ probne[nr] = w; zapisz(probneKey(), probne); }
    return w;
  }catch(e){ console.warn(e); return null; }
}
const statusProbny = (z, w) => ustawStatus(z, !w || !w.w ? "" : w.w === "OK" ? "ok" : "zle", W.opisProbny(w) + (w && w.w === "CE" ? ". Nie liczy się jako próba." : ""));

/* ─ testy przykładowe jednego zgłoszenia: wyniki wszystkich, a przy złym także wejście, oczekiwane wyjście i to, co wypisał program (testy.js) ─ */

/** Co pokazać pod statusem zadania ze Szkopuła: { nr, t, najnowsze, p, test, plik, tresc, bieg, wiersz } albo null. Pokazujemy najnowsze zgłoszenie, chyba że uczestnik wybrał inne. */
function testyZadania(z){
  if(!ja || !z || z.z !== "szkopul") return null;
  const l = [...moje().filter(s => s.k === z.k && s.nr.startsWith("s")), ...bezWyniku(z.k)].sort((a, b) => b.t - a.t), o = ogladane[z.k], s = l.find(x => o && x.nr === o.nr) || l[0];
  if(!s || s.w === "CE") return null;
  const p = probne[s.nr], w = { nr: s.nr, t: s.t, najnowsze: s === l[0], ocenione: !!s.w, p: p && p.testy ? p : null, id: z.id };
  if(!w.p) return w;
  const zle = p.testy.filter(t => t.w !== "OK"), wybrany = o && o.nr === s.nr;
  w.test = wybrany && o.test === "" ? null : wybrany && zle.find(t => t.nazwa === o.test) || zle[0] || null;
  if(!w.test) return w;
  w.plik = przyklady(z.id, () => odswiez());
  w.tresc = w.plik && trescTestu(w.plik, w.test.nazwa);
  w.maly = !!w.tresc && typeof w.tresc.we === "string";
  w.kod = w.maly ? kodZgloszenia(ID, ja.idK, s.nr) : "";
  w.bieg = uruchomione.get(s.nr + "/" + w.test.nazwa) || null;
  w.wiersz = w.bieg && w.bieg.stan === "jest" && !w.bieg.ce && typeof w.tresc.wy === "string" ? roznica(w.bieg.wy, w.tresc.wy, w.bieg.uciete) : -1;
  return w;
}
let doTestow = false;         // po wysłaniu: gdy tylko są wyniki testów, panel ma do nich zjechać
const pytane = new Map();    // nr zgłoszenia → ile razy pytaliśmy o jego testy przykładowe
/** Dociąga to, czego brakuje w testyZadania(): wyniki testów starszego zgłoszenia i wyjście programu na otwartym teście. */
function zajmijTestami(){
  const z = zakladka === "zadania" && zadania && zadania[wybrane], w = testyZadania(z);
  if(!w) return;
  if(!w.p){                                                       // o zgłoszenie bez wyniku pyta już sprawdz()
    const ile = pytane.get(w.nr) || 0;
    if(!w.ocenione || ile > 2) return;
    pytane.set(w.nr, ile + 1);
    pobierzProbne(z, w.nr, true).then(p => p ? odswiez() : setTimeout(odswiez, 8000));
    return;
  }
  const panel = $(".prawa"), st = $("#moje .status");
  if(doTestow && w.najnowsze && panel && st){
    doTestow = false;
    if(document.activeElement !== $("#kod") && panel.scrollHeight > panel.clientHeight + 4) panel.scrollTo({ top: panel.scrollTop + st.getBoundingClientRect().top - panel.getBoundingClientRect().top - 8, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  if(w.kod && !w.bieg) odpalTest(w);
}
async function odpalTest({ nr, test, tresc, kod }){
  const n = nr + "/" + test.nazwa;
  uruchomione.set(n, { stan: "trwa" });
  odswiez();
  try{ uruchomione.set(n, { stan: "jest", ...await uruchomNa(kod, tresc.we) }); }
  catch(e){ console.warn("Test przykładowy:", e); uruchomione.set(n, { stan: "blad" }); }
  odswiez();
}

/* zadanie zaliczone u nas: ta sama lista co w zadaniach tematycznych i zapis na koncie (konto/konto.js) */
function oznaczZaliczone(id){
  const s = czytaj("tolimpians:solved", []);
  if(Array.isArray(s) && !s.includes(id)) zapisz("tolimpians:solved", [...s, id]);
  dispatchEvent(new CustomEvent("tol:zrobione", { detail: { id } }));
}
/* przy ukrytych punktach ptaszek na innej stronie zdradziłby wynik, więc stawiamy go dopiero po konkursie */
let oznaczone = false;
function oznaczPoKonkursie(){
  if(oznaczone) return;
  oznaczone = true;
  const s = czytaj("tolimpians:solved", []);
  for(const id of new Set(moje().filter(x => x.w === "OK" && x.k.startsWith("tol:")).map(x => x.k.slice(4)))) if(!s.includes(id)) oznaczZaliczone(id);
}
const ILE = s => k.punktacja === "oi" ? s.p + " pkt" : WERDYKTY[s.w];

/* ─ T-Olimpians: sędzia w przeglądarce ─ */

const losowe = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, "0")).join("");
async function wyslijTol(z, kod){
  const t = teraz(), bezPunktow = ukryte(), nr = "t" + losowe();
  let pr;                                                        // wynik testów przykładowych
  /* w walce przeciwnik i widzowie muszą wiedzieć, że coś się jeszcze ocenia, bo inaczej wynik zapadłby bez tego zgłoszenia */
  const zapowiedz = co => { if(walka) setDoc(wynikRef(ID, ja.idK), { nick: mojNick(), czeka: { [nr]: co } }, { merge: true }).catch(e => console.warn("Zapowiedź zgłoszenia:", e)); };
  zapowiedz({ k: z.k, t });
  sprawdzane = z.k;
  ustawStatus(z, "trwa", "Kompilowanie…");
  try{
    const r = await ocen(z, kod, {
      wszystkie: k.punktacja === "oi", postep: (i, n) => { if(!bezPunktow) ustawStatus(z, "trwa", `Test ${i} z ${n}`); },
      przyklady: bezPunktow ? w => { pr = w; ustawStatus(z, "trwa", W.opisProbny({ w }) + ". Zapisuję zgłoszenie…"); } : null
    });
    sprawdzane = "";
    if(dodajZgloszenie(nr, z, { t, w: r.w, p: r.p, pr })) zachowajKod(ID, ja, nr, z.id, kod);
    if(r.w !== "CE" && ukryte()) statusProbny(z, { w: pr });
    else if(r.w === "OK"){
      ustawStatus(z, "ok", `Zaliczone, ${r.razem} ${plural(r.razem, "test", "testy", "testów")}${r.ms ? ", najwolniejszy " + r.ms + " ms" : ""}`);
      oznaczZaliczone(z.id);
    }else if(r.w === "CE") ustawStatus(z, "zle", "Błąd kompilacji. Nie liczy się jako próba.", r.log.slice(0, 4000));
    else ustawStatus(z, r.p ? "cz" : "zle", `${ILE(r)}. Test ${r.test} z ${r.razem}: ${WERDYKTY[r.w].toLowerCase()}`);
  }catch(e){
    console.error("Sędzia:", e);
    sprawdzane = "";
    zapowiedz(deleteField());
    ustawStatus(z, "zle", "Sprawdzarka nie odpowiada. To zgłoszenie się nie liczy, wyślij jeszcze raz.");
  }
}

/* ─ Szkopuł i Codeforces ─ */

async function wyslijSzkopul(z, kod){
  const t = teraz();
  sprawdzane = z.k;
  ustawStatus(z, "trwa", "Wysyłam na Szkopuł…");
  try{
    const { id } = await wyslijWspolnie(ID, ja.hash, z.id, kod);
    sprawdzane = "";
    wyslane[z.k] = id;
    delete ogladane[z.k]; doTestow = true;
    zapamietaj(ID, ja.idK, "s" + id, { k: z.k, t, kod });
    dosylaj();
    sprawdz(z, { glosno: true });
  }catch(e){
    console.error("Szkopuł:", e);
    sprawdzane = "";
    ustawStatus(z, "zle", e.message);
  }
}
/** Ocenione zgłoszenia do zadania ze Szkopuła, o których jeszcze nie wiemy: { zgl, czekamy }. */
async function mojeZeSzkopula(z){
  const l = bezWyniku(z.k), zgl = l.length ? await zeWspolnego(ID, ja.hash, z.id, l) : [];
  return { zgl, czekamy: zgl.length < l.length };
}
const ponow = new Set();     // zadania, przy których ktoś wysłał poprawkę w trakcie pytania o poprzednie zgłoszenie
/** Pyta o wyniki, aż nic nie czeka na ocenę (najwyżej ok. 6 minut). */
async function sprawdz(z, { glosno = false } = {}){
  if(!moge()) return;
  if(czeka.has(z.k)){ if(glosno) ponow.add(z.k); return; }
  czeka.add(z.k);
  const ktos = z.z === "cf" ? "Codeforces" : "Szkopuł";
  if(glosno) ustawStatus(z, "trwa", z.z === "szkopul" && bezWyniku(z.k).length ? "Wysłane. Szkopuł ocenia…" : "Sprawdzam…");
  try{
    let nowe = null, trwa = false, bledy = 0;
    for(let i = 0; i < 50; i++){
      let odp;
      try{ odp = await (z.z === "cf" ? zCodeforces(ja.cf, z.id) : mojeZeSzkopula(z)); bledy = 0; }
      catch(e){                                            // chwilowy błąd sieci nie może zgubić zgłoszenia
        if(++bledy > 3) throw e;
        await spij(3000);
        continue;
      }
      const { zgl, czekamy } = odp;
      trwa = czekamy;
      for(const s of zgl.sort((a, b) => a.t - b.t)) if(dodajZgloszenie(s.nr, z, s)) nowe = s;
      if(!czekamy) break;
      const w = z.z === "szkopul" && wyslane[z.k] ? await pobierzProbne(z, "s" + wyslane[z.k]) : null;      // testy przykładowe są gotowe wcześniej niż cała reszta
      if(ukryte()){
        if(w) statusProbny(z, w); else ustawStatus(z, "trwa", z.z === "szkopul" ? "Szkopuł sprawdza testy przykładowe…" : ktos + " ocenia…");
      }else ustawStatus(z, "trwa", w && w.testy.length ? W.opisProbny(w) + ". Szkopuł ocenia dalej…" : ktos + " ocenia…");
      await spij(i < 6 ? 2500 : 8000);
    }
    const l = ukryte() ? moje().filter(s => s.k === z.k) : [];
    if(l.length){
      if(z.z === "szkopul") for(const s of l.slice(-10)) if(s.w !== "CE") await pobierzProbne(z, s.nr, true);
      if(nowe || glosno || status[z.k]) statusProbny(z, wynikProbny(l[l.length - 1]));
      else odswiez();
    }
    else if(trwa) ustawStatus(z, "", ktos + " długo ocenia. Odśwież stronę za kilka minut, a wynik się dopisze.");
    else if(nowe) ustawStatus(z, nowe.w === "OK" ? "ok" : nowe.p ? "cz" : "zle", nowe.w === "CE" ? "Błąd kompilacji. Nie liczy się jako próba." : `${ktos}: ${ILE(nowe)}`);
    else if(status[z.k] && status[z.k].ton === "trwa") ustawStatus(z, "", moje().some(s => s.k === z.k) ? "Nie ma nowych zgłoszeń." : `Nie ma jeszcze zgłoszeń z czasu konkursu. Wyślij rozwiązanie i sprawdź ponownie.`);
  }catch(e){
    console.error("Wyniki:", e);
    if(glosno || (status[z.k] && status[z.k].ton === "trwa")) ustawStatus(z, "zle", e.message);
  }finally{
    czeka.delete(z.k);
    // poprawka wysłana, gdy ostatnia odpowiedź była już w drodze: to pytanie jej nie objęło
    if(ponow.delete(z.k) && z.z === "szkopul" && bezWyniku(z.k).length) sprawdz(z, { glosno: true });
  }
}
/* Kto wysyła prosto na Codeforces, może nie wrócić do tej karty aż do końca rundy, a Szkopuł czasem ocenia długo, więc pytamy też same z siebie. */
const CO_ILE_MS = 120000;
let ostatnio = 0, odlozone = 0;
/** Pyta o wszystkie zadania z Codeforces bez kompletu punktów i ze Szkopuła bez wyniku, najwyżej raz na odstep ms; za wczesna prośba czeka na swoją kolej, a nie przepada.
    Po konkursie też, aż admin naliczy rating: kto zamknął kartę przed wynikiem, uzupełni go przy następnym wejściu. */
function sprawdzZewnetrzne(odstep){
  if(!k || !zadania || !moge() || !["trwa", "koniec"].includes(faza(k))) return;
  const pozno = teraz() > koniec(k) + 600000;
  if(pozno && (k.rating || ostatnio > 0 && Date.now() - ostatnio < 600000)) return;
  const zostalo = ostatnio + odstep - Date.now();
  if(zostalo > 0){
    odlozone ||= setTimeout(() => { odlozone = 0; sprawdzZewnetrzne(0); }, zostalo);
    return;
  }
  ostatnio = Date.now();
  const gotowe = new Set(ukryte() || k.liczy === "ostatnie" ? [] : moje().filter(s => s.p === 100).map(s => s.k));      // przy ukrytych punktach pominięcie zdradziłoby wynik
  zadania.filter(z => z.z === "cf" ? ja.cf && !gotowe.has(z.k) : z.z === "szkopul" && bezWyniku(z.k).length)
    .forEach((z, i) => setTimeout(() => sprawdz(z), i * 2100));                // Codeforces przyjmuje jedno pytanie na 2 s
}

/** Po rundzie: najlepsze rozwiązania ze wspólnego konta idą na konto uczestnika (oddaj.js). Woła się z zegara, więc spóźnione wyniki i logowanie nic nie zmieniają. */
async function oddajNaKonto(){
  if(!ja || !wynikiSa || Date.now() < oddajOd) return;
  oddajOd = Date.now() + 5000;
  if(await oddaj(k, ja, moje(), bezWyniku()).catch(e => console.error("Oddanie:", e))) odswiez(true);
}

/* ═══ ZDARZENIA ═══ */

const otwarte = () => zadania && zadania[wybrane];
tresc.addEventListener("click", async e => {
  const b = e.target.closest("button");
  if(!b) return;
  if(b.dataset.zak){ zakladka = b.dataset.zak; odswiez(true); }
  else if(b.dataset.zad){ wybrane = +b.dataset.zad; odswiez(true); }
  else if("zakonczenie" in b.dataset){ if(!final) zacznijFinal(teraz(), "calosc"); }
  else if("kopiuj" in b.dataset){
    const t = b.dataset.kopiuj && testyZadania(otwarte());        // przy testach widać czasem tylko kawałek, a kopiujemy całość
    try{ await navigator.clipboard.writeText(t ? b.dataset.kopiuj === "moje" ? t.bieg.wy : t.tresc[b.dataset.kopiuj] : b.closest("div").querySelector("pre").textContent); b.textContent = "Skopiowano"; }
    catch(err){ b.textContent = "Nie udało się"; }
    setTimeout(() => { b.textContent = "Kopiuj"; }, 1500);
  }
  else if(b.dataset.zgl || b.dataset.test){
    const z = otwarte(), t = testyZadania(z);
    ogladane[z.k] = b.dataset.zgl ? { nr: b.dataset.zgl } : { nr: t.nr, test: b.getAttribute("aria-expanded") === "true" ? "" : b.dataset.test };
    odswiez();
    const n = tresc.querySelector(b.dataset.zgl ? `[data-zgl="${b.dataset.zgl}"]` : `[data-test="${CSS.escape(b.dataset.test)}"]`);
    if(n) n.focus({ preventScroll: true });
  }
  else if("odpal" in b.dataset) odpalTest(testyZadania(otwarte()));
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
    const h = parseHash(f.h.value), pamietaj = f.pamietaj.checked, zle = t => { tresc.innerHTML = W.logowanie(ID, t); };
    if(!h) return zle("To nie wygląda na hasz. Ma 16 znaków: cyfry i litery a–f.");
    b.disabled = true;
    try{
      if(await zaloguj(h)) saveStudentHash(h, pamietaj);
      else zle("Nie ma konta z takim haszem.");
    }catch(err){ console.error(err); zle("Nie udało się połączyć z bazą. Sprawdź internet."); }
  }else if(f.id === "szk"){
    const z = otwarte(), l = f.login.value.trim(), h = f.haslo.value;
    f.haslo.value = ""; b.disabled = true;
    ustawStatus(z, "trwa", "Loguję do Szkopuła…");
    try{ await zalogujSzkopul(ja.hash, l, h); delete status[z.k]; oddajOd = 0; odswiez(true); }
    catch(err){ console.error("Szkopuł:", err); b.disabled = false; ustawStatus(z, "zle", err.message); }
  }else if(f.id === "cf"){
    const z = otwarte(), l = f.login.value.trim();
    if(!/^[\w.-]{2,24}$/.test(l)) return ustawStatus(z, "zle", "Wpisz sam login, bez adresu strony.");
    b.disabled = true;
    try{ if(l !== ja.cf) await setDoc(doc(db, ligaCollection(ja.hash), "cf"), { login: l }); ja.cf = l; odswiez(true); sprawdz(z, { glosno: true }); }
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
