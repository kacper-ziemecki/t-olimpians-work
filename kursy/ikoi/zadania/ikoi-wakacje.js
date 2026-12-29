const { drzewo } = require('../../../zadania-tematowe-app/plus.js');
module.exports = {
    id: 'ikoi-wakacje',
    szkopul: '5wak',
    zrodlo: 'IKOI 2026/2027 · XXVII OI, etap II',
    title: 'Wakacje Bajtazara',
    level: 'trudne',
    time_limit: '10 s',
    memory_limit: '512 MB',
    statement: [
        'W kraju jest n miast połączonych n − 1 dwukierunkowymi drogami; z każdego miasta da się dojechać do każdego innego. Miasto i ma atrakcyjność w_i.',
        'Bajtazar planuje wyjazd trwający 2k − 1 dni, gdzie k sam wybiera. Pierwszy dzień spędza w dowolnym mieście, a każdego wieczora przejeżdża jedną drogą do sąsiedniego. W dniach nieparzystych (pierwszym, trzecim, piątym…) zwiedza miasto, w którym jest, a w parzystych siedzi w hotelu i pisze wspomnienia. Żadnego miasta nie chce zwiedzać dwa razy, ale pisać może wszędzie, także tam, gdzie już był.',
        'Ułóż plan, w którym suma atrakcyjności zwiedzanych miast jest największa.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W drugim wierszu jest n liczb w_1, w_2, …, w_n.', 'W każdym z kolejnych n − 1 wierszy są dwie liczby a i b: numery miast połączonych drogą.'],
    output_format: [
        'W pierwszym wierszu wypisz największą możliwą sumę atrakcyjności zwiedzanych miast.',
        'W drugim wierszu wypisz k — liczbę zwiedzanych miast w Twoim planie.',
        'W trzecim wierszu wypisz 2k − 1 liczb: numery miast, w których Bajtazar jest w kolejnych dniach. Jeśli jest wiele najlepszych planów, wypisz dowolny.',
    ],
    constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ w_i ≤ 1 000 000', '1 ≤ a, b ≤ n'],
    examples: [
        { input: '6\n4 7 2 5 3 6\n1 2\n2 3\n3 4\n4 5\n4 6', note: 'Bajtazar zwiedza miasta 1, 3, 5 i 6 o łącznej atrakcyjności 4 + 2 + 3 + 6 = 15, a wspomnienia pisze w mieście 2 i dwa razy w mieście 4. Większej sumy nie da się uzyskać.' },
    ],
    hint: 'Popatrz na miasta, w których Bajtazar pisze. Ile może zwiedzić, jeśli zawsze wraca pisać do tego samego miasta? Jak wygląda przejście do następnego miejsca pisania?',
    testy: ['1\n5', '2\n3 8\n1 2', '3\n1 1 1\n1 2\n2 3', ['drzewo', 12, 'los', 10], ['drzewo', 300, 'glebokie', 1], ['drzewo', 1000, 'los', 1000], ['drzewo', 3000, 'gasienica', 1000000], ['drzewo', 1500, 'gwiazda', 1000000], ['drzewo', 4000, 'sciezka', 3], ['drzewo', 200000, 'los', 1000000], ['kregoslup', 200000, 500, 100], ['kregoslup', 200000, 300, 1000000], ['kregoslup', 200000, 20, 1]],
    stres: (r) => { const n = r.int(1, 9); return `${n}\n${r.liczby(n, 1, r.z([1, 3, 10])).join(' ')}\n${drzewo(r, n, r.z(['los', 'glebokie', 'sciezka', 'gasienica', 'binarne'])).map((k) => k.join(' ')).join('\n')}`; },
    // wszystkie stany (miasto zwiedzane dziś, zbiór zwiedzonych)
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], w = t.slice(1, n + 1), g = Array.from({ length: n }, () => []);
        for (let i = 0; i < n - 1; i++) { const a = t[n + 1 + 2 * i] - 1, b = t[n + 2 + 2 * i] - 1; g[a].push(b); g[b].push(a); }
        const byl = new Set(), st = [];
        let best = 0;
        const dodaj = (v, s, suma) => { const k = v * 1024 + s; if (!byl.has(k)) { byl.add(k); st.push([v, s, suma]); best = Math.max(best, suma); } };
        for (let v = 0; v < n; v++) dodaj(v, 1 << v, w[v]);
        while (st.length) { const [v, s, suma] = st.pop(); for (const u of g[v]) for (const x of g[u]) if (!(s >> x & 1)) dodaj(x, s | 1 << x, suma + w[x]); }
        return String(best);
    },
    brutMax: 50,
};
