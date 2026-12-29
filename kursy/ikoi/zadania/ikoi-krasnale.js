module.exports = {
    id: 'ikoi-krasnale',
    szkopul: '3zdj',
    zrodlo: 'XXVIII OI, etap II',
    title: 'Zdjęcia krasnali',
    level: 'trudne',
    time_limit: '5 s',
    memory_limit: '256 MB',
    statement: [
        'W wiosce mieszka n krasnali o numerach od 1 do n. Dane są pary krasnali, które się przyjaźnią; każdy krasnal ma parzystą liczbę przyjaciół.',
        'Krasnale dostają n czapek o wysokościach 1, 2, …, n, każdy jedną. Potem każdy krasnal robi sobie zdjęcie ze wszystkimi swoimi przyjaciółmi. Na zdjęciu stoją w rzędzie od najniższej czapki do najwyższej.',
        'Każdy krasnal oprócz krasnali 1 i 2 chce na swoim zdjęciu stać dokładnie pośrodku, czyli mieć po obu stronach tyle samo przyjaciół. Krasnale 1 i 2 nie mają żadnych wymagań. Rozdaj czapki albo stwierdź, że nie da się spełnić wszystkich życzeń.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite n i m: liczba krasnali i liczba par przyjaciół.', 'W każdym z kolejnych m wierszy są dwie różne liczby a i b — numery krasnali, które się przyjaźnią. Każda para jest podana najwyżej raz.'],
    output_format: ['W pierwszym wierszu wypisz TAK albo NIE.', 'Jeśli odpowiedź brzmi TAK, w drugim wierszu wypisz n liczb: wysokości czapek krasnali 1, 2, …, n. Jeśli jest wiele rozwiązań, wypisz dowolne.'],
    constraints: ['2 ≤ n ≤ 500 000', '0 ≤ m ≤ 500 000', '1 ≤ a, b ≤ n, a ≠ b', 'każdy krasnal ma parzystą liczbę przyjaciół'],
    examples: [
        { input: '5 5\n1 3\n3 2\n1 4\n4 5\n5 2', note: 'Krasnal 3 stoi na zdjęciu między krasnalami 1 i 2, krasnal 4 między 1 i 5, a krasnal 5 między 4 i 2. Krasnalom 1 i 2 jest wszystko jedno, gdzie stoją.' },
        { input: '5 3\n3 4\n4 5\n5 3', note: 'Krasnale 3, 4 i 5 przyjaźnią się każdy z każdym, więc na wszystkich trzech zdjęciach stoją w tym samym porządku. Pośrodku będzie zawsze ten sam krasnal, a dwaj pozostali nie będą zadowoleni.' },
    ],
    hint: 'Kto w ogóle może mieć najniższą czapkę? Przyjrzyj się krasnalowi, którego dokładnie połowa przyjaciół ma już czapki: kiedy musi dostać swoją?',
    ucinanie: true,
    testy: ['2 0', '3 3\n1 2\n2 3\n3 1', '6 3\n1 3\n3 4\n4 1', ['sciezki', 30, 60, 10, 0], ['sciezki', 30, 60, 8, 2], ['sciezki', 5000, 12000, 200, 0], ['sciezki', 4000, 9000, 4000, 2], ['sciezki', 200000, 300000, 2000, 0], ['sciezki', 100000, 300000, 50000, 0], ['sciezki', 200000, 300000, 3000, 1], ['sciezki', 200000, 300000, 100, 2]],
    stres: (r, i) => {
        const n = r.int(2, 7);
        if (i % 3 === 0) return TolPlus.zadania['ikoi-krasnale'].gen.sciezki(r, n, r.int(1, 12), r.int(1, 4), n > 5 ? r.int(0, 2) : 0);
        // suma (xor) losowych cykli daje graf o parzystych stopniach
        const jest = {};
        for (let c = r.int(0, 3); c > 0 && n > 2; c--) {
            const p = r.perm(n).slice(0, r.int(3, n));
            p.forEach((a, j) => { const b = p[(j + 1) % p.length], k = Math.min(a, b) + ' ' + Math.max(a, b); if (jest[k]) delete jest[k]; else jest[k] = 1; });
        }
        const e = Object.keys(jest);
        return `${n} ${e.length}${e.length ? '\n' + e.join('\n') : ''}`;
    },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], m = t[1], h = Array(n + 1).fill(0);
        const dobrze = () => {
            const s = Array(n + 1).fill(0);
            for (let i = 0; i < m; i++) { const a = t[2 + 2 * i], b = t[3 + 2 * i], z = h[a] < h[b] ? 1 : -1; s[a] += z; s[b] -= z; }
            return s.slice(3).every((x) => x === 0);
        };
        const szukaj = (c) => {
            if (c > n) return dobrze();
            for (let v = 1; v <= n; v++) if (!h[v]) { h[v] = c; if (szukaj(c + 1)) return true; h[v] = 0; }
            return false;
        };
        return szukaj(1) ? 'TAK\n' + h.slice(1).join(' ') : 'NIE';
    },
    brutMax: 40,
};
