// Pomocniki do zadań z lekcji Stringstream.
//
// Wzorcówki w JS muszą robić dokładnie to, co robi strumień w C++: słowa jak z while (ss >> w), pola jak z
// while (getline(ss, pole, sep)) (pusty napis to zero pól, a separator na samym końcu NIE daje pustego pola),
// a „czy to liczba” tak jak t >> x && !(t >> c) (int ma swój zakres, 99999999999 się nie wczyta).
// Do tego losowe odstępy między słowami, polskie nazwy miesięcy i liczby zapisane słowami (bez polskich liter).

const P = require('./bitset-pomoc');

// ---------------------------------------------------------------- strumień w JS
// Słowa jak z while (ss >> w) — tylko spacje i tabulatory (wiersz nie ma enterów).
const slowaZ = (s) => s.split(/[ \t]+/).filter(Boolean);
// Pola jak z while (getline(ss, pole, sep)).
function pola(s, sep) {
    if (s === '') return [];
    const t = s.split(sep);
    if (t[t.length - 1] === '') t.pop();
    return t;
}
// t >> x && !(t >> c) dla int / long long (białe znaki na brzegach strumień przeskakuje).
function czyCalk(tok, bity = 32) {
    const t = tok.trim();
    if (!/^[+-]?\d+$/.test(t)) return false;
    const v = BigInt(t), g = 1n << BigInt(bity - 1);
    return v >= -g && v < g;
}
const czyInt = (tok) => czyCalk(tok, 32);
const czyLL = (tok) => czyCalk(tok, 64);
// Liczba dziesiętna w postaci „cyfry.cyfry” (z minusem albo bez) — tylko taką postać mają testy.
const czyDz = (tok) => /^-?\d+\.\d+$/.test(tok);
// Wiersze wejścia (bez \r).
const wiersze = (inp) => inp.replace(/\r/g, '').split('\n');

// ---------------------------------------------------------------- losowe dane
// Tokeny połączone 1–max spacjami.
function odstepy(r, t, max = 3) {
    let s = '';
    t.forEach((x, i) => { if (i) s += ' '.repeat(r.int(1, max)); s += x; });
    return s;
}
// Losowe słowo z małych liter długości od a do b.
const litery = (r, a, b) => r.word(r.int(a, b));
// n losowych liczb z [lo, hi].
const losy = (r, n, lo, hi) => Array.from({ length: n }, () => r.int(lo, hi));

const MIESIACE = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'wrzesnia', 'pazdziernika', 'listopada', 'grudnia'];

// ---------------------------------------------------------------- liczby słowami (0 … 999 999, bez polskich liter)
const JEDN = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'piec', 'szesc', 'siedem', 'osiem', 'dziewiec', 'dziesiec', 'jedenascie', 'dwanascie',
    'trzynascie', 'czternascie', 'pietnascie', 'szesnascie', 'siedemnascie', 'osiemnascie', 'dziewietnascie'];
const DZIES = ['', '', 'dwadziescia', 'trzydziesci', 'czterdziesci', 'piecdziesiat', 'szescdziesiat', 'siedemdziesiat', 'osiemdziesiat', 'dziewiecdziesiat'];
const SETKI = ['', 'sto', 'dwiescie', 'trzysta', 'czterysta', 'piecset', 'szescset', 'siedemset', 'osiemset', 'dziewiecset'];
// Słowa liczby 1 … 999 (bez zera).
function doTysiaca(n) {
    const w = [];
    if (n >= 100) { w.push(SETKI[Math.floor(n / 100)]); n %= 100; }
    if (n >= 20) { w.push(DZIES[Math.floor(n / 10)]); n %= 10; }
    if (n > 0) w.push(JEDN[n]);
    return w;
}
// tysiac / tysiace / tysiecy — jak przy liczeniu: 1 tysiac, 2–4 tysiace (ale 12–14 tysiecy), reszta tysiecy.
function slowoTysiac(k) {
    if (k === 1) return 'tysiac';
    const d = k % 10, s = k % 100;
    return d >= 2 && d <= 4 && (s < 12 || s > 14) ? 'tysiace' : 'tysiecy';
}
function slownie(n) {
    if (n === 0) return 'zero';
    const w = [];
    const t = Math.floor(n / 1000), reszta = n % 1000;
    if (t === 1) w.push('tysiac');
    else if (t > 1) w.push(...doTysiaca(t), slowoTysiac(t));
    if (reszta) w.push(...doTysiaca(reszta));
    return w.join(' ');
}
const WARTOSC_SLOWA = new Map();
JEDN.forEach((s, i) => WARTOSC_SLOWA.set(s, i));
DZIES.forEach((s, i) => { if (s) WARTOSC_SLOWA.set(s, i * 10); });
SETKI.forEach((s, i) => { if (s) WARTOSC_SLOWA.set(s, i * 100); });

module.exports = {
    ...P, slowaZ, pola, czyCalk, czyInt, czyLL, czyDz, wiersze, odstepy, litery, losy, MIESIACE,
    JEDN, DZIES, SETKI, slownie, slowoTysiac, WARTOSC_SLOWA,
};
