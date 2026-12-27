/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — mistrzostwa ligi: drabinka 1 na 1 z barażami jak w judo, werdykt walki i terminarz

   Same obliczenia, bez bazy i bez strony, więc ten plik działa też w Node (testy: liga/mistrzostwa.test.mjs).

   DRABINKA. Zawodnicy stają według rozstawienia (najwyższy rating = 1), najlepsi trafiają na siebie najpóźniej, a gdy osób
   nie jest 4, 8, 16 albo 32, najwyżej rozstawieni mają w pierwszej rundzie wolny los.
   BARAŻE. Kto przegrał, wraca do gry, jeżeli ten, kto go pokonał, wygra swoją następną walkę. Dlatego każda walka od drugiej rundy
   do półfinału wpuszcza do baraży jedną osobę: tę, którą jej zwycięzca pokonał rundę wcześniej. Porażka w barażach kończy udział.
   Przegrani półfinałów idą od razu do walk o brąz, a tam czeka na nich zwycięzca baraży z przeciwnej połowy, więc brązowe medale są dwa.
   Połowy krzyżują się tak, żeby nikt nie trafił drugi raz na tę samą osobę (sprawdzone dla każdej liczby osób do 32; przy większej drabince ten układ tego nie zapewnia).

   walka = { id, tor: "glowny"|"baraz", etap, runda (od 0 w swoim torze), nr (od 0 w rundzie), polowa: 0|1|null, a: źródło, b: źródło }
   źródło = { r: numer rozstawienia } | { z: id walki } (zwycięzca) | { p: id walki } (przegrany) | { q: id walki } (kogo pokonał jej zwycięzca rundę wcześniej)
   ══════════════════════════════════════════════════════════════════ */

export const MIN_OSOB = 4, MAX_OSOB = 32;
export const ETAPY = {
  "1/16": "1/16 finału", "1/8": "1/8 finału", "1/4": "Ćwierćfinał", "1/2": "Półfinał", final: "Finał", baraz: "Baraż", braz: "Walka o brąz"
};
export const MINUTY = { "1/16": 30, "1/8": 40, "1/4": 50, "1/2": 60, baraz: 40, braz: 60, final: 90 };
const GLOWNE = ["final", "1/2", "1/4", "1/8", "1/16"];

/** Kolejność rozstawionych w pierwszej rundzie: 8 osób → 1 8 5 4 3 6 7 2 (1 i 2 spotkają się dopiero w finale). */
export function rozstaw(m){
  let l = [1];
  while(l.length < m){ const s = l.length * 2 + 1; l = l.flatMap((x, i) => i % 2 ? [s - x, x] : [x, s - x]); }
  return l;
}

/** Wszystkie walki dla n osób, w kolejności, w której mogą się odbywać. */
export function drabinka(n){
  if(!(n >= MIN_OSOB && n <= MAX_OSOB)) throw new RangeError(`Mistrzostwa są dla ${MIN_OSOB}–${MAX_OSOB} osób.`);
  const k = Math.ceil(Math.log2(n)), m = 2 ** k, l = [], los = rozstaw(m), id = (r, i) => `g${r}-${i}`;
  for(let r = 0; r < k; r++) for(let i = 0; i < m >> r + 1; i++) l.push({
    id: id(r, i), tor: "glowny", etap: GLOWNE[k - 1 - r], runda: r, nr: i, polowa: r === k - 1 ? null : i < m >> r + 2 ? 0 : 1,
    a: r ? { z: id(r - 1, 2 * i) } : { r: los[2 * i] }, b: r ? { z: id(r - 1, 2 * i + 1) } : { r: los[2 * i + 1] }
  });
  const sf = h => id(k - 2, h);
  if(k === 2) l.push({ id: "br-0", tor: "baraz", etap: "braz", runda: 0, nr: 0, polowa: null, a: { p: sf(0) }, b: { p: sf(1) } });
  else{
    /* wpuszczeni do baraży przez walki rundy r (od 1) w połowie h; przy 32 osobach przegrani z ćwierćfinałów przechodzą do drugiej połowy, bo w swojej mogliby trafić na kogoś, kogo już pokonali */
    const zRundy = (r, h) => {
      const ile = m >> r + 2, h2 = k === 5 && r === k - 2 ? 1 - h : h;
      return Array.from({ length: ile }, (_, i) => ({ q: id(r, h2 * ile + i) }));
    };
    const wPolowie = [0, 1].map(h => {
      let teraz = zRundy(1, h), runda = 0;
      const wynik = [], dodaj = pary => { teraz = pary.map(([a, b], i) => { const w = { id: `b${runda}-${h * pary.length + i}`, tor: "baraz", etap: "baraz", runda, nr: h * pary.length + i, polowa: h, a, b }; wynik.push(w); return { z: w.id }; }); runda++; };
      for(let r = 2; r <= k - 2; r++){
        dodaj(Array.from({ length: teraz.length / 2 }, (_, i) => [teraz[2 * i], teraz[2 * i + 1]]));
        const nowi = zRundy(r, h); dodaj(teraz.map((x, i) => [x, nowi[i]]));
      }
      wynik.push({ id: `br-${h}`, tor: "baraz", etap: "braz", runda, nr: h, polowa: h, a: teraz[0], b: { p: sf(1 - h) } });
      return wynik;
    });
    l.push(...wPolowie.flat().sort((x, y) => x.runda - y.runda || x.nr - y.nr));
  }
  return oznaczWolne(l, n);
}
/* pewna = odbędzie się na pewno; bez "pewna" i bez "brak" zależy to od wyników (ktoś mógł mieć wolny los); brak = nie odbędzie się nigdy */
function oznaczWolne(l, n){
  const w = new Map(l.map(x => [x.id, x]));
  const zr = s => {                                                        // [czy może być puste, czy zawsze jest puste]
    if(s.r) return [s.r > n, s.r > n];
    const f = w.get(s.z || s.p || s.q);
    if(s.z){ const [a, b] = [zr(f.a), zr(f.b)]; return [a[0] && b[0], a[1] && b[1]]; }
    if(s.p){ const [a, b] = [zr(f.a), zr(f.b)]; return [a[0] || b[0], a[1] || b[1]]; }
    const [a, b] = [zr({ p: f.a.z }), zr({ p: f.b.z })]; return [a[0] || b[0], a[1] && b[1]];
  };
  for(const x of l){ const a = zr(x.a), b = zr(x.b); x.pewna = !a[0] && !b[0]; x.brak = a[1] || b[1]; }
  return l;
}

/** Od których walk zależy skład tej walki. */
export const poprzednie = w => [w.a, w.b].map(s => s.z || s.p || s.q).filter(Boolean);

/* ─ werdykt ─ */

export const SPOSOBY = {
  ippon: { nazwa: "Ippon", opis: "komplet punktów przed czasem" },
  punkty: { nazwa: "Na punkty", opis: "więcej punktów po czasie walki" },
  czas: { nazwa: "Szybszy", opis: "tyle samo punktów, ale zdobytych wcześniej" },
  zloty: { nazwa: "Złoty punkt", opis: "pierwsze punkty w dogrywce" },
  walkower: { nazwa: "Walkower", opis: "przeciwnik niczego nie wysłał" },
  rozstawienie: { nazwa: "Wyższe rozstawienie", opis: "dogrywka bez punktów" },
  decyzja: { nazwa: "Decyzja sędziego", opis: "wynik ustalił organizator" }
};
export const DOGRYWKA = 10;
const MIN = 60000;
/** Stan jednej strony walki po ms od początku. zgl = [{ t (ms od początku walki), k (zadanie), p (punkty 0–100) }] od najstarszego, zadan = ile zadań ma walka.
    { nr, suma, t (kiedy ostatnia poprawa), pierwsze (kiedy pierwsze punkty), komplet (kiedy komplet punktów), wyslal, pola: { <zadanie>: { p, proby } } }; 0 = jeszcze nie */
export function stanStrony(nr, zgl, ms, zadan){
  const s = { nr, suma: 0, t: 0, pierwsze: 0, komplet: 0, wyslal: false, pola: {} };
  for(const z of zgl){
    if(z.t > ms) continue;
    const x = s.pola[z.k] ||= { p: 0, proby: 0 }; x.proby++; s.wyslal = true;
    if(z.p > x.p){ s.suma += z.p - x.p; x.p = z.p; s.t = z.t; s.pierwsze ||= z.t; if(s.suma === zadan * 100) s.komplet ||= z.t; }
  }
  return s;
}
/** Wynik walki albo null, gdy jeszcze trwa; { dogrywka: true }, gdy po czasie jest 0:0 i czekamy na pierwsze punkty.
    a, b = { nr (rozstawienie), zgl }, ms = ile minęło od początku walki. Zwraca { kto: "a"|"b", jak, ms (kiedy walka się skończyła), pa, pb }.
    Punkty zdobyte po czasie liczą się tylko w dogrywce. */
export function werdykt(a, b, { ms, minuty, zadan, dogrywka = DOGRYWKA }){
  const czas = minuty * MIN, stan = do_ => [stanStrony(a.nr, a.zgl, do_, zadan), stanStrony(b.nr, b.zgl, do_, zadan)], [x, y] = stan(Math.min(ms, czas));
  const lepszy = (p, q) => p < q ? "a" : "b", kiedys = t => t > 0 ? t : Infinity, wynik = (kto, jak, kiedy, l = [x, y]) => ({ kto, jak, ms: kiedy, pa: l[0].suma, pb: l[1].suma });
  if(x.komplet || y.komplet){ const t = Math.min(kiedys(x.komplet), kiedys(y.komplet)); return wynik(kiedys(x.komplet) === kiedys(y.komplet) ? lepszy(a.nr, b.nr) : lepszy(kiedys(x.komplet), kiedys(y.komplet)), "ippon", t, stan(t)); }
  if(ms < czas) return null;
  if(x.suma !== y.suma) return wynik(x.suma > y.suma ? "a" : "b", "punkty", czas);
  if(x.suma) return wynik(x.t !== y.t ? lepszy(x.t, y.t) : lepszy(a.nr, b.nr), "czas", czas);
  if(x.wyslal !== y.wyslal) return wynik(x.wyslal ? "a" : "b", "walkower", czas);
  const l = stan(Math.min(ms, czas + dogrywka * MIN)), [p, q] = l.map(z => kiedys(z.pierwsze));
  if(p !== q) return wynik(lepszy(p, q), "zloty", Math.min(p, q), stan(Math.min(p, q)));
  return ms < czas + dogrywka * MIN ? { dogrywka: true } : wynik(lepszy(a.nr, b.nr), "rozstawienie", czas + dogrywka * MIN);
}

/** Skład wszystkich walk po znanych wynikach. n = liczba osób, wyniki = { <id walki>: { kto: "a"|"b", … } }; wynik z polami za i zb liczy się tylko dla tej pary,
    więc gdy admin poprawi wcześniejszą walkę i zmieni się skład następnej, jej dawny wynik przestaje obowiązywać.
    Zwraca Map(id → { ...walka, za, zb, wynik, wolny }), gdzie za i zb to numer rozstawienia, 0 = nikt (wolny los), null = jeszcze nie wiadomo. */
export function obsadz(walki, n, wyniki){
  const m = new Map(), wygral = w => !w.kto ? null : w["z" + w.kto], przegral = w => !w.kto ? null : w["z" + (w.kto === "a" ? "b" : "a")];
  const kto = s => {
    if(s.r) return s.r <= n ? s.r : 0;
    const w = m.get(s.z || s.p || s.q);
    if(s.z) return wygral(w);
    if(s.p) return przegral(w);
    return w.kto ? przegral(m.get(w[w.kto].z)) : null;                       // kogo pokonał rundę wcześniej zwycięzca tej walki
  };
  for(const x of walki){
    const w = { ...x, za: kto(x.a), zb: kto(x.b), wynik: null, kto: "", wolny: false };
    if(w.za === 0 || w.zb === 0){ if(w.za !== null && w.zb !== null || x.brak){ w.wolny = true; w.kto = w.za ? "a" : w.zb ? "b" : w.za === null ? "" : "a"; } }
    else if(w.za && w.zb && taPara(wyniki[x.id], w)){ w.wynik = wyniki[x.id]; w.kto = w.wynik.kto; }
    m.set(x.id, w);
  }
  return m;
}
const taPara = (r, w) => r && (r.za === undefined || r.za === w.za && r.zb === w.zb);
/** Medale po ostatnich walkach: { zloto, srebro, braz: [nr, nr] }; 0 = jeszcze nie wiadomo. */
export function medale(m){
  const l = [...m.values()], f = l.find(w => w.etap === "final"), z = w => w.kto ? w["z" + w.kto] || 0 : 0, p = w => w.kto ? w["z" + (w.kto === "a" ? "b" : "a")] || 0 : 0;
  return { zloto: z(f), srebro: p(f), braz: l.filter(w => w.etap === "braz").map(z) };
}
/** Walki jednej osoby po kolei; stan: "gra" | "czeka" (na baraże zależne od innej walki) | "odpada" | "medal". */
export function droga(m, nr){
  const l = [...m.values()].filter(w => !w.wolny && (w.za === nr || w.zb === nr)), o = l[l.length - 1];
  if(!o || !o.kto) return { walki: l, stan: "gra" };
  if(o["z" + o.kto] === nr) return { walki: l, stan: ["final", "braz"].includes(o.etap) ? "medal" : "gra" };
  if(o.etap === "final") return { walki: l, stan: "medal" };
  if(o.tor === "baraz") return { walki: l, stan: "odpada" };
  if(o.etap === "1/2") return { walki: l, stan: "gra" };
  const dalej = [...m.values()].find(w => w.tor === "glowny" && (w.a.z === o.id || w.b.z === o.id));          // walka, którą musi teraz wygrać nasz pogromca
  return { walki: l, stan: dalej.kto ? "odpada" : "czeka", zalezyOd: dalej.id };                              // gdyby pogromca wygrał, następna walka byłaby już na liście
}

/* ─ terminarz ─
   Walka trwa tyle minut, ile ustawił admin dla jej etapu. Zawodnik ma przerwę między swoimi walkami, a widz ma zobaczyć jak najwięcej walk w całości,
   więc terminy układamy od takiego ustawienia, w którym nic się nie nakłada, i zagęszczamy tylko wtedy, gdy walki nie mieszczą się w podanych godzinach. */

const KROK = 5;
/** Od najwygodniejszego dla widza. naraz = ile walk może trwać jednocześnie, zakladka = jaka część krótszej walki może się pokrywać z inną, koniec = co najmniej tyle minut między końcówkami. */
export const TRYBY = [
  { id: "kolejno", nazwa: "Po kolei", opis: "Zawsze trwa tylko jedna walka.", naraz: 1, zakladka: 0, koniec: 0 },
  { id: "zakladka", nazwa: "Na zakładkę", opis: "Następna walka zaczyna się, zanim skończy się poprzednia, ale każda końcówka jest osobno.", naraz: 2, zakladka: .5, koniec: 15 },
  { id: "rownolegle", nazwa: "Równolegle", opis: "Do trzech walk naraz. Półfinały, brąz i finał są osobno.", naraz: 3, zakladka: 1, koniec: 0 }
];
const OSOBNO = new Set(["1/2", "braz", "final"]);                            // tych walk nigdy z niczym nie nakładamy sami
const wspolne = (x, y) => Math.max(0, Math.min(x.do, y.do) - Math.max(x.od, y.od));

/** Kolejność wołania walk: rundami, baraże wtedy, gdy znany jest ich skład, na końcu walki o brąz i finał. */
function kolejnosc(walki){
  const m = new Map(walki.map(w => [w.id, w])), g = new Map(), glebokosc = w => { if(!g.has(w.id)) g.set(w.id, Math.max(0, ...poprzednie(w).map(p => 1 + glebokosc(m.get(p))))); return g.get(w.id); };
  const klucz = w => w.etap === "final" ? 1e6 : w.etap === "braz" ? 1e5 : glebokosc(w) * 10 + (w.tor === "baraz" ? 0 : 5);
  return [...walki].filter(w => !w.brak).sort((a, b) => klucz(a) - klucz(b) || a.nr - b.nr);
}
/** okna = [{ od, do }] (ms) rosnąco, minuty = { etap: min, <id walki>: min } (długość jednej walki jest ważniejsza niż długość jej etapu), stale = { id: początek w ms } (admin ustawił ręcznie), przerwa = min między walkami jedna po drugiej, odpoczynek = min przerwy zawodnika.
    Zwraca { terminy: { id: { od, do } }, bez: [id walk, które się nie zmieściły] }. */
export function ulozTerminarz(walki, { okna, minuty = MINUTY, tryb = TRYBY[0], stale = {}, przerwa = 10, odpoczynek = 20 }){
  const l = kolejnosc(walki), terminy = {}, bez = [], dl = w => (minuty[w.id] ?? minuty[w.etap]) * MIN;
  for(const w of l) if(Number.isFinite(stale[w.id])) terminy[w.id] = { od: stale[w.id], do: stale[w.id] + dl(w), etap: w.etap };
  for(const w of l){
    if(terminy[w.id]) continue;
    const po = poprzednie(w).filter(p => walki.some(x => x.id === p && !x.brak)), d = dl(w);
    if(po.some(p => !terminy[p])){ bez.push(w.id); continue; }
    const gotowa = Math.max(0, ...po.map(p => terminy[p].do + odpoczynek * MIN)), zajete = Object.values(terminy);
    /* ustawione ręcznie dalsze walki muszą zdążyć po tej */
    const przed = Math.min(Infinity, ...l.filter(x => terminy[x.id] && poprzednie(x).includes(w.id)).map(x => terminy[x.id].od - odpoczynek * MIN));
    const pasuje = od => {
      const t = { od, do: od + d }; let naraz = 1;
      for(const z of zajete){
        const osobno = tryb.naraz === 1 || OSOBNO.has(w.etap) || OSOBNO.has(z.etap);
        if(osobno){ if(t.od < z.do + przerwa * MIN && z.od < t.do + przerwa * MIN) return false; continue; }
        const x = wspolne(t, z);
        if(x > tryb.zakladka * Math.min(d, z.do - z.od) || Math.abs(z.do - t.do) < tryb.koniec * MIN) return false;
        if(x) naraz++;
      }
      return naraz <= tryb.naraz;
    };
    let znal = 0;
    for(const o of okna){ for(let t = Math.max(o.od, Math.ceil(gotowa / (KROK * MIN)) * KROK * MIN); t + d <= Math.min(o.do, przed); t += KROK * MIN) if(pasuje(t)){ znal = t; break; } if(znal) break; }
    if(znal) terminy[w.id] = { od: znal, do: znal + d, etap: w.etap }; else bez.push(w.id);
  }
  return { terminy, bez, tryb: tryb.id };
}
/** Najwygodniejszy dla widzów tryb, w którym mieszczą się wszystkie walki; jeśli żaden, to ten, w którym mieści się najwięcej. */
export function dobierzTerminarz(walki, opcje){
  let naj = null;
  for(const tryb of TRYBY){ const p = ulozTerminarz(walki, { ...opcje, tryb }); if(!p.bez.length) return p; if(!naj || p.bez.length < naj.bez.length) naj = p; }
  return naj;
}
/** Ile z tego obejrzy widz: { walk, wCalosci (najwięcej walk, które jedna osoba może zobaczyć od początku do końca), naraz (najwięcej jednocześnie), wspolne (min, gdy trwa więcej niż jedna), od, do } */
export function ocenTerminarz(terminy){
  const l = Object.values(terminy).sort((a, b) => a.do - b.do), zd = l.flatMap(x => [[x.od, 1], [x.do, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let wCalosci = 0, wolny = -Infinity, ile = 0, naraz = 0, wsp = 0, bylo = 0;
  for(const x of l) if(x.od >= wolny){ wCalosci++; wolny = x.do; }
  for(const [t, d] of zd){ if(ile > 1) wsp += t - bylo; ile += d; naraz = Math.max(naraz, ile); bylo = t; }
  return { walk: l.length, wCalosci, naraz, wspolne: Math.round(wsp / MIN), od: Math.min(...l.map(x => x.od)), do: Math.max(...l.map(x => x.do)) };
}
/** Co jest nie tak z terminami po zmianach admina: { id, typ: "kolejnosc" (za wcześnie: skład jeszcze nieznany albo zawodnik bez przerwy) | "zakladka", z: id drugiej walki, min } */
export function konflikty(walki, terminy, { odpoczynek = 20 } = {}){
  const l = walki.filter(w => terminy[w.id]), k = [];
  for(const w of l) for(const p of poprzednie(w)) if(terminy[p] && terminy[w.id].od < terminy[p].do + odpoczynek * MIN)
    k.push({ id: w.id, typ: "kolejnosc", z: p, min: Math.round((terminy[p].do + odpoczynek * MIN - terminy[w.id].od) / MIN) });
  l.forEach((w, i) => l.slice(i + 1).forEach(v => { const x = wspolne(terminy[w.id], terminy[v.id]); if(x) k.push({ id: w.id, typ: "zakladka", z: v.id, min: Math.round(x / MIN) }); }));
  return k;
}
