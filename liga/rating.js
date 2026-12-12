/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — rating po konkursie ligi, liczony jak na Codeforces (bez bazy, sama matematyka)

   SIŁA ucznia (niewidoczna) rusza od środka jego ligi: Brąz 250, Srebro 750, Złoto 1250…, żeby rating zgadzał się z pasami lig.
     1. Z sił wszystkich wynika, które miejsce było spodziewane (wygrana z kimś o 400 słabszym ma szansę 10 do 1).
     2. Średnia geometryczna miejsca zdobytego i spodziewanego daje siłę, na jaką uczeń zagrał. Zbliża się do niej o połowę drogi.
     3. Poprawka pilnuje, żeby suma zmian nie przekraczała zera, więc punkty nie biorą się znikąd.

   RATING (widoczny) zaczyna się od zera i przez pierwsze sześć konkursów dogania siłę, tak jak nowe konta na Codeforces.
   Dlatego na początku rośnie prawie zawsze, a dopiero później zwykłe spadki widać wprost.

   Liczy się każdy, kto wysłał choć jedno rozwiązanie, które się skompilowało. Nieobecnym nic się nie zmienia.
   Wpis w historii ucznia: { t, nazwa, po, miejsce, k: id konkursu, sila, baza }, baza = siła, od której zaczynał.
   ══════════════════════════════════════════════════════════════════ */

import { ligaOf } from "/progress-app/baner.js";

const ZOSTAJE = [1, 900 / 1400, 550 / 1400, 300 / 1400, 150 / 1400, 50 / 1400, 0];      // ile bazy jeszcze brakuje po n konkursach

export const MIN_OSOB = 2;
const srodekLigi = liga => (ligaOf(liga) || { od: 0 }).od + 250;
export const czystaHistoria = d => (d && Array.isArray(d.historia) ? d.historia : []).filter(h => h && Number.isFinite(h.po));

/** Co wiemy o uczniu przed konkursem: { sila, baza, n, po }. */
export function przedKonkursem(historia, liga){
  const o = historia[historia.length - 1];
  if(!o) return { sila: srodekLigi(liga), baza: srodekLigi(liga), n: 0, po: 0 };
  if(!Number.isFinite(o.sila)) return { sila: o.po, baza: 0, n: historia.length, po: o.po };      // wpis dodany ręcznie
  return { sila: o.sila, baza: Number(o.baza) || 0, n: historia.length, po: o.po };
}
const widoczny = (sila, baza, n) => Math.max(0, Math.round(sila - baza * ZOSTAJE[Math.min(n, ZOSTAJE.length - 1)]));

const szansa = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));          // że a wygra z b
/** sily = [liczba], miejsca = [miejsce] (remis = to samo) → zmiany siły. */
export function zmianySily(sily, miejsca){
  const n = sily.length;
  const spodziewane = (r, i) => 1 + sily.reduce((s, x, j) => j === i ? s : s + szansa(x, r), 0);
  const d = sily.map((r, i) => {
    const m = miejsca.filter(x => x <= miejsca[i]).length;          // przy remisie liczy się najgorsze z wspólnych miejsc
    const cel = Math.sqrt(m * spodziewane(r, i));
    let a = r - 4000, b = r + 4000;
    for(let k = 0; k < 40; k++){ const s = (a + b) / 2; spodziewane(s, i) < cel ? b = s : a = s; }
    return (a - r) / 2;
  });
  const suma = l => l.reduce((s, x) => s + x, 0), p1 = -suma(d) / n - 1;
  const d1 = d.map(x => x + p1);
  // druga poprawka Codeforces: najsilniejsi razem nie zyskują
  const gora = sily.map((r, i) => i).sort((a, b) => sily[b] - sily[a]).slice(0, Math.min(n, Math.round(4 * Math.sqrt(n))));
  const p2 = Math.min(0, Math.max(-10, -suma(gora.map(i => d1[i])) / gora.length));
  return d1.map(x => x + p2);
}

/** Kto się liczy: wiersze tablicy wyników z choć jednym skompilowanym zgłoszeniem. */
export const zeStartem = tabela => tabela.filter(x => x.pola.some(Boolean));
/** ludzie = [{ id, liga, miejsce, suma, historia }] → [{ id, przed, po, wpis }]; k = konkurs, kiedy = jego koniec. */
export function policzRating(k, kiedy, ludzie){
  const stan = ludzie.map(u => przedKonkursem(u.historia, k.liga)), d = zmianySily(stan.map(s => s.sila), ludzie.map(u => u.miejsce));
  return ludzie.map((u, i) => {
    const s = stan[i], sila = Math.round((s.sila + d[i]) * 10) / 10, po = widoczny(sila, s.baza, s.n + 1);
    return { id: u.id, przed: s.po, po, wpis: { t: kiedy, nazwa: k.nazwa, po, miejsce: u.suma > 0 ? u.miejsce : 0, k: k.id, sila, baza: s.baza } };
  });
}
