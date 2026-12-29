const TolPlus = require('../../../zadania-tematowe-app/plus.js');
module.exports = {
    id: 'ikoi-przedszkole',
    szkopul: '3prz',
    zrodlo: 'IKOI 2026/2027 · XXVII OI, etap I',
    title: 'Przedszkole',
    level: 'trudne',
    time_limit: '5 s',
    memory_limit: '256 MB',
    statement: [
        'Na bal w przedszkolu każde z n dzieci dostaje jedną maskę. Są m par przyjaciół. Przyjaciele nie chcą wyglądać tak samo, więc w żadnej z tych par oba dzieci nie mogą dostać masek o tym samym wzorze.',
        'Nie wiadomo jeszcze, ile wzorów masek będzie do wyboru. Odpowiedz na z zapytań: na ile sposobów można rozdać maski, jeśli wzorów jest k, a masek każdego wzoru nie zabraknie? Dwa sposoby są różne, jeśli któreś dziecko dostaje w nich maskę o innym wzorze.',
        'W każdym teście zachodzi co najmniej jeden z warunków: n ≤ 15; m ≤ 24; każde dziecko ma dokładnie dwoje przyjaciół.',
    ],
    input_format: [
        'W pierwszym wierszu są trzy liczby całkowite n, m i z: liczba dzieci, par przyjaciół i zapytań.',
        'W każdym z kolejnych m wierszy są dwie liczby a i b: numery dzieci, które się przyjaźnią. Pary się nie powtarzają.',
        'W każdym z kolejnych z wierszy jest jedna liczba k — liczba wzorów masek.',
    ],
    output_format: ['Wypisz z wierszy: dla każdego zapytania resztę z dzielenia liczby sposobów przez 1 000 000 007.'],
    constraints: ['1 ≤ n ≤ 100 000', '0 ≤ m ≤ min(100 000, n(n − 1)/2)', '1 ≤ z ≤ 1000', '1 ≤ k ≤ 1 000 000 000'],
    examples: [
        { input: '4 4 2\n1 2\n2 3\n3 4\n4 1\n2\n3', note: 'Przy dwóch wzorach dzieci 1 i 3 muszą mieć jeden wzór, a dzieci 2 i 4 drugi — są 2 sposoby. Przy trzech wzorach: jeśli dzieci 1 i 3 mają ten sam wzór (3 możliwości), to 2 i 4 wybierają niezależnie po 2 wzory, czyli 3 · 2 · 2 = 12 sposobów; jeśli mają różne (6 możliwości), to dla 2 i 4 zostaje tylko trzeci wzór. Razem 12 + 6 = 18.' },
    ],
    hint: 'To trzy osobne zadania. Dla małego n podziel dzieci na grupy z tym samym wzorem, dla małego m użyj włączeń i wyłączeń po parach, a w ostatnim przypadku zobacz, jak wygląda graf przyjaźni.',
    testy: ['1 0 2\n1\n1000000000', '2 1 2\n1 2\n1\n2', ['los', 8, 13, 50, 8], ['los', 15, 40, 1000, 1000000000], ['los', 15, 105, 20, 40], ['los', 15, 0, 5, 1000000000], ['los', 20, 24, 1000, 1000000000], ['drzewo', 100000, 24, 1000, 1000000000], ['los', 100000, 24, 10, 20], ['cykle', 100, 'jeden', 3, 15], ['cykle', 100000, 'jeden', 1000, 1000000000], ['cykle', 100000, 'rozne', 1000, 1000000000], ['cykle', 99999, 'male', 1000, 1000000000]],
    stres: (r, i) => {
        const z = r.int(1, 4), maks = r.z([4, 10, 1000000000]);
        if (i % 3 === 0) { const n = r.int(1, 7); return TolPlus.zadania['ikoi-przedszkole'].gen.los(r, n, r.int(0, n * (n - 1) / 2), z, maks); }
        if (i % 3 === 1) {
            // n > 15, a krawędzie tylko wewnątrz grup po 5 dzieci
            const n = r.int(16, 24), m = r.int(0, 14), e = new Set();
            while (e.size < m) { const a = r.int(1, n), b = r.int(1, n); if (a < b && Math.floor((a - 1) / 5) === Math.floor((b - 1) / 5)) e.add(`${a} ${b}`); }
            return [`${n} ${m} ${z}`, ...e, ...r.liczby(z, 1, maks)].join('\n');
        }
        return TolPlus.zadania['ikoi-przedszkole'].gen.cykle(r, r.int(25, 32), 'male', z, maks);
    },
    // każda spójna składowa osobno: wszystkie podziały na grupy bez krawędzi, grupy dostają różne wzory
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), [n, m, z] = t, M = 1000000007n, g = Array.from({ length: n + 1 }, () => []);
        for (let i = 0; i < m; i++) { const a = t[3 + 2 * i], b = t[4 + 2 * i]; g[a].push(b); g[b].push(a); }
        const byl = new Array(n + 1).fill(false), skladowe = [];
        for (let s = 1; s <= n; s++) if (!byl[s]) {
            const sk = [s];
            byl[s] = true;
            for (const v of sk) for (const u of g[v]) if (!byl[u]) { byl[u] = true; sk.push(u); }
            const ile = new Array(sk.length + 1).fill(0n);
            const dziel = (i, grupy) => {
                if (i === sk.length) { ile[grupy.length]++; return; }
                for (let j = 0; j < grupy.length; j++) if (!grupy[j].some((x) => g[sk[i]].includes(x))) { grupy[j].push(sk[i]); dziel(i + 1, grupy); grupy[j].pop(); }
                grupy.push([sk[i]]); dziel(i + 1, grupy); grupy.pop();
            };
            dziel(0, []);
            skladowe.push(ile);
        }
        return t.slice(3 + 2 * m, 3 + 2 * m + z).map((k) => {
            let w = 1n;
            for (const ile of skladowe) {
                let s = 0n, x = 1n;
                ile.forEach((c, j) => { if (j) x *= BigInt(k - j + 1); s += c * x; });
                w = w * (s % M) % M;
            }
            return String(w);
        }).join('\n');
    },
    brutMax: 60,
};
