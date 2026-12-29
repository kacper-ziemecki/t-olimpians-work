const { drzewo } = require('../../../zadania-tematowe-app/plus.js');
module.exports = {
    id: 'ikoi-farmercraft',
    szkopul: '4far',
    zrodlo: 'IKOI 2026/2027 · XXI OI, etap III',
    title: 'FarmerCraft',
    level: 'srednie',
    time_limit: '6 s',
    memory_limit: '128 MB',
    statement: [
        'We wsi jest n domów połączonych n − 1 dwukierunkowymi drogami; z każdego domu da się dojechać do każdego innego. Przejazd jedną drogą trwa minutę. W domu 1 mieszka sołtys, który dostał n konsol, po jednej dla każdego domu.',
        'Sołtys rozwozi konsole i na koniec wraca do siebie, a każdą drogą może przejechać najwyżej dwa razy. Kiedy pierwszy raz przyjeżdża do domu i, zostawia w nim konsolę (nie zajmuje to czasu) i jedzie dalej, a mieszkańcy od razu zaczynają instalować grę, co trwa c_i minut. Swoją konsolę sołtys uruchamia dopiero po powrocie, gdy wszystkie inne są już rozwiezione; instalacja zajmie mu c_1 minut.',
        'Dobierz trasę tak, żeby gra jak najwcześniej była gotowa we wszystkich domach. Podaj, po ilu minutach od wyjazdu sołtysa to nastąpi.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W drugim wierszu jest n liczb c_1, c_2, …, c_n — czasy instalacji w minutach.', 'W każdym z kolejnych n − 1 wierszy są dwie liczby a i b: numery domów połączonych drogą.'],
    output_format: ['Wypisz jedną liczbę — najkrótszy czas w minutach, po którym gra może być gotowa we wszystkich domach.'],
    constraints: ['2 ≤ n ≤ 500 000', '1 ≤ c_i ≤ 1 000 000 000', '1 ≤ a < b ≤ n'],
    examples: [
        { input: '5\n2 7 1 5 4\n1 2\n1 3\n3 4\n3 5', note: 'Sołtys jedzie kolejno do domów 2, 3, 4 i 5: jest w nich po 1, 3, 4 i 6 minutach, a do siebie wraca po 8. Gra jest gotowa w domach 1, 2, 3, 4, 5 odpowiednio po 10, 8, 4, 9 i 10 minutach. Szybciej się nie da, bo sam objazd i instalacja u sołtysa zajmują 8 + 2 = 10 minut.' },
    ],
    hint: 'Do każdego poddrzewa sołtys wjeżdża tylko raz. Porównaj dwie kolejności odwiedzenia dwóch sąsiednich poddrzew: od czego zależy, która jest lepsza?',
    testy: ['2\n1 1\n1 2', '2\n1 1000000000\n1 2', '4\n1 5 5 5\n1 2\n1 3\n1 4', ['drzewo', 10, 'los', 12], ['drzewo', 300, 'los', 500], ['drzewo', 7000, 'glebokie', 10000], ['drzewo', 150000, 'los', 1000000000], ['drzewo', 200000, 'gwiazda', 400000], ['drzewo', 200000, 'sciezka', 200000], ['drzewo', 200000, 'los', 300000]],
    stres: (r) => { const n = r.int(2, 8); return `${n}\n${r.liczby(n, 1, r.z([3, 10, 20])).join(' ')}\n${drzewo(r, n, r.z(['los', 'glebokie', 'gwiazda', 'binarne'])).map((k) => k.sort((a, b) => a - b).join(' ')).join('\n')}`; },
    // wszystkie trasy, w których każdą drogą jedzie się dwa razy
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], c = [0, ...t.slice(1, n + 1)], g = Array.from({ length: n + 1 }, () => []);
        for (let i = 0; i < n - 1; i++) { const a = t[n + 1 + 2 * i], b = t[n + 2 + 2 * i]; g[a].push(b); g[b].push(a); }
        let best = Infinity;
        const byl = new Array(n + 1).fill(false);
        byl[1] = true;
        const idz = (stos, czas, maks) => {
            const v = stos[stos.length - 1];
            let nowe = false;
            for (const u of g[v]) if (!byl[u]) {
                nowe = true;
                byl[u] = true;
                idz([...stos, u], czas + 1, Math.max(maks, czas + 1 + c[u]));
                byl[u] = false;
            }
            if (nowe) return;
            if (stos.length === 1) best = Math.min(best, Math.max(maks, czas + c[1]));
            else idz(stos.slice(0, -1), czas + 1, maks);
        };
        idz([1], 0, 0);
        return String(best);
    },
    brutMax: 60,
};
