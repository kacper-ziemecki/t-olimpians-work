module.exports = {
    id: 'ikoi-uprawnienia',
    szkopul: '0upr',
    zrodlo: 'IKOI 2026/2027',
    title: 'Uprawnienia',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '32 MB',
    statement: [
        'W agencji pracuje n osób o numerach od 1 do n. Każda osoba oprócz dyrektora (numer 1) ma jednego bezpośredniego przełożonego. Każdy ma też swój poziom — im mniejsza liczba, tym więcej wolno. Dyrektor ma poziom 0, a poziom każdej innej osoby jest nie mniejszy niż poziom jej przełożonego.',
        'Pismo o tajności w może przeczytać tylko osoba, której poziom jest nie większy niż w. Znaleziono m pism. Osoba, która trzyma pismo, czyta je, jeśli może, a jeśli nie — oddaje je swojemu przełożonemu. Ten postępuje tak samo.',
        'Dla każdego pisma podaj numer osoby, która je przeczyta.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i m: liczba osób i liczba pism.',
        'W kolejnych n − 1 wierszach są opisy osób o numerach 2, 3, …, n. Opis osoby i to dwie liczby v_i i r_i: numer jej przełożonego i jej poziom.',
        'W każdym z kolejnych m wierszy są dwie liczby k i w: numer osoby, która znalazła pismo, i tajność tego pisma.',
    ],
    output_format: ['Wypisz m wierszy. W i-tym z nich wypisz numer osoby, która przeczyta i-te pismo.'],
    constraints: ['1 ≤ n, m ≤ 200 000', '1 ≤ v_i < i', '0 ≤ r_i ≤ 1 000 000 000', '1 ≤ k ≤ n', '0 ≤ w ≤ 1 000 000 000'],
    examples: [
        { input: '6 4\n1 4\n2 4\n2 9\n4 12\n1 7\n5 10\n5 5\n3 4\n6 2', note: 'Osoba 5 ma poziom 12, za duży na oba swoje pisma. Pierwsze (tajność 10) czyta jej przełożony, osoba 4 o poziomie 9. Drugie (tajność 5) idzie dalej, do osoby 2 o poziomie 4. Osoba 3 ma poziom 4 i czyta swoje pismo sama. Osoba 6 oddaje pismo od razu dyrektorowi.' },
    ],
    hint: 'Idąc w górę, poziomy nigdy nie rosną. Gdybyś umiał jednym krokiem przejść o 1, 2, 4, 8, … szczebli wyżej, ile kroków wystarczyłoby do znalezienia właściwej osoby?',
    testy: ['1 2\n1 0\n1 1000000000', ['drzewo', 12, 30, 'los', 5, 15], ['drzewo', 2000, 3000, 'glebokie', 10, 5000], ['drzewo', 200000, 4000, 'los', 60000000, 1000000000], ['drzewo', 200000, 7500, 'sciezka', 5000, 1000000], ['drzewo', 200000, 6000, 'glebokie', 15000, 10000000], ['drzewo', 200000, 4000, 'sciezka', 1, 100000]],
    stres: (r) => { const s = r.int(1, 4); return TolPlus.zadania['ikoi-uprawnienia'].gen.drzewo(r, r.int(1, 9), r.int(1, 12), r.z(['los', 'sciezka', 'binarne', 'glebokie']), s, 4 * s); },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], v = [0, 0], r = [0, 0], out = [];
        for (let i = 2; i <= n; i++) { v[i] = t[2 * i - 2]; r[i] = t[2 * i - 1]; if (r[i] < r[v[i]]) throw new Error('poziom mniejszy niż u przełożonego'); }
        for (let i = 2 * n; i < t.length; i += 2) { let k = t[i]; while (r[k] > t[i + 1]) k = v[k]; out.push(k); }
        return out.join('\n');
    },
};
