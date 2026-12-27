/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — kto robił już które zadanie (dla panelu konkursów, liga/admin.js)

   Skąd to wiadomo:
     • Szkopuł: lista zrobionych i próbowanych z konta ucznia (dokument „szkopul”, opis w progress-app/liga.js),
       a kont otwartych z konta_ligi (pole „zadania”, opis w liga/konto.js), bo ich haszy nie znamy,
     • lista postępów: wszystko, co uczeń odhaczył (zwykłe zadania, kursy, OIJ, kompendium, lekcje C++) i co ma link do zadania,
     • strona: zadania zaliczone w sprawdzarce i odhaczone zadania z OIJ (dokument „strona”, opis w konto/konto.js),
       a kont otwartych: zadania ze sprawdzarki z konta_ligi (pole „tol”),
     • wcześniejsze konkursy ligi: wysłane rozwiązania.
   Zadanie rozpoznajemy po kluczu z konkursy.js (kluczZadania), np. „szkopul:<id>”, „cf:4/A”, „tol:<id>”.
   ══════════════════════════════════════════════════════════════════ */

import { collection, getDoc, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, PROFILE_ID, itemsCollectionOf, stronaRef } from "/progress-app/uczniowie.js";
import { CPP_URL, OIJ_URL, completionEvents, katalogOij, kluczeStrony } from "/progress-app/postep.js";
import { idKarty } from "/progress-app/baner.js";
import { faza, rozdzielWyniki, wynikiCol, zgloszenia } from "/liga/konkursy.js";

/** Link do zadania → jego klucz albo "". */
export function kluczZLinku(url){
  const t = String(url || "").trim();
  let m;
  if((m = /szkopul\.edu\.pl\/problemset\/problem\/([\w=-]+)/.exec(t))) return "szkopul:" + m[1];
  if((m = /codeforces\.com\/(?:contest\/(\d+)\/problem|problemset\/problem\/(\d+))\/([A-Z]\d?)(?![A-Z\d])/i.exec(t))) return "cf:" + (m[1] || m[2]) + "/" + m[3].toUpperCase();
  if((m = /(?:^|\/)zadania(?:\.html)?(?:\?[^#]*)?#([\w-]+)$/.exec(t))) return "tol:" + m[1];
  return "";
}

/* treść kompendium i katalog lekcji: bez nich nie wiadomo, do jakiego zadania prowadzi odhaczona pozycja */
let katalogi = null;
const pobierz = url => fetch(url).then(r => { if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).catch(e => { console.error(url, e); return false; });
const wczytajKatalogi = () => katalogi ||= Promise.all([pobierz("/network-data.json"), pobierz(CPP_URL), pobierz(OIJ_URL).then(katalogOij)]);

/** Klucze zadań odhaczonych na liście postępów ucznia. */
async function odhaczone(hash, wpis){
  const [docs, dok, [komp, cpp, oij]] = await Promise.all([getDocs(collection(db, itemsCollectionOf(hash, wpis))), getDoc(stronaRef(hash)), wczytajKatalogi()]);
  // dawne odhaczenia nie mają daty, a postep.js liczy do statystyk tylko te z datą; tutaj liczą się wszystkie
  const zData = kp => Object.fromEntries(Object.entries(kp).map(([k, v]) => [k, v === true || v < 0 ? 1 : v]));
  const lista = docs.docs.filter(d => d.id !== PROFILE_ID).map(d => {
    const x = d.data();
    return { ...x, id: d.id, kp: x.kp && typeof x.kp === "object" ? zData(x.kp) : {}, doneAt: x.done ? x.doneAt || 1 : 0 };
  });
  lista.push({ type: "strona", kp: zData(kluczeStrony(dok.data())), oij });
  return new Set(completionEvents(lista, komp, cpp).map(e => kluczZLinku(e.url)).filter(Boolean));
}

const zKonkursow = new Map();          // id zakończonego konkursu → [{ osoba, k, ok }]; takie wyniki już się nie zmienią
async function wyslaneW(k){
  if(zKonkursow.has(k.id)) return zKonkursow.get(k.id);
  const l = [...rozdzielWyniki((await getDocs(wynikiCol(k.id))).docs).wyniki].flatMap(([osoba, d]) => zgloszenia(k, d).map(s => ({ osoba, k: s.k, ok: s.p === 100 })));
  if(faza(k) === "koniec") zKonkursow.set(k.id, l);
  return l;
}

/** Zbiera wszystko naraz: { robili: Map(klucz zadania → Map(hasz → true = zrobione | false = tylko próba)), blad }.
    Konto otwarte (konto.js) ma tam zamiast hasza id swojej karty.
    uczniowie = Map(hasz → { wpis, zrobione, proby }), konta = Map(id karty → { zrobione, proby, tol }), konkursy = te, z których bierzemy wysłane rozwiązania.
    Gdy czegoś nie da się wczytać, blad = true, a reszta i tak wraca. */
export async function ktoCoRobil(uczniowie, konta, konkursy){
  const robili = new Map();
  let blad = false;
  const dopisz = (klucz, hash, ok) => {
    if(!robili.has(klucz)) robili.set(klucz, new Map());
    const m = robili.get(klucz);
    m.set(hash, ok || !!m.get(hash));
  };
  const bezpiecznie = p => p.catch(e => { console.error("Zrobione zadania:", e); blad = true; return null; });
  const ludzie = [...uczniowie], [listy, wyslane, karty] = await Promise.all([
    Promise.all(ludzie.map(([hash, u]) => bezpiecznie(odhaczone(hash, u.wpis)))),
    Promise.all(konkursy.filter(k => faza(k) !== "przed").map(k => bezpiecznie(wyslaneW(k)))),
    Promise.all(ludzie.map(async ([hash]) => [await idKarty(hash), hash]))
  ]);
  for(const [kto, u] of [...ludzie, ...konta]){
    for(const id of u.proby) dopisz("szkopul:" + id, kto, false);
    for(const id of u.zrobione) dopisz("szkopul:" + id, kto, true);
    for(const id of u.tol || []) dopisz("tol:" + id, kto, true);
  }
  ludzie.forEach(([hash], i) => { for(const klucz of listy[i] || []) dopisz(klucz, hash, true); });
  const hasze = new Map(karty);
  for(const s of wyslane.flat()) if(s) dopisz(s.k, hasze.get(s.osoba) || s.osoba, s.ok);
  return { robili, blad };
}
