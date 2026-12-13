/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wyniki ucznia w olimpiadach: OI, OIJ, OM, OMJ i InstaLogik

   Konto ma zapisane imię i nazwisko, a my szukamy go w oficjalnych wynikach (baza.json, buduje ją zbuduj.js).
   Z tego odblokowują się odznaki za olimpiady i statystyki „101. miejsce, II etap XXX OI” (progress-app/baner.js).

   DANE: training_items_<hasz>_liga/olimp = { imie, znak, wyniki: [{ o, n, e, m, p, t, x }], wersja, nauczyciel, t }
     imie       = imię i nazwisko; kolekcja ma w nazwie hasz, więc widzą je tylko uczeń i nauczyciel
     znak       = którego z imienników wybrano (znakOsoby), "" = żadnego albo nie ma go w wynikach
     wyniki     = o: "oi" | "oij" | "om" | "omj" | "il", n: edycja, e: etap (InstaLogik ma tylko 3 = finał), m: miejsce (0 = lista alfabetyczna, bez miejsc), p: punkty (-1 = nie podano),
                  t: tytuł "L1" | "L2" | "L3" | "L4" | "FW" | "F" | "", x: co w I etapie było na maksa (m = całość, t = test, s = część szkolna, d = część domowa)
     odrzucone  = true, gdy uczeń kliknął „To nie ja” albo „Żadna z nich”
     kilka      = true, gdy w wynikach są imiennicy i nikt jeszcze nie wybrał właściwego (konto założone z nazwiskiem)
     nauczyciel = true, gdy nazwisko wpisano w panelu uczniów; uczeń go wtedy nie zmieni
   ══════════════════════════════════════════════════════════════════ */

import { klucz, kluczHasz } from "/olimpiady/klucz.js";
import { WERSJA } from "/olimpiady/wersja.js";

export const MAX_IMIE = 60;
const RZYM = n => ["", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"][Math.floor(n / 10)] + ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][n % 10];
export const czysteImie = v => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, MAX_IMIE) : "";

/* ─ szukanie ─ */

let baza = null;
function wczytaj(){
  baza = baza || fetch("/olimpiady/baza.json?v=" + WERSJA).then(r => { if(!r.ok) throw new Error("baza.json: " + r.status); return r.json(); }).catch(e => { baza = null; throw e; });
  return baza;
}
/** Osoby o tym imieniu i nazwisku: [{ woj, znak, wyniki }], zwykle jedna, przy imiennikach więcej. [] = nie ma w wynikach; null = brak imienia albo nazwiska. */
export async function znajdz(imie){
  const k = klucz(imie);
  if(!k) return null;
  const osoby = (await wczytaj()).osoby[await kluczHasz(k)] || [];
  return osoby.map(({ woj, w }) => {
    const wyniki = w.map(([o, n, e, m, p, t, x]) => ({ o, n, e, m, p, t, x }));
    return { woj, wyniki, znak: znakOsoby(wyniki) };
  });
}
/* Znak to jeden z wyników tej osoby (pierwszy). Gdy do bazy dojdą starsze edycje albo inne konkursy, pierwszy będzie już inny, więc osobę z zapisanym znakiem poznajemy po dowolnym wyniku. */
const znakWyniku = w => [w.o, w.n, w.e, w.m, w.p].join("-"), znakOsoby = w => znakWyniku(w[0]);
/** Osoba z tym znakiem; null, gdy nie ma jej albo pasuje kilka (imiennicy na jednej liście bez miejsc i punktów). */
function zeZnakiem(l, znak){
  const t = znak ? l.filter(o => o.wyniki.some(w => znakWyniku(w) === znak)) : [];
  return t.length === 1 ? t[0] : null;
}

const duze = v => v === v.toLowerCase() ? v.replace(/(^|[ -])\p{L}/gu, l => l.toUpperCase()) : v;
export const dokument = (imie, osoba, nauczyciel = false) => ({ imie: duze(czysteImie(imie)), znak: osoba ? osoba.znak : "", wyniki: osoba ? osoba.wyniki : [], wersja: WERSJA, nauczyciel, t: Date.now() });
/** Po dołożeniu nowych wyników do bazy: świeży dokument albo null, gdy stary jest aktualny. Imiennika, którego uczeń nie potwierdził, nie zgadujemy. */
export async function odswiezony(d){
  const imie = czysteImie(d && d.imie);
  if(!imie || d.wersja === WERSJA) return null;
  const l = await znajdz(imie) || [], ta = zeZnakiem(l, d.znak) || (l.length === 1 && !d.znak && !d.odrzucone ? l[0] : null);
  return { ...dokument(imie, ta, d.nauczyciel === true), ...(d.odrzucone ? { odrzucone: true } : !ta && l.length > 1 && d.nauczyciel !== true ? { kilka: true } : {}) };
}

/* ─ opisy ─ */

const KONKURS = { oi: ["OI", 1993], oij: ["OIJ", 2006], om: ["OM", 1949], omj: ["OMJ", 2005], il: ["InstaLogik", 2019] };      // [nazwa, rok edycji „zerowej”]
const TYTUL = { L1: "laureat I stopnia", L2: "laureat II stopnia", L3: "laureat III stopnia", L4: "laureat IV stopnia", FW: "finalista z wyróżnieniem", F: "finalista" };
/** Wyniki z dokumentu, od najnowszych; dane z bazy mogą być dowolne, więc zostają tylko poprawne. */
export function wynikiZ(d){
  return (d && Array.isArray(d.wyniki) ? d.wyniki : [])
    .filter(w => w && Object.hasOwn(KONKURS, w.o) && [1, 2, 3].includes(w.e) && Number.isInteger(w.n) && w.n > 0 && w.n < 100)
    .map(w => ({ ...w, m: Number.isInteger(w.m) && w.m > 0 ? w.m : 0, p: Number.isFinite(w.p) ? w.p : -1, t: TYTUL[w.t] ? w.t : "", x: String(w.x || "") }))
    .sort((a, b) => rok(b) - rok(a) || a.o.localeCompare(b.o) || b.e - a.e);
}
export const rok = w => w.n + KONKURS[w.o][1];
export const idWyniku = w => `${w.o}-${w.n}-${w.e}`;
const nazwa = (o, n, e) => o === "il" ? `InstaLogik, ${RZYM(n)} edycja` : (e === 3 ? "Finał" : "I".repeat(e) + " etap") + " " + RZYM(n) + " " + KONKURS[o][0];
export const nazwaWyniku = w => nazwa(w.o, w.n, w.e);
/** Statystyka z identyfikatora, np. „oi-30-2” → „II etap XXX OI”; null = to nie jest wynik z olimpiady. */
export function statOlimp(id){
  const m = /^(oij?|omj?|il)-([1-9]\d?)-([123])$/.exec(id);
  return m ? { id, nazwa: nazwa(m[1], +m[2], +m[3]), olimp: true } : null;
}
/* OM i OMJ nie podają punktów za I etap, tylko listę zakwalifikowanych do II: to „awans” */
export const miejsce = w => w.m ? w.m + ". miejsce" : w.t ? TYTUL[w.t].split(" ")[0] : "awans";
export const szczegoly = w => [w.t ? TYTUL[w.t] : "", w.p >= 0 ? w.p + " pkt" : "", w.o === "il" && w.m ? "miejsce w swojej klasie" : "", String(rok(w))].filter(Boolean).join(", ");
/** „mazowieckie, 2022–2024, wyniki: 5” — po tym imiennicy poznają, która pozycja jest ich */
export const opisOsoby = o => { const l = o.wyniki.map(rok), a = Math.min(...l), b = Math.max(...l); return `${o.woj ? o.woj + ", " : ""}${a === b ? a : a + "–" + b}, ${nazwaWyniku(wynikiZ(o)[0])}: ${miejsce(wynikiZ(o)[0])}`; };

/** Fakty dla odznak i statystyk (baner.js): null = konto bez imienia i nazwiska. */
export function faktyOlimp(d){
  if(!czysteImie(d && d.imie)) return { olimp: null, oijEtap1: null, oijFinal: null, oijLaureat: null, oijTest: null, oijSzkolny: null, oijDomowy: null, oiEtap1: null, oiFinal: null, oiLaureat: null, oiMaks: null,
    omEtap1: null, omFinal: null, omLaureat: null, omjEtap1: null, omjFinal: null, omjLaureat: null, ilFinal: null, ilLaureat: null };
  const w = wynikiZ(d), ile = (o, f) => w.filter(x => x.o === o && f(x)).length;
  const maks = (o, z) => ile(o, x => x.e === 1 && x.x.includes(z));
  return {
    olimp: Object.fromEntries(w.map(x => [idWyniku(x), miejsce(x)])),
    oijEtap1: ile("oij", x => x.e === 1 || x.e === 2), oijFinal: ile("oij", x => x.t), oijLaureat: ile("oij", x => x.t[0] === "L"),      // lista I etapu to zakwalifikowani do II
    oijTest: maks("oij", "t"), oijSzkolny: maks("oij", "s"), oijDomowy: maks("oij", "d"),
    oiEtap1: ile("oi", x => x.e === 1 || x.e === 2), oiFinal: ile("oi", x => x.t), oiLaureat: ile("oi", x => x.t[0] === "L"), oiMaks: maks("oi", "m"),
    omEtap1: ile("om", x => x.e === 1), omFinal: ile("om", x => x.t), omLaureat: ile("om", x => x.t[0] === "L"),
    omjEtap1: ile("omj", x => x.e === 1), omjFinal: ile("omj", x => x.t), omjLaureat: ile("omj", x => x.t[0] === "L"),
    ilFinal: ile("il", x => x.t), ilLaureat: ile("il", x => x.t[0] === "L")
  };
}
