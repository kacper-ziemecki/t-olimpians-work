/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — testy przykładowe zadań OI i OIJ: co jest w teście i co wypisał na nim program uczestnika

   Szkopuł zdradza wynik każdego testu przykładowego, ale nie jego treść ani wyjście programu. Dlatego:
     wejście i oczekiwane wyjście   liga/przyklady/<id zadania>.json, wyjęte z treści zadań i paczek „ocen” (robi je przyklady-zbuduj.mjs)
     wyjście programu               uruchamiamy kod uczestnika na tym wejściu tam, gdzie sprawdzamy zadania T-Olimpians (sedzia.js)

   Plik zadania: { t: { "0b": [wejście, wyjście] }, p: [[wejście, wyjście]], paczka, wiele }
     t = testy o znanej nazwie, p = przykłady z treści po kolei (nazwy nie podano), paczka = adres paczki z testami na Szkopule, wiele = 1, gdy dobrych odpowiedzi może być kilka;
     z wielkiego testu zamiast tekstu jest { ile: liczba znaków, pocz: początek }
   ══════════════════════════════════════════════════════════════════ */

import { uruchom, norma } from "/liga/sedzia.js";

const pliki = new Map();        // id zadania → plik, null (nie ma) albo undefined, dopóki się wczytuje
/** Plik zadania, jeśli już jest; gdy go nie ma, pobiera go i potem woła gotowe(). */
export function przyklady(id, gotowe){
  if(!pliki.has(id)){
    pliki.set(id, undefined);
    fetch("/liga/przyklady/" + encodeURIComponent(id) + ".json").then(r => { if(r.ok) return r.json(); if(r.status === 404) return null; throw new Error("HTTP " + r.status); })
      .then(d => { pliki.set(id, d); gotowe(); }, e => { console.warn("Przykłady:", e); setTimeout(() => { pliki.delete(id); gotowe(); }, 5000); });
  }
  return pliki.get(id);
}
/** Treść testu o nazwie ze Szkopuła: { we, wy } albo null, gdy jej nie znamy. „0” i „0a” to ten sam, pierwszy przykład. */
export function trescTestu(plik, nazwa){
  const t = plik.t || {}, x = t[nazwa] || t[{ "0": "0a", "0a": "0" }[nazwa]];
  if(x) return { we: x[0], wy: x[1] };
  const m = /^0?([a-z]?)$/.exec(nazwa), p = m && (plik.p || [])[m[1] ? m[1].charCodeAt(0) - 97 : 0];
  return p ? { we: p[0], wy: p[1] } : null;
}

const SYGNAL = { 139: "sięgnął poza swoją pamięć, najczęściej przez indeks poza tablicą", 136: "podzielił przez zero", 134: "przerwał się sam, na przykład przez nieobsłużony wyjątek", 137: "został zatrzymany, zwykle za zużycie pamięci" };
/** Uruchamia kod na wejściu testu: { ce } albo { wy, kod, powod, wolno, uciete }. */
export async function uruchomNa(kod, we){
  const x = await uruchom(kod, we);
  if(x.ce) return { ce: x.ce };
  const uciete = /\n?\[Truncated\]\s*$/.test(x.wy);                // Compiler Explorer oddaje najwyżej 32 tys. znaków
  return { wy: uciete ? x.wy.replace(/\n?\[Truncated\]\s*$/, "") : x.wy, kod: x.kod, powod: SYGNAL[x.kod < 0 ? 128 - x.kod : x.kod] || "", wolno: x.wolno, uciete };
}
/** Numer pierwszego wiersza (od 0), którym różnią się wyjścia, albo -1. Spacje na końcach wierszy się nie liczą. */
export function roznica(moje, oczekiwane, uciete){
  const a = norma(moje).split("\n"), b = norma(oczekiwane).split("\n");
  for(let i = 0; i < Math.max(a.length, b.length); i++) if(a[i] !== b[i]) return uciete && i >= a.length - 1 ? -1 : i;
  return -1;
}
