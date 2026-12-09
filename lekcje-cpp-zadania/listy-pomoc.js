// Pomocniki do zadań z lekcji Listy.
//
// Wzorcówki JS robią to samo, co uczeń pisze w C++. Lista to lista dwukierunkowa na tablicach nast[] i poprz[]
// ze strażnikami: 0 stoi przed pierwszym elementem, a pojemnosc + 1 — za ostatnim (jak w części 2 lekcji).
// Kolko to lista w kółku bez strażników (część 6), a wyliczanka liczy kolejność odpadania (Józef Flawiusz).
// Re-eksportuje pomocniki lekcji Kopiec (a przez nie: Stos, Kolejka, Struct, Funkcje, imiona, słowa, generator ciągu)
// oraz Zbior (zbiór / multiset na posortowanej tablicy) z lekcji Zbiór.

const P = require('./kopiec-pomoc');
const { Zbior, cmp, cmpPar } = require('./zbior-pomoc');

class Lista {
    // pojemnosc — największy numer elementu, jaki kiedykolwiek wystąpi; kolejnosc — numery od pierwszego do ostatniego
    constructor(pojemnosc, kolejnosc = []) {
        this.K = pojemnosc + 1;
        this.nast = new Int32Array(pojemnosc + 2);
        this.poprz = new Int32Array(pojemnosc + 2);
        this.jest = new Uint8Array(pojemnosc + 2);
        this.nast[0] = this.K;
        this.poprz[this.K] = 0;
        this.ile = 0;
        let ost = 0;
        for (const x of kolejnosc) { this.wstawZa(ost, x); ost = x; }
    }
    usun(x) {
        if (!this.jest[x]) throw new Error(`Lista.usun(${x}): nie ma takiego elementu`);
        this.nast[this.poprz[x]] = this.nast[x];
        this.poprz[this.nast[x]] = this.poprz[x];
        this.jest[x] = 0;
        this.ile--;
    }
    // y staje zaraz za x (x może być strażnikiem 0)
    wstawZa(x, y) {
        if (this.jest[y]) throw new Error(`Lista.wstawZa(${x}, ${y}): ${y} już jest na liście`);
        const z = this.nast[x];
        this.nast[x] = y; this.poprz[y] = x;
        this.nast[y] = z; this.poprz[z] = y;
        this.jest[y] = 1;
        this.ile++;
    }
    wstawPrzed(x, y) { this.wstawZa(this.poprz[x], y); }
    // sąsiedzi bez strażników: 0, gdy z tej strony nikogo nie ma
    lewy(x) { return this.poprz[x]; }
    prawy(x) { const r = this.nast[x]; return r === this.K ? 0 : r; }
    pierwszy() { return this.prawy(0); }
    ostatni() { return this.poprz[this.K]; }
    kolejnosc() { const t = []; for (let i = this.nast[0]; i !== this.K; i = this.nast[i]) t.push(i); return t; }
}

// Lista w kółku: elementy 1..n (albo podana kolejność), nast i poprz bez strażników.
function kolko(n, kolejnosc) {
    const ord = kolejnosc || Array.from({ length: n }, (_, i) => i + 1);
    const m = Math.max(...ord, n);
    const nast = new Int32Array(m + 1), poprz = new Int32Array(m + 1);
    for (let i = 0; i < ord.length; i++) {
        const a = ord[i], b = ord[(i + 1) % ord.length];
        nast[a] = b; poprz[b] = a;
    }
    return { nast, poprz };
}

// Wyliczanka: n osób w kółku, liczymy do k (od osoby start), odliczona osoba odpada, a liczenie zaczyna się od następnej.
// Zwraca kolejność odpadania. Krok (k − 1) % ile, więc ogromne k nie spowalnia.
function wyliczanka(n, k, start = 1) {
    const { nast, poprz } = kolko(n);
    const out = [];
    let cur = start, ile = n;
    while (ile > 0) {
        let s = (k - 1) % ile;
        while (s-- > 0) cur = nast[cur];
        out.push(cur);
        const nx = nast[cur];
        nast[poprz[cur]] = nast[cur];
        poprz[nast[cur]] = poprz[cur];
        ile--;
        cur = nx;
    }
    return out;
}

const PUSTO = 'PUSTO';
const lub = (t) => (t.length ? t.join(' ') : PUSTO);
// losowa permutacja liczb 1..n
const permutacja = (r, n) => r.shuffle(Array.from({ length: n }, (_, i) => i + 1));
// q różnych liczb z 1..n w losowej kolejności
const rozne = (r, n, q) => permutacja(r, n).slice(0, q);

module.exports = { ...P, Zbior, cmp, cmpPar, Lista, kolko, wyliczanka, PUSTO, lub, permutacja, rozne };
