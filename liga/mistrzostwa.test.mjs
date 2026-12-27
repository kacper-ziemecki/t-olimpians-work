/* node liga/mistrzostwa.test.mjs — drabinka, baraże, werdykt i terminarz mistrzostw (liga/mistrzostwa.js) */
import assert from "node:assert/strict";
import { drabinka, rozstaw, obsadz, medale, droga, werdykt, poprzednie, ulozTerminarz, dobierzTerminarz, ocenTerminarz, konflikty, TRYBY, MINUTY } from "./mistrzostwa.js";

let ziarno = 7; const los = () => (ziarno = ziarno * 16807 % 2147483647) / 2147483647;
const rozegraj = (walki, n, kto = () => los() < .5 ? "a" : "b") => { const wyniki = {}; for(const x of walki){ const w = obsadz(walki, n, wyniki).get(x.id); if(!w.wolny && w.za && w.zb) wyniki[x.id] = { kto: kto(w) }; } return wyniki; };

assert.deepEqual(rozstaw(8), [1, 8, 5, 4, 3, 6, 7, 2]);
for(const [n, ile] of [[4, 4], [8, 9], [16, 21], [32, 45]]) assert.equal(drabinka(n).length, ile, `liczba walk dla ${n}`);

for(let n = 4; n <= 32; n++){
  const walki = drabinka(n), miejsce = new Map(walki.map((w, i) => [w.id, i]));
  for(const w of walki) for(const p of poprzednie(w)) assert(miejsce.get(p) < miejsce.get(w.id), "walka stoi po tych, od których zależy");
  for(let proba = 0; proba < 200; proba++){
    const wyniki = rozegraj(walki, n), m = obsadz(walki, n, wyniki), spotkania = new Set(), porazki = new Map();
    for(const w of m.values()){
      assert(w.wolny || w.kto, `n=${n} ${w.id}: każda walka ma wynik albo wolny los`);
      if(w.wolny){ assert(!walki.find(x => x.id === w.id).pewna); continue; }
      assert(!w.brak); const para = [w.za, w.zb].sort((x, y) => x - y).join("-");
      assert(!spotkania.has(para), `n=${n}: ${para} spotykają się drugi raz w ${w.id}`); spotkania.add(para);
      const p = w["z" + (w.kto === "a" ? "b" : "a")]; porazki.set(p, [...(porazki.get(p) || []), w]);
    }
    /* zasada baraży: po porażce w torze głównym (przed półfinałem) wraca dokładnie ten, kogo pogromca wygrał następną walkę */
    for(const w of m.values()) if(w.tor === "glowny" && !w.wolny && !["1/2", "final"].includes(w.etap)){
      const p = w["z" + (w.kto === "a" ? "b" : "a")], z = w["z" + w.kto], nast = [...m.values()].find(x => x.a.z === w.id || x.b.z === w.id);
      const wrocil = [...m.values()].some(x => x.tor === "baraz" && (x.za === p || x.zb === p));
      assert.equal(wrocil, nast["z" + nast.kto] === z, `n=${n} ${w.id}: baraże po wygranej pogromcy`);
      if(!wrocil) assert.equal(droga(m, p).stan, "odpada");
    }
    for(const l of porazki.values()) assert(l.length <= 2);
    const md = medale(m); assert(md.zloto && md.srebro && md.braz.every(Boolean)); assert.equal(new Set([md.zloto, md.srebro, ...md.braz]).size, 2 + md.braz.length);
  }
}
/* w trakcie: przegrany czeka na wynik swojego pogromcy */
{ const w = drabinka(8), m = obsadz(w, 8, { "g0-0": { kto: "a" } }); assert.equal(droga(m, 8).stan, "czeka"); assert.equal(droga(m, 8).zalezyOd, "g1-0"); assert.equal(droga(m, 1).stan, "gra");
  const m2 = obsadz(w, 8, { "g0-0": { kto: "a" }, "g0-1": { kto: "a" }, "g1-0": { kto: "b" } }); assert.equal(droga(m2, 8).stan, "odpada"); assert.equal(m2.get("br-0").za, 4); }

const M = 60000, w = (za, zb, min, nra = 1, nrb = 2) => werdykt({ nr: nra, zgl: za.map(([t, k, p]) => ({ t: t * M, k, p })) }, { nr: nrb, zgl: zb.map(([t, k, p]) => ({ t: t * M, k, p })) }, { ms: min * M, minuty: 40, zadan: 2 });
assert.equal(w([[1, "A", 50]], [], 5), null);
assert.deepEqual(w([[5, "A", 100], [20, "B", 100]], [[4, "A", 100], [30, "B", 100]], 21), { kto: "a", jak: "ippon", ms: 20 * M, pa: 200, pb: 100 });
assert.deepEqual(w([[9, "A", 60]], [[30, "A", 90]], 40), { kto: "b", jak: "punkty", ms: 40 * M, pa: 60, pb: 90 });
assert.equal(w([[9, "A", 60], [42, "B", 100]], [[30, "A", 90]], 60).kto, "b");                       // punkty po czasie się nie liczą
assert.deepEqual(w([[9, "A", 30], [30, "A", 60]], [[9, "A", 60]], 40), { kto: "b", jak: "czas", ms: 40 * M, pa: 60, pb: 60 });
assert.deepEqual(w([[9, "A", 0]], [[9, "A", 0]], 41), { dogrywka: true });
assert.deepEqual(w([[9, "A", 0]], [[9, "A", 0], [43, "A", 20]], 44), { kto: "b", jak: "zloty", ms: 43 * M, pa: 0, pb: 20 });
assert.equal(w([], [], 50, 3, 2).jak, "rozstawienie"); assert.equal(w([], [], 50, 3, 2).kto, "b"); assert.equal(w([], [[3, "A", 0]], 40).jak, "walkower"); assert.equal(w([], [[3, "A", 0]], 40).kto, "b");

const dzien = (d, a, b) => ({ od: Date.UTC(2027, 0, d, a), do: Date.UTC(2027, 0, d, b) });
for(const n of [4, 5, 8, 11, 16, 24, 32]){
  const walki = drabinka(n), okna = Array.from({ length: 14 }, (_, i) => dzien(2 + i, 9, 21));
  for(const tryb of TRYBY){
    const p = ulozTerminarz(walki, { okna, tryb }), o = ocenTerminarz(p.terminy); assert.equal(p.bez.length, 0);
    assert(!konflikty(walki, p.terminy).some(k => k.typ === "kolejnosc")); assert(o.naraz <= tryb.naraz); if(tryb.naraz === 1){ assert.equal(o.wspolne, 0); assert.equal(o.wCalosci, o.walk); }
    for(const [id, t] of Object.entries(p.terminy)){ assert(okna.some(x => t.od >= x.od && t.do <= x.do)); assert.equal(t.do - t.od, MINUTY[walki.find(w => w.id === id).etap] * M); }
    if(n === 16) console.log(tryb.nazwa, "16 osób:", JSON.stringify({ ...o, od: new Date(o.od).toISOString().slice(5, 16), do: new Date(o.do).toISOString().slice(5, 16) }));
  }
}
/* ręcznie ustawiona walka zostaje na miejscu, a reszta się do niej dopasowuje; ciasne okno zagęszcza terminarz */
{ const walki = drabinka(8), okna = [dzien(2, 9, 21), dzien(3, 9, 21)], stale = { "g2-0": Date.UTC(2027, 0, 3, 18) }, p = ulozTerminarz(walki, { okna, stale }); assert.equal(p.terminy["g2-0"].od, stale["g2-0"]); assert.equal(p.bez.length, 0); assert(!konflikty(walki, p.terminy).length); }
assert.equal(dobierzTerminarz(drabinka(8), { okna: [dzien(2, 9, 21)] }).tryb, "kolejno"); assert.equal(dobierzTerminarz(drabinka(8), { okna: [dzien(2, 10, 18)] }).tryb, "zakladka"); assert(dobierzTerminarz(drabinka(16), { okna: [dzien(2, 9, 12)] }).bez.length > 0);
/* długość jednej walki jest ważniejsza niż długość jej etapu */
{ const p = ulozTerminarz(drabinka(8), { okna: [dzien(2, 9, 21), dzien(3, 9, 21)], minuty: { ...MINUTY, "g0-1": 75 } }); assert.equal(p.terminy["g0-1"].do - p.terminy["g0-1"].od, 75 * M); assert.equal(p.terminy["g0-0"].do - p.terminy["g0-0"].od, MINUTY["1/4"] * M); }
console.log("OK");
