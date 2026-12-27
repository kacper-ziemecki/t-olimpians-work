/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — mistrzostwa ligi: dane w bazie, stan na żywo i sędziowanie

   Drabinka, baraże, zasady werdyktu i układanie terminarza są w liga/mistrzostwa.js (same obliczenia, testy: liga/mistrzostwa.test.mjs).

   DANE — Firestore:
     training_items_mistrzostwa/<id>    { nazwa, liga, opis, utworzono, wersja, karty: [karta bez zdjęcia…], okna, minuty, tryb, stale, terminy, ile, wyniki }
                                        id = „m--…”; karty = zawodnicy w kolejności rozstawienia (pierwszy ma numer 1), zamrożeni w chwili zapisania;
                                        okna = [{ od, do }] godziny, w których wolno walczyć, minuty = { etap albo id walki: minuty }, tryb, stale = ustawienia terminarza (admin.js);
                                        terminy = { <id walki>: { od, do } } bez dogrywki, ile = { <id walki>: liczba zadań },
                                        wyniki = { <id walki>: { kto: "a"|"b", jak, ms, pa, pb, za, zb, t, reczny } }; ms = po ilu ms od początku walka się skończyła, za i zb = numery zawodników
     training_items_konkursy/<idWalki>  każda walka to osobny konkurs (opis w konkursy.js): start = termin − WEJSCIE_MS, prez = WEJSCIE_MS, minuty = walka i dogrywka,
                                        więc zadania, zgłoszenia, Szkopuł i kody działają jak w rundzie. Jej _sklad to id wszystkich zawodników: serwer wpuszcza też tych, co zmienili ligę.

   SĘDZIOWANIE. Nie ma serwera, który by pilnował końca walki, więc wynik zapisuje pierwsza otwarta strona (walczący, widz albo admin), w transakcji,
   która czyta zgłoszenia obu osób jeszcze raz z bazy. Kto wejdzie po długim czasie, rozliczy zaległe walki po kolei.
   Wynik zapada dopiero wtedy, gdy nic wcześniejszego nie czeka na ocenę (najwyżej OCENA_MS) i minęło KARENCJA_MS na zgłoszenia, które są jeszcze w drodze do bazy.
   ══════════════════════════════════════════════════════════════════ */

import { doc, collection, onSnapshot, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, PREFIX } from "/progress-app/uczniowie.js";
import { ligaOf, czystaKarta, kartyLigiCol, ranking } from "/progress-app/baner.js";
import { teraz, zegarPewny, czyMistrz, noweId, wynikiCol, wynikRef, wczytajZadania, WERDYKTY } from "/liga/konkursy.js";
import { zTlami } from "/liga/tla.js";
import * as M from "/liga/mistrzostwa.js";

export const WEJSCIE_MS = 15000;          // „Wejście na matę” tuż przed walką
const OCENA_MS = 360000, KARENCJA_MS = 15000, MIN = 60000, DOGRYWKA_MS = M.DOGRYWKA * MIN;

export const mistrzostwaCol = () => collection(db, PREFIX + "mistrzostwa");
export const mistrzostwaRef = id => doc(db, PREFIX + "mistrzostwa", id);
export const noweMistrzostwa = nazwa => "m--" + noweId(nazwa);
/** Id konkursu, którym jest ta walka. */
export const idWalki = (id, walka) => id.slice(3) + "-" + walka;
export const minutyWalki = w => Math.round((w.termin.do - w.termin.od) / MIN);

/* ─ porządkowanie danych z bazy ─ */

const tekst = (v, n) => typeof v === "string" ? v.slice(0, n) : "", obiekt = v => v && typeof v === "object" && !Array.isArray(v) ? v : {}, liczba = v => Number.isFinite(v) ? v : 0;
/** Mistrzostwa z bazy albo null, gdy brakuje czegoś ważnego. */
export function czysteMistrzostwa(id, d){
  if(!czyMistrz(id) || !d || !ligaOf(d.liga)) return null;
  const karty = (Array.isArray(d.karty) ? d.karty : []).filter(x => x && typeof x.id === "string").slice(0, M.MAX_OSOB).map(x => czystaKarta(x.id, x));
  if(karty.length < M.MIN_OSOB) return null;
  const walki = M.drabinka(karty.length), terminy = {}, wyniki = {}, ile = {};
  for(const w of walki){
    const t = obiekt(d.terminy)[w.id], r = obiekt(d.wyniki)[w.id], i = obiekt(d.ile)[w.id];
    if(t && Number.isFinite(t.od) && t.do > t.od) terminy[w.id] = { od: t.od, do: t.do, etap: w.etap };
    if(i > 0) ile[w.id] = Math.floor(i);
    if(r && (r.kto === "a" || r.kto === "b") && M.SPOSOBY[r.jak]) wyniki[w.id] = { kto: r.kto, jak: r.jak, ms: Math.max(0, liczba(r.ms)), pa: liczba(r.pa), pb: liczba(r.pb), za: liczba(r.za), zb: liczba(r.zb), reczny: r.reczny === true };
  }
  const okna = (Array.isArray(d.okna) ? d.okna : []).filter(o => o && Number.isFinite(o.od) && o.do > o.od).map(o => ({ od: o.od, do: o.do }));
  return {
    id, nazwa: tekst(d.nazwa, 80).trim() || "Mistrzostwa", liga: d.liga, opis: tekst(d.opis, 600), utworzono: liczba(d.utworzono), wersja: liczba(d.wersja), n: karty.length, karty, walki, okna, terminy, ile, wyniki,
    minuty: { ...M.MINUTY, ...Object.fromEntries(Object.entries(obiekt(d.minuty)).filter(([, v]) => v >= 5 && v <= 240)) }, tryb: M.TRYBY.some(t => t.id === d.tryb) ? d.tryb : "auto",
    stale: Object.fromEntries(Object.entries(obiekt(d.stale)).filter(([, v]) => Number.isFinite(v)))
  };
}

/* ─ stan w chwili t ─ */

/** Wszystko, co wiadomo w chwili t. dok = Map(id walki → Map(id karty → dokument z wynikami)) dla tych walk, które już wczytaliśmy.
    Walki dostają termin i stan: "przed" | "trwa" (także wtedy, gdy czekamy na werdykt) | "koniec" | "wolny" (nikt nie walczy). */
export function chwila(Z, t = teraz(), dok = new Map()){
  const m = M.obsadz(Z.walki, Z.n, Z.wyniki);
  for(const w of m.values()){
    w.termin = Z.terminy[w.id] || null;
    w.stan = w.wolny || w.brak || w.za === 0 || w.zb === 0 ? "wolny" : w.kto ? "koniec" : w.za && w.zb && w.termin && w.termin.od <= t ? "trwa" : "przed";
  }
  const lista = [...m.values()].filter(w => w.stan !== "wolny" && w.termin).sort((a, b) => a.termin.od - b.termin.od), kon = w => w.termin.od + w.wynik.ms, po = lista.filter(w => w.stan === "koniec");
  return {
    ...Z, t, m, dok, lista, trwa: lista.filter(w => w.stan === "trwa"), nastepna: lista.find(w => w.stan === "przed"), ostatnia: po.sort((a, b) => kon(b) - kon(a))[0],
    koniec: lista.length > 0 && lista.every(w => w.stan === "koniec"), zaw: nr => ({ ...Z.karty[nr - 1], nr }), nick: nr => nr ? Z.karty[nr - 1].nick : "", zadania: new Map()
  };
}
/** "przed" → "trwa" (zaczęła się pierwsza walka) → "koniec" (znane są wszystkie medale) */
export const fazaMistrzostw = S => S.koniec ? "koniec" : S.lista.some(w => w.termin.od <= S.t) ? "trwa" : "przed";

/* zgłoszenia jednej strony: { t (ms od początku walki), k, p, nr } od najstarszego; błąd kompilacji nie jest próbą, więc nie chroni przed walkowerem */
function zglStrony(S, w, s){
  const d = S.dok.get(w.id), x = d && d.get(S.karty[w["z" + s] - 1].id), kon = w.termin.do + DOGRYWKA_MS;
  return Object.entries(obiekt(x && x.zgl)).filter(([, z]) => z && typeof z.k === "string" && z.w !== "CE" && z.t >= w.termin.od && z.t <= kon)
    .map(([nr, z]) => ({ nr, k: z.k, t: z.t - w.termin.od, p: Math.max(0, Math.min(100, Math.floor(Number(z.p) || 0))), w: WERDYKTY[z.w] ? z.w : "WA" })).sort((a, b) => a.t - b.t);
}
/* kiedy wysłano to, co jeszcze czeka na ocenę (ms od początku walki) */
function czekaStrony(S, w, s, t){
  const d = S.dok.get(w.id), x = d && d.get(S.karty[w["z" + s] - 1].id), zgl = obiekt(x && x.zgl);
  return Object.entries(obiekt(x && x.czeka)).filter(([nr, c]) => c && !zgl[nr] && c.t >= w.termin.od && t - c.t < OCENA_MS).map(([, c]) => c.t - w.termin.od);
}
/** Co się dzieje w trwającej walce: { wynik (werdykt, który można już zapisać, albo null), konczy (ms od początku, do kiedy przyjmujemy zgłoszenia), dogrywka, czeka (po czasie, ale coś się jeszcze ocenia) } */
export function ocen(S, w, t = S.t){
  const czas = w.termin.do - w.termin.od, ms = t - w.termin.od, strona = s => ({ nr: w["z" + s], zgl: zglStrony(S, w, s) });
  const x = M.werdykt(strona("a"), strona("b"), { ms, minuty: czas / MIN, zadan: S.ile[w.id] || 1 });
  if(!x) return { wynik: null, konczy: czas, dogrywka: false, czeka: false };
  const czekaja = [...czekaStrony(S, w, "a", t), ...czekaStrony(S, w, "b", t)], dogrywka = { wynik: null, konczy: czas + DOGRYWKA_MS, dogrywka: true };
  if(x.dogrywka) return { ...dogrywka, czeka: czekaja.some(c => c <= czas) };
  const czeka = czekaja.some(c => c <= x.ms);
  /* nikt nie ma punktów, a ostatnie zgłoszenie jest jeszcze oceniane: może być dogrywka, więc nie zamykamy walki */
  if(!x.pa && !x.pb && ms < czas + DOGRYWKA_MS && (czeka || ms < czas + KARENCJA_MS)) return { ...dogrywka, czeka: true };
  const pewny = !czeka && ms >= x.ms + KARENCJA_MS;
  return { wynik: pewny ? x : null, konczy: x.ms, dogrywka: x.ms > czas, czeka: !pewny };
}
/** Punkty obu stron: { ms, min (długość walki), dogrywka, czeka, zostalo, a, b, zgl: { a, b } } */
export function przebieg(S, w, t = S.t){
  const min = minutyWalki(w), czas = min * MIN;
  if(w.stan === "przed" || !w.za || !w.zb) return { ms: 0, min, dogrywka: false, czeka: false, zostalo: czas, a: M.stanStrony(w.za, [], 0, 1), b: M.stanStrony(w.zb, [], 0, 1), zgl: { a: [], b: [] } };
  const o = w.wynik ? { konczy: w.wynik.ms, dogrywka: w.wynik.ms > czas, czeka: false } : ocen(S, w, t), ms = Math.max(0, Math.min(t - w.termin.od, o.konczy)), zgl = { a: zglStrony(S, w, "a").filter(z => z.t <= ms), b: zglStrony(S, w, "b").filter(z => z.t <= ms) };
  const a = M.stanStrony(w.za, zgl.a, ms, S.ile[w.id] || 1), b = M.stanStrony(w.zb, zgl.b, ms, S.ile[w.id] || 1);
  if(w.wynik){ a.suma = w.wynik.pa; b.suma = w.wynik.pb; }            // zgłoszenia dawnej walki mogą być jeszcze niewczytane
  return { ms, min, dogrywka: o.dogrywka, czeka: o.czeka, zostalo: Math.max(0, (o.dogrywka ? czas + DOGRYWKA_MS : czas) - ms), a, b, zgl };
}
/** Zadania walki do pokazania: [{ k, lit, nazwa }]. Przed startem i zanim się wczytają same litery. */
export const literyWalki = (S, w) => S.zadania.get(w.id) || Array.from({ length: S.ile[w.id] || 1 }, (_, i) => ({ k: "", lit: String.fromCharCode(65 + i), nazwa: "" }));

/* ─ zapis wyniku ─ */

async function zapiszWynik(id, walka){
  return runTransaction(db, async tr => {
    const r = mistrzostwaRef(id), Z = czysteMistrzostwa(id, (await tr.get(r)).data());
    if(!Z) return;
    const S = chwila(Z), w = S.m.get(walka), k = idWalki(id, walka);
    if(!w || w.stan !== "trwa") return;                                 // ktoś był szybszy
    const ludzie = [w.za, w.zb].map(nr => S.zaw(nr).id), d = [];
    for(const kto of ludzie) d.push((await tr.get(wynikRef(k, kto))).data());
    S.dok.set(walka, new Map(ludzie.map((kto, i) => [kto, d[i]])));
    const x = ocen(S, w).wynik;
    if(x) tr.set(r, { wyniki: { [walka]: { kto: x.kto, jak: x.jak, ms: x.ms, pa: x.pa, pb: x.pb, za: w.za, zb: w.zb, t: teraz(), reczny: false } } }, { merge: true });
  });
}

/* ─ na żywo ─ */

/** Prowadzi mistrzostwa: słucha bazy, liczy stan i rozlicza skończone walki.
    zmiana(S) = coś się zmieniło (S = null: takich mistrzostw nie ma), blad(e) = nie udało się połączyć, bezZdjec(karty) = czyje zdjęcia wolno pokazać, ja = id mojej karty (walczący zapisuje wynik pierwszy).
    Zwraca { S(), ogladaj(id walki): wczytuje jej zgłoszenia także po walce, zamknij() }. */
export function prowadz(id, { zmiana, blad = console.error, bezZdjec = l => l, ja = "" }){
  let Z = null, S = null, wszystko = false, zywe = new Map(), liga = "", odlaczKarty = null, ogladana = "", podpis = "", zamkniete = false;
  const dok = new Map(), sluchane = new Map(), zadania = new Map(), pytane = new Set(), proby = new Map(), odlacz = [];
  const zdjecie = x => { const y = zywe.get(x.id), albo = co => x[co].length || !y ? x[co] : y[co]; return { ...x, odznaki: albo("odznaki"), staty: albo("staty"), baner: y ? y.baner : "", film: y ? y.film : "", tlo: y ? y.tlo : "" }; };

  function sluchaj(w){
    if(sluchane.has(w.id)) return;
    sluchane.set(w.id, onSnapshot(wynikiCol(idWalki(id, w.id)), s => { dok.set(w.id, new Map(s.docs.map(d => [d.id, d.data()]))); licz(true); }, e => { sluchane.delete(w.id); console.error("Zgłoszenia walki:", e); }));
  }
  function poznajZadania(w){                                              // dopiero po starcie, tak jak w rundzie
    if(pytane.has(w.id)) return;
    pytane.add(w.id);
    wczytajZadania(idWalki(id, w.id)).then(l => { zadania.set(w.id, l.map(z => ({ k: z.k, lit: z.lit, nazwa: z.nazwa }))); licz(true); }, e => { console.error("Zadania walki:", e); setTimeout(() => pytane.delete(w.id), 5000); });
  }
  function licz(naPewno = false){
    if(!Z || zamkniete) return;
    S = chwila(Z, teraz(), dok);
    S.zadania = zadania;
    S.zaw = nr => ({ ...zdjecie(Z.karty[nr - 1]), nr });
    for(const w of S.lista) if(w.stan === "trwa" || w.stan === "koniec" && w.id === ogladana){ sluchaj(w); poznajZadania(w); }
    const p = S.lista.map(w => w.id + w.stan).join();                    // walka właśnie się zaczęła
    if(naPewno || p !== podpis){ podpis = p; zmiana(S); }
    if(zegarPewny()) for(const w of S.trwa) if(dok.has(w.id) && ocen(S, w).wynik) rozlicz(w);
  }
  function rozlicz(w){
    if(teraz() < (proby.get(w.id) || 0)) return;
    const moja = [w.za, w.zb].some(nr => S.zaw(nr).id === ja), stara = teraz() - w.termin.do > 1200000, za = moja || stara ? 0 : 500 + Math.random() * 3000;
    proby.set(w.id, teraz() + za + 6000);
    setTimeout(() => { if(!zamkniete && S.m.get(w.id).stan === "trwa") zapiszWynik(id, w.id).catch(e => console.warn("Wynik walki:", e)); }, za);
  }
  odlacz.push(onSnapshot(mistrzostwaRef(id), s => {
    if(!s.exists() && s.metadata && s.metadata.fromCache) return;        // pamięć przeglądarki jeszcze ich nie zna
    Z = czysteMistrzostwa(id, s.data());
    if(!Z) return zmiana(null);
    if(Z.liga !== liga){
      liga = Z.liga;
      if(odlaczKarty) odlaczKarty();
      odlaczKarty = onSnapshot(kartyLigiCol(liga), s => { zywe = new Map(zTlami(bezZdjec(ranking(s.docs)), s.docs).map(x => [x.id, x])); licz(true); }, e => console.warn("Karty:", e));
    }
    licz(true);
  }, e => { if(!Z) blad(e); else console.error(e); }));
  const zegar = setInterval(licz, 1000);
  return {
    S: () => S,
    ogladaj(w){ if(ogladana !== w){ ogladana = w; licz(); } },
    zamknij(){ zamkniete = true; clearInterval(zegar); odlacz.forEach(f => f()); sluchane.forEach(f => f()); if(odlaczKarty) odlaczKarty(); }
  };
}
