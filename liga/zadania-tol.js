/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — zadania ze sprawdzarki ułożone działami i tematami (wyszukiwarka zadań w liga/admin.js)

   Układ jest ten sam co na zadania-tematowe-app/zadania.html: dział → temat → krok → zadania. Bierzemy go z:
     zadania-tematowe-app/lekcje.json   lekcje C++ i algorytmy (pole level = trudność),
     network-data.json                  kompendium,
     c++_logika/kursy.json              etapy z materialy.html, bo „C++ od podstaw” ma prawie 30 tematów i dzielimy je na etapy.
   Zadanie bez miejsca w tych plikach trafia do kroku, w którym jest najwięcej zadań o tej samej kategorii, a jak takiego nie ma, do działu „Pozostałe”.
   ══════════════════════════════════════════════════════════════════ */

import { CPP_URL } from "/progress-app/postep.js";
import { kluczZLinku } from "/liga/zrobione.js";

export const LATWOSC = { latwe: "Łatwe", srednie: "Średnie", trudne: "Trudne" };

const plik = url => String(url || "").split("#")[0].split("/").pop().replace(/\.html$/, "");
const lista = x => Array.isArray(x) ? x : [];

/** Wszystkie zadania w kolejności działów i tematów: { z: "tol", id, nazwa, skad, tagi, zrodlo, dzial, temat, krok, tid, kid, poziom }.
    tid i kid to klucze tematu i kroku. pobierz(url) → JSON. */
export async function wczytajTol(pobierz){
  const opcja = url => pobierz(url).catch(e => { console.error(url, e); return null; });      // bez układu zostają działy z kategorii zadań
  const [baza, lekcje, komp, kursy] = await Promise.all([pobierz("/zadania-tematowe-app/zadania.json"), opcja("/zadania-tematowe-app/lekcje.json"), opcja("/network-data.json"), opcja(CPP_URL)]);
  const zadania = new Map(baza.tasks.filter(t => t.tests_count).map(t => [t.id, t])), miejsce = new Map(), kroki = [];
  const etapy = new Map(lista(kursy && kursy.etapy).map(e => [e.nr, `Etap ${e.nr} · ${e.nazwa}`]));
  const etapLekcji = new Map(lista(kursy && kursy.kursy).map(k => [plik(k.url), etapy.get(k.etap)]));

  const krok = (dzial, temat, nazwa) => { const k = { dzial, temat, nazwa, zadania: [] }; kroki.push(k); return k; };
  const wstaw = (k, id, poziom) => { if(zadania.has(id) && !miejsce.has(id)){ miejsce.set(id, k); k.zadania.push([id, LATWOSC[poziom] ? poziom : ""]); } };
  for(const [plan, dzialu] of [[lekcje, (c, t) => /^C\+\+/.test(c.cat) && etapLekcji.get(plik(t.lesson)) || c.cat], [komp, c => "Kompendium · " + c.cat]])
    for(const c of lista(plan)) for(const t of lista(c.topics)) if(t && t.name)
      for(const s of [{ name: t.name, tasks: t.tasks }, ...lista(t.sections)]){
        const k = krok(dzialu(c, t), t.name, s.name || t.name);
        for(const x of lista(s.tasks)){ const klucz = kluczZLinku(x && x.url); if(klucz.startsWith("tol:")) wstaw(k, klucz.slice(4), x.level); }
      }

  const reszta = [...zadania.values()].filter(t => !miejsce.has(t.id)), ulozone = [...miejsce], glowna = t => String(t.category || "").split(" / ")[0];
  const najwiecej = pasuje => { const ile = new Map(); for(const [id, k] of ulozone) if(pasuje(zadania.get(id))) ile.set(k, (ile.get(k) || 0) + 1); return [...ile].sort((a, b) => b[1] - a[1]).map(x => x[0])[0]; };
  const nowe = new Map();
  for(const t of reszta){
    const k = najwiecej(x => x.category === t.category) || najwiecej(x => glowna(x) === glowna(t));
    if(k){ wstaw(k, t.id); continue; }
    const kat = t.category || "Bez działu";
    if(!nowe.has(kat)) nowe.set(kat, krok("Pozostałe", glowna(t) || kat, kat));
    wstaw(nowe.get(kat), t.id);
  }

  // temat może mieć kroki w kilku miejscach pliku, a dział tematy; na liście mają stać razem
  const kolejne = new Map(), nr = k => { if(!kolejne.has(k)) kolejne.set(k, kolejne.size); return kolejne.get(k); };
  const pelne = kroki.filter(k => k.zadania.length).map((k, i) => ({ ...k, tid: k.dzial + "|" + k.temat, i }));
  for(const k of pelne) k.lp = [nr(k.dzial), nr(k.tid), k.i];
  pelne.sort((a, b) => a.lp[0] - b.lp[0] || a.lp[1] - b.lp[1] || a.lp[2] - b.lp[2]);
  return pelne.flatMap(k => k.zadania.map(([id, poziom]) => {
    const t = zadania.get(id);
    return { z: "tol", id, nazwa: t.title, skad: t.category, tagi: [], zrodlo: t, dzial: k.dzial, temat: k.temat, krok: k.nazwa, tid: k.tid, kid: k.tid + "|" + k.i, poziom };
  }));
}

/** Zadania (w kolejności z wczytajTol) → [{ dzial, tematy: [{ tid, temat, zadania }] }]. */
export function dzialy(l){
  const out = [];
  for(const z of l){
    let d = out.at(-1), t = d && d.tematy.at(-1);
    if(!d || d.dzial !== z.dzial) out.push(d = { dzial: z.dzial, tematy: [] }), t = null;
    if(!t || t.tid !== z.tid) d.tematy.push(t = { tid: z.tid, temat: z.temat, zadania: [] });
    t.zadania.push(z);
  }
  return out;
}
/** Zadania jednego tematu → [{ kid, krok, zadania }]. */
export function krokiTematu(l){
  const out = [];
  for(const z of l){ let k = out.at(-1); if(!k || k.kid !== z.kid) out.push(k = { kid: z.kid, krok: z.krok, zadania: [] }); k.zadania.push(z); }
  return out;
}
