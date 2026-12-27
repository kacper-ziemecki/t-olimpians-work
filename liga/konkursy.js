/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — konkursy ligi: dane, wspólny zegar, fazy konkursu i punktacja

   Używają tego: liga/strona.js (strona konkursu), liga/admin.js (panel), progress-app/liga.js (lista w „Liga i zawody”).

   UCZESTNICY konkursu to wszyscy z danej ligi, bez zapisów: ich karty (banery) leżą w training_items_liga_<liga>
   (kartaLigiRef w baner.js). W chwili startu pierwszy uczestnik, który jest na stronie, zamraża skład.

   DANE — Firestore (reguły wpuszczają tylko do kolekcji training_items_*):
     training_items_konkursy/<id>             { nazwa, liga, start (ms), minuty, opis, punktacja: "oi"|"icpc", liczy: "najlepsze"|"ostatnie", ile, dodatkowe, utworzono, wersja, prez, rating, ukryjPunkty, ukryjRanking, grupa, runda, trwa }
                                              ile, dodatkowe = liczba zadań zwykłych i dodatkowych,
                                              liczy = które zgłoszenie do zadania daje wynik (brak pola = najlepsze),
                                              ukryjPunkty = do końca konkursu uczestnik widzi tylko wynik testów przykładowych, a nie punkty,
                                              ukryjRanking = ranking pokazuje się dopiero po konkursie (ukryte punkty zawsze go ukrywają);
                                              wersja rośnie z każdym zapisem w panelu;
                                              prez = długość prezentacji w ms, pojawia się razem ze składem;
                                              rating = kiedy admin naliczył rating (0 albo brak = jeszcze nie)
                                              grupa = id rundy łączonej („r--…”), do której należy ten konkurs (brak pola = zwykła runda jednej ligi)
                                              runda = wspólna nazwa rundy łączonej; nazwa jest wtedy nazwą konkursu tej jednej ligi (brak pola = obie są takie same)
                                              trwa = ile minut ma cała runda tej ligi, razem z prezentacją na początku; minuty to wtedy sam czas na zadania, czyli trwa minus prezentacja
                                              (brak pola = zwykły konkurs albo starsza runda łączona, w której prezentacja była doliczana przed podanym czasem)
                                              mistrz, walka, gra = walka mistrzostw (niżej): id mistrzostw („m--…”), id walki w drabince i jej długość w minutach
     training_items_konkurs_<id>_zadania/lista   { lista: [zadanie…], dodatkowe: [zadanie…] } — osobno, bo strona pobiera je dopiero po starcie
                                              dodatkowe = odsłaniają się temu, kto zdobył komplet punktów za wszystkie z listy (także gdy punkty są ukryte), a po rundzie każdemu;
                                              punkty za nie liczą się jak za każde inne
     training_items_konkurs_<id>/_sklad       { t, prez, karty: [karta bez zdjęcia…], inni: [karta…] }      inni = pozostałe ligi rundy łączonej, tylko do prezentacji
     training_items_konkurs_<id>/<id karty>   { nick, zgl: { <nr zgłoszenia>: { k, t, w, p, pr } }, czeka: { <nr>: { k, t } } }
                                              k = klucz zadania, w = werdykt (OK, WA…), p = punkty 0–100,
                                              pr = werdykt samych testów przykładowych (tylko zadania T-Olimpians przy ukrytych punktach)
                                              czeka = numery wysłane na Szkopuł ze wspólnego konta (oddaj.js); zostają też po ocenie, wynik jest w zgl
     training_items_konkurs_<id>/_pierwszy    tylko w starych rundach, po dawnym komunikacie „Pierwszy submit”; nikt go już nie czyta
     training_items_konkurs_<id>/_powiadomienia   { wpisy: { <id>: { t, tekst } } } — wiadomości admina do uczestników w trakcie rundy (liga/powiadomienia.js); wycofana znika z wpisów
     training_items_konkurs_<id>/_rating      { t, zmiany: { <id karty>: { przed, po } } } — zmiany ratingu (liga/rating.js)
     training_items_admin_<id panelu>_kody_<id>/<nr zgłoszenia>   { kto, z, kod, t } — kody zgłoszeń do zadań T-Olimpians, widzi je tylko admin (liga/kody.js)
     zadanie = { z: "tol"|"szkopul"|"cf", id, nazwa, url, … }, przy „tol” także treść z zadania.json (bez podpowiedzi)

   PRZEBIEG: start → prezentacja (prez) → zadania (minuty) → koniec. Wszystko liczy się z zegara serwera, nie ucznia.

   RUNDA ŁĄCZONA (kilka lig naraz) to po jednym zwykłym konkursie na ligę, z tym samym polem „grupa”. Każda liga ma własne zadania, zasady i czas,
   więc startuje kiedy indziej, ale panel tak ustawia start, że start + prez + minuty wypada wszystkim w tej samej chwili.
   Prezentacja jest częścią rundy: runda na 60 minut z minutową prezentacją startuje 60 minut przed końcem i zostawia 59 minut na zadania.
   Długość prezentacji (prez) jest wtedy znana od razu, a nie dopiero ze składem: inaczej koniec przesuwałby się o liczbę osób.
   Na starcie każdej ligi pokazują się uczestnicy wszystkich lig, a na koniec wyniki wszystkich (liga/laczona.js).
   Link do całej rundy to /liga/?k=<grupa>: każdy trafia z niego do konkursu swojej ligi.

   MISTRZOSTWA (1 na 1, drabinka z barażami jak w judo) są w kolekcji training_items_mistrzostwa, opis w liga/mistrz/dane.js.
   Każda walka to osobny konkurs z polem „mistrz”, żeby zadania, wysyłanie na Szkopuł i kody działały tak samo jak w rundzie.
   minuty takiego konkursu to długość walki i dogrywka; kiedy walka naprawdę się kończy, ustala strona (pole konczy w pamięci, nie w bazie).
   Listy rund, rating i Profil Olimpijczyka tych konkursów nie widzą, bo czystyKonkurs() bez trzeciego argumentu je odrzuca.

   Własny serwer jest tylko do wysyłania na Szkopuł (netlify/functions/liga-szkopul.mjs): werdykty zapisuje przeglądarka ucznia, a baza nie pilnuje godziny odsłonięcia zadań.
   Tak samo jest z ukrytymi punktami i rankingiem: wyniki są w bazie od razu (inaczej przepadłyby, gdy ktoś zamknie kartę), tylko strona ich nie pokazuje.
   To zabawa ligowa, a nie system odporny na kogoś, kto umie grzebać w narzędziach deweloperskich.
   ══════════════════════════════════════════════════════════════════ */

import { doc, collection, getDoc, getDocs, query, where, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, PREFIX } from "/progress-app/uczniowie.js";
import { LIGI, ligaOf, czystaKarta, ranking } from "/progress-app/baner.js";

/* ─ zegar: komputery uczniów potrafią się spóźniać nawet o godzinę, a start musi być wspólny ─ */

let przesuniecie = 0, zegarOk = false;
export const teraz = () => Date.now() + przesuniecie;
/** Czy zegar został już porównany z serwerem. Wyniku walki nie wolno zapisać według samego zegara komputera (liga/mistrz/dane.js). */
export const zegarPewny = () => zegarOk;
/** Ustawia zegar według nagłówka Date naszego serwera (dokładność ok. pół sekundy). Bez sieci zostaje zegar komputera. */
export async function ustawZegar(){
  try{
    const a = Date.now(), r = await fetch("/liga/konkursy.js?zegar=" + a, { method: "HEAD", cache: "no-store" }), b = Date.now();
    const d = Date.parse(r.headers.get("Date"));
    if(!Number.isFinite(d) || b - a > 8000) return;
    const roznica = d + 500 - (a + b) / 2;
    przesuniecie = Math.abs(roznica) < 1500 ? 0 : Math.round(roznica);     // drobna różnica to błąd zaokrąglenia nagłówka
    zegarOk = true;
  }catch(e){ console.warn("Zegar:", e); }
}

/* ─ gdzie co leży ─ */

const ID_RE = /^[a-z0-9-]{3,80}$/;
export const dobreId = id => ID_RE.test(id || "");
export const konkursyCol = () => collection(db, PREFIX + "konkursy");
export const konkursRef = id => doc(db, PREFIX + "konkursy", id);
export const wynikiCol = id => collection(db, PREFIX + "konkurs_" + id);
export const wynikRef = (id, kto) => doc(db, PREFIX + "konkurs_" + id, kto);
export const zadaniaRef = id => doc(db, PREFIX + "konkurs_" + id + "_zadania", "lista");
export const SKLAD = "_sklad", RATING = "_rating", POWIADOMIENIA = "_powiadomienia";
export const adresKonkursu = id => "/liga/?k=" + encodeURIComponent(id);

export function noweId(nazwa){
  const s = String(nazwa).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50).replace(/-+$/, "");
  return (s || "konkurs") + "-" + Array.from(crypto.getRandomValues(new Uint8Array(3)), b => b.toString(16).padStart(2, "0")).join("");
}

/* ─ runda łączona ─ */

/** Id rundy łączonej zaczyna się od „r--”; noweId() nigdy nie daje dwóch kresek obok siebie, więc nie pomyli się z konkursem. */
export const czyGrupa = id => /^r--[a-z0-9-]{3,70}$/.test(id || "");
export const nowaGrupa = nazwa => "r--" + noweId(nazwa);
export const idCzesci = (grupa, liga) => grupa.slice(3) + "-" + liga;
export const grupaCol = id => query(konkursyCol(), where("grupa", "==", id));
/** Od ligi najłatwiejszej do najtrudniejszej. */
export const wgLigi = l => [...l].sort((a, b) => LIGI.findIndex(x => x.id === a.liga) - LIGI.findIndex(x => x.id === b.liga));
export async function wczytajGrupe(id){
  return wgLigi((await getDocs(grupaCol(id))).docs.map(d => czystyKonkurs(d.id, d.data())).filter(Boolean));
}

/** Id mistrzostw zaczyna się od „m--”. */
export const czyMistrz = id => /^m--[a-z0-9-]{3,70}$/.test(id || "");

/* ─ porządkowanie danych z bazy (może w nich być cokolwiek) ─ */

const tekst = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
export const MAX_ZADAN = 15, MAX_DODATKOWYCH = 5;
export const PUNKTACJE = {
  oi: { nazwa: "Punkty", opis: "0–100 punktów za zadanie, jak na OI i OIJ. Przy remisie wygrywa ten, kto szybciej zdobył swoje punkty." },
  icpc: { nazwa: "ICPC", opis: "Liczy się liczba zadań, jak na vjudge. Przy remisie mniejszy czas; każda zła próba to +20 min." }
};

/** Które zgłoszenie do zadania daje wynik. */
export const LICZY = {
  najlepsze: { nazwa: "Najlepsze zgłoszenie", opis: "Za każde zadanie liczy się najlepszy wynik, więc gorsza poprawka niczego nie psuje." },
  ostatnie: { nazwa: "Ostatnie zgłoszenie", opis: "Za każde zadanie liczy się ostatnie zgłoszenie, nawet gdy wcześniejsze było lepsze. Błąd kompilacji się nie liczy." }
};

/** Nazwa, którą liga ma tylko dla siebie w rundzie łączonej; pusta, gdy nazywa się tak jak cała runda. */
export const wlasnaNazwa = k => k.nazwa === k.runda ? "" : k.nazwa;
/** Konkurs z bazy albo null, gdy brakuje czegoś ważnego. Walki mistrzostw wracają tylko z walki = true. */
export function czystyKonkurs(id, d, walki = false){
  if(!dobreId(id) || !d || !ligaOf(d.liga) || !Number.isFinite(d.start) || !(d.minuty > 0)) return null;
  if(d.mistrz !== undefined && !(walki && czyMistrz(d.mistrz) && typeof d.walka === "string" && d.gra > 0 && d.prez > 0)) return null;
  const nazwa = tekst(d.nazwa, 80).trim() || "Konkurs";
  return {
    id, nazwa, runda: tekst(d.runda, 80).trim() || nazwa, liga: d.liga, start: d.start, minuty: Math.min(d.minuty, 14 * 1440), opis: tekst(d.opis, 600),
    punktacja: d.punktacja === "icpc" ? "icpc" : "oi", liczy: d.liczy === "ostatnie" ? "ostatnie" : "najlepsze", ile: d.ile > 0 ? Math.floor(d.ile) : 0, dodatkowe: d.dodatkowe > 0 ? Math.floor(d.dodatkowe) : 0, utworzono: Number(d.utworzono) || 0,
    trwa: czyGrupa(d.grupa) && d.trwa > d.minuty ? Math.min(d.trwa, 14 * 1440) : Math.min(d.minuty, 14 * 1440),
    prez: d.prez > 0 ? Math.min(d.prez, 3600000) : 0, wersja: Number(d.wersja) || 0, rating: Number(d.rating) || 0,
    ukryjPunkty: d.ukryjPunkty === true, ukryjRanking: d.ukryjPunkty === true || d.ukryjRanking === true, grupa: czyGrupa(d.grupa) ? d.grupa : "",
    ...(d.mistrz ? { mistrz: d.mistrz, walka: d.walka, gra: d.gra } : {})
  };
}
/** Co widać w trakcie konkursu; po nim nic nie jest już ukryte. */
export const punktyUkryte = (k, t = teraz()) => k.ukryjPunkty && t < koniec(k);
export const rankingUkryty = (k, t = teraz()) => k.ukryjRanking && t < koniec(k);
export const kluczZadania = z => z.z + ":" + z.id;
export const ADRES = {
  tol: id => "/zadania-tematowe-app/zadania.html#" + id,
  szkopul: id => `https://szkopul.edu.pl/problemset/problem/${id}/site/`,
  cf: id => `https://codeforces.com/problemset/problem/${id}`
};
const ID_ZADANIA = { tol: /^[a-z0-9-]{1,120}$/i, szkopul: /^[0-9a-zA-Z_=-]{4,80}$/, cf: /^\d{1,6}\/[A-Z]\d{0,2}$/ };
/** Zadania konkursu: najpierw zwykłe, potem dodatkowe (te mają dod: true). Litery idą po kolei przez oba spisy. */
export function czysteZadania(d){
  const akapity = v => (Array.isArray(v) ? v : []).filter(x => typeof x === "string").map(x => x.slice(0, 20000));
  const bylo = new Set(), dobre = (l, ile) => (Array.isArray(l) ? l : []).filter(z => z && ID_ZADANIA[z.z] && ID_ZADANIA[z.z].test(z.id || ""))
    .filter(z => !bylo.has(kluczZadania(z)) && bylo.add(kluczZadania(z))).slice(0, ile);
  const zwykle = dobre(d && d.lista, MAX_ZADAN);
  return [...zwykle, ...dobre(d && d.dodatkowe, MAX_DODATKOWYCH)]
    .map((z, i) => ({
      z: z.z, id: z.id, k: kluczZadania(z), lit: String.fromCharCode(65 + i), dod: i >= zwykle.length, nazwa: tekst(z.nazwa, 120) || "Zadanie", url: ADRES[z.z](z.id), skad: tekst(z.skad, 60),
      ...(z.z === "tol" ? {
        czas: tekst(z.czas, 20), pamiec: tekst(z.pamiec, 20), testy: z.testy > 0 ? z.testy : 0,
        tresc: akapity(z.tresc), wejscie: akapity(z.wejscie), wyjscie: akapity(z.wyjscie), ograniczenia: akapity(z.ograniczenia),
        przyklady: (Array.isArray(z.przyklady) ? z.przyklady : []).map(p => ({ we: tekst(p && p.we, 20000), wy: tekst(p && p.wy, 20000) }))
      } : {})
    }));
}
export async function wczytajZadania(id){
  return czysteZadania((await getDoc(zadaniaRef(id))).data());
}

/* ─ prezentacja i fazy ─ */

/* liga jest otwarta, więc może w niej być dowolnie dużo osób; osobno pokazujemy najwyżej MAX_PREZ z najwyższym ratingiem */
export const INTRO_MS = 7000, OSOBA_MS = 7000, FINAL_MS = 5000, MAX_PREZ = 20;
export const dlugoscPrezentacji = n => INTRO_MS + Math.min(n, MAX_PREZ) * OSOBA_MS + FINAL_MS;

/* w rundzie łączonej pokazują się wszyscy, a długość prezentacji ustala admin, więc zmienia się tylko czas na osobę */
export const LACZONA = { intro: 6000, liga: 3500, final: 5000, osoba: 12000 };      // osoba = najwyżej tyle, żeby mała runda się nie dłużyła
/** Ile minut prezentacji proponujemy adminowi: po ok. 4 s na osobę. */
export const minutyPrezentacji = (n, lig) => Math.max(1, Math.min(10, Math.ceil((LACZONA.intro + LACZONA.final + lig * LACZONA.liga + n * 4000) / 60000)));
/** Tempo prezentacji, w której przez prez ms pokazuje się n osób z tylu lig: { osoba, liga } w ms (liga = zapowiedź ligi). Nadmiar czasu trafia do zapowiedzi, a reszta do końcowego odliczania. */
export function tempoLaczonej(prez, n, lig){
  const wolne = Math.max(0, prez - LACZONA.intro - LACZONA.final - lig * LACZONA.liga), osoba = Math.max(50, Math.min(LACZONA.osoba, wolne / Math.max(1, n)));
  return { osoba, liga: LACZONA.liga + Math.min(2500, Math.max(0, wolne - n * osoba) / Math.max(1, lig)) };
}

/** Kiedy ruszają zadania i kiedy się kończą. konczy = walka mistrzostw, o której już wiadomo, kiedy się kończy (ippon, koniec czasu albo dogrywka). */
export const poczatek = k => k.start + k.prez;
export const koniec = k => k.konczy || poczatek(k) + k.minuty * 60000;
/** "przed" → "sklad" (minął start, ale nikt jeszcze nie zamroził składu) → "prezentacja" → "trwa" → "koniec" */
export function faza(k, t = teraz()){
  if(t < k.start) return "przed";
  if(t >= koniec(k)) return "koniec";
  if(!k.prez) return "sklad";
  return t < poczatek(k) ? "prezentacja" : "trwa";
}

/** Zamraża skład w chwili startu. Robi to pierwszy uczestnik na stronie; pozostali dostają to samo przez nasłuch.
    karty = ranking() z baner.js, a więc od najwyższego ratingu. inni = karty pozostałych lig rundy łączonej, żeby wszyscy zobaczyli tę samą prezentację. */
export async function zamrozSklad(k, karty, inni = []){
  if(!karty.length) return;
  const bezZdjec = (l, ile) => l.slice(0, ile).map(x => ({ id: x.id, nick: x.nick, kolor: x.kolor, ramka: x.ramka, liga: x.liga, rating: x.rating, t: x.t, odznaki: x.odznaki, staty: x.staty }));
  await runTransaction(db, async tr => {
    const rk = konkursRef(k.id), rs = wynikRef(k.id, SKLAD);
    const [a, b] = [await tr.get(rk), await tr.get(rs)];
    if(!a.exists() || b.exists() || a.data().start !== k.start) return;
    const prez = k.grupa ? k.prez : dlugoscPrezentacji(karty.length);
    tr.set(rs, { t: teraz(), prez, karty: bezZdjec(karty, MAX_SKLAD), ...(k.grupa ? { inni: bezZdjec(inni, MAX_INNI) } : {}) });
    if(!k.grupa) tr.update(rk, { prez });
  });
}
const MAX_SKLAD = 300, MAX_INNI = 900;      // limit dokumentu w bazie; kto jest dalej, trafia na tablicę po pierwszym zgłoszeniu
const czysteKarty = (l, ile) => (Array.isArray(l) ? l : []).filter(x => x && typeof x.id === "string").slice(0, ile).map(x => czystaKarta(x.id, x));
export const czystySklad = d => czysteKarty(d && d.karty, MAX_SKLAD);

/* ─ punktacja ─ */

export const WERDYKTY = {
  OK: "Zaliczone", CZ: "Częściowo", WA: "Zła odpowiedź", TLE: "Przekroczony czas", MLE: "Przekroczona pamięć", RE: "Błąd wykonania", CE: "Błąd kompilacji"
};
export const KARA_MIN = 20;

/** Zgłoszenia z dokumentu uczestnika, od najstarszego; tylko z czasu konkursu. */
export function zgloszenia(k, d){
  const m = d && d.zgl && typeof d.zgl === "object" ? d.zgl : {};
  return Object.entries(m)
    .filter(([, s]) => s && typeof s.k === "string" && Number.isFinite(s.t) && s.t >= poczatek(k) && s.t < koniec(k))
    .map(([nr, s]) => {
      const p = Math.max(0, Math.min(100, Math.floor(Number(s.p) || 0)));
      return { nr, k: s.k, t: s.t, p, w: p === 100 ? "OK" : WERDYKTY[s.w] && s.w !== "OK" ? s.w : "WA", ...(typeof s.pr === "string" ? { pr: s.pr } : {}) };
    }).sort((a, b) => a.t - b.t);
}
/** Czy wynik b tego samego zgłoszenia ma zastąpić a. Wygrywa wyższy, więc zgłoszenie zapisane za wcześnie (0 pkt w trakcie oceniania) poprawia się,
    a dwa urządzenia z różnym stanem nie nadpisują się w kółko. */
export const lepszyWynik = (a, b) => !a || (Number(b.p) || 0) > (Number(a.p) || 0);
/** Wynik za jedno zadanie: { p, proby (złe, przed tą, która się liczy), t (od początku, ms), ok } albo null bez zgłoszeń. Liczy się najlepsza albo ostatnia (k.liczy). */
export function zaZadanie(k, zgl){
  const l = zgl.filter(s => s.w !== "CE");
  if(!l.length) return null;
  const naj = Math.max(...l.map(s => s.p)), i = k.liczy === "ostatnie" ? l.length - 1 : l.findIndex(s => s.p === naj), p = l[i].p;
  return { p, ok: p === 100, proby: l.slice(0, i + 1).filter(s => s.p < 100).length + (p === 100 ? 0 : l.length - 1 - i), t: l[i].t - poczatek(k) };
}
/** Chwila, w której ktoś zdobył komplet: 100 punktów za każde zwykłe zadanie; 0 = jeszcze go nie ma. zgl = jego zgłoszenia od najstarszego.
    Raz zdobyty zostaje, nawet gdy liczy się ostatnie zgłoszenie i ktoś wyśle potem coś gorszego. */
export function kiedyKomplet(k, zadania, zgl){
  const zwykle = new Set(zadania.filter(z => !z.dod).map(z => z.k)), maja = new Set();
  for(const s of zgl){
    if(!zwykle.has(s.k) || s.w === "CE") continue;
    if(s.p === 100) maja.add(s.k); else if(k.liczy === "ostatnie") maja.delete(s.k);
    if(maja.size === zwykle.size) return s.t;
  }
  return 0;
}
/** Kolumny tablicy: zadanie dodatkowe ma swoją dopiero wtedy, gdy ktoś je wysłał. */
export const kolumnyTablicy = (k, zadania, wyniki) => zadania.filter(z => !z.dod || [...wyniki.values()].some(d => zgloszenia(k, d).some(s => s.k === z.k && s.w !== "CE")));
const OCENA_MS = 180000;             // tyle najwyżej czekamy na wynik kogoś, kto wysłał wcześniej
/** Kto jako pierwszy zdobył 100 punktów za któreś z zadań rundy (admin mógł jakieś z niej usunąć): { kto (id karty), nick, k, t } albo null. Liczy się chwila wysłania, a nie oceny,
    więc gdy ktoś inny wysłał jeszcze wcześniej i Szkopuł dopiero go ocenia, też jest null: nie ogłaszamy nikogo za szybko. */
export function pierwsze100(k, zadania, wyniki, t = teraz()){
  const jest = new Set(zadania.map(z => z.k));
  let p = null;
  for(const [kto, d] of wyniki) for(const s of zgloszenia(k, d)) if(s.p === 100 && jest.has(s.k) && (!p || s.t < p.t)) p = { kto, nick: tekst(d.nick, 20).trim() || "Uczeń", k: s.k, t: s.t };
  const wczesniej = ([kto, d]) => kto !== p.kto && Object.entries(d.czeka && typeof d.czeka === "object" ? d.czeka : {})
    .some(([nr, c]) => c && jest.has(c.k) && c.t >= poczatek(k) && c.t < p.t && t - c.t < OCENA_MS && !(d.zgl && d.zgl[nr]));
  return p && ![...wyniki].some(wczesniej) ? p : null;
}
export const MAX_POWIADOMIENIE = 240;
/** „200 000” nie łamie się w środku liczby. */
export const bezLamania = t => t.replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0");
/** Powiadomienia admina od najstarszego: [{ id, t, tekst }]. */
export const czystePowiadomienia = d => Object.entries(d && d.wpisy && typeof d.wpisy === "object" ? d.wpisy : {})
  .map(([id, p]) => ({ id, t: p && p.t, tekst: bezLamania(tekst(p && p.tekst, MAX_POWIADOMIENIE).trim()) })).filter(p => Number.isFinite(p.t) && p.tekst).sort((a, b) => a.t - b.t);
/** Rozdziela kolekcję konkursu: { sklad: [karta] | null, inni: [karta] (pozostałe ligi rundy łączonej), rating: { <id karty>: { przed, po } } | null, powiadomienia: [{ id, t, tekst }], wyniki: Map(id karty → dokument) }. */
export function rozdzielWyniki(docs){
  const d = new Map(docs.map(x => [x.id, x.data()])), r = d.get(RATING);
  const sklad = d.has(SKLAD) ? czystySklad(d.get(SKLAD)) : null, inni = czysteKarty((d.get(SKLAD) || {}).inni, MAX_INNI), powiadomienia = czystePowiadomienia(d.get(POWIADOMIENIA));
  for(const nie of [SKLAD, RATING, POWIADOMIENIA, "_pierwszy"]) d.delete(nie);              // to nie są uczestnicy („_pierwszy” mają stare rundy)
  return { sklad, inni, rating: r && r.zmiany && typeof r.zmiany === "object" ? r.zmiany : null, powiadomienia, wyniki: d };
}
/** Uczestnicy: zamrożony skład ze zdjęciami i animowanymi tłami z kart ligi; bez składu po prostu cała liga. */
export function uczestnicy(sklad, karty){
  if(!sklad) return karty;
  const zywe = new Map(karty.map(x => [x.id, { baner: x.baner, film: x.film, tlo: x.tlo }])), zLigi = new Map(karty.map(x => [x.id, x]));
  const albo = (x, co) => x[co].length ? x[co] : (zLigi.get(x.id) || x)[co];            // kto założył odznaki albo statystyki dopiero po starcie, też je ma
  // dopiero po ranking(), bo jego czystaKarta() przepuszcza tylko zdjęcia, a plakat tła (tla.js) jest zwykłym plikiem
  return ranking(sklad.map(x => ({ id: x.id, data: () => x }))).map(x => ({ ...x, odznaki: albo(x, "odznaki"), staty: albo(x, "staty"), baner: "", film: "", ...zywe.get(x.id) }));
}
/** Czy ktoś wysłał w czasie konkursu choć jedno zgłoszenie (także z błędem kompilacji). */
export const wystartowal = (k, wyniki, id) => zgloszenia(k, wyniki.get(id)).length > 0;
/** Tablica dla całego konkursu: ze składu i spośród tych, co dołączyli po starcie, tylko osoby, które coś wysłały.
    Kto nic nie wysłał, nie ma go w rankingu, w prezentacji zakończenia ani na podium (rating i tak liczy tylko startujących, rating.js). */
export function tablicaKonkursu(k, zadania, sklad, karty, wyniki){
  const l = uczestnicy(sklad, karty), jest = new Set(l.map(x => x.id)), zLigi = new Map(karty.map(x => [x.id, x]));
  const spoza = [...wyniki.entries()].filter(([id]) => !jest.has(id)).map(([id, d]) => zLigi.get(id) || ranking([{ id, data: () => ({ nick: d.nick, liga: k.liga }) }])[0]);
  return tablica(k, zadania, [...l, ...spoza].filter(u => wystartowal(k, wyniki, u.id)), wyniki);
}
/** Tablica wyników. ludzie = [{ id, nick, liga… }], wyniki = Map(id → dokument). */
export const tablica = (k, zadania, ludzie, wyniki) => ustawMiejsca(k, ludzie.map(u => ({ ...u, ...wierszTablicy(k, zadania, zgloszenia(k, wyniki.get(u.id))) })));
/** Wynik jednej osoby z jej zgłoszeń: { pola, suma, czas }. W ICPC czas to suma minut, w punktach chwila ostatniej poprawy wyniku. */
export function wierszTablicy(k, zadania, zgl){
  const icpc = k.punktacja === "icpc", pola = zadania.map(z => zaZadanie(k, zgl.filter(s => s.k === z.k))), ma = pola.filter(x => x && (icpc ? x.ok : x.p > 0));
  return {
    pola, suma: icpc ? ma.length : ma.reduce((s, x) => s + x.p, 0),
    czas: icpc ? ma.reduce((s, x) => s + Math.floor(x.t / 60000) + x.proby * KARA_MIN, 0) * 60000 : Math.max(0, ...ma.map(x => x.t))
  };
}
/** Sortuje wiersze (w miejscu) i dopisuje im miejsca. */
export function ustawMiejsca(k, w){
  w.sort((a, b) => b.suma - a.suma || a.czas - b.czas || a.nick.localeCompare(b.nick, "pl"));
  w.forEach((x, i) => { const p = w[i - 1]; x.miejsce = p && p.suma === x.suma && p.czas === x.czas ? p.miejsce : i + 1; });
  return w;
}

/* ─ napisy ─ */

export function plural(n, one, few, many){
  if(n === 1) return one;
  const d = n % 10, s = n % 100;
  return (d >= 2 && d <= 4 && (s < 12 || s > 14)) ? few : many;
}
export const ileZadan = n => n + " " + plural(n, "zadanie", "zadania", "zadań");
export const ileDodatkowych = n => n + " " + plural(n, "dodatkowe", "dodatkowe", "dodatkowych");
export const ileOsob = n => n + " " + plural(n, "uczestnik", "uczestników", "uczestników");
export function ileTrwa(min){
  const h = Math.floor(min / 60), m = min % 60;
  return [h && h + " h", m && m + " min"].filter(Boolean).join(" ");
}
/** 3:07:05 albo 07:05 */
/** Zmienia sam tekst w el. textContent wstawiałoby nowy węzeł, a po każdym wstawieniu przeglądarka (przez reguły z :has) przelicza style całej strony. */
export function napis(el, t){
  const w = el.firstChild;
  if(w && w === el.lastChild && w.nodeType === 3){ if(w.data !== t) w.data = t; }
  else if(el.textContent !== t) el.textContent = t;
}
export function zegarek(ms){
  const s = Math.max(0, Math.floor(ms / 1000)), dw = x => String(x).padStart(2, "0"), h = Math.floor(s / 3600);
  return (h ? h + ":" : "") + dw(Math.floor(s / 60) % 60) + ":" + dw(s % 60);
}
/** „za 3 dni”, „za 2 h 5 min”, „za chwilę” */
export function zaIle(ms){
  const m = Math.ceil(ms / 60000), d = Math.floor(m / 1440);
  if(m <= 1) return "za chwilę";
  if(d >= 2) return "za " + d + " dni";
  return "za " + (m >= 60 ? Math.floor(m / 60) + " h" + (m % 60 ? " " + m % 60 + " min" : "") : m + " min");
}
export const godzina = t => new Date(t).toLocaleTimeString("pl-PL", { hour: "numeric", minute: "2-digit" });
export const kiedy = t => new Date(t).toLocaleString("pl-PL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
