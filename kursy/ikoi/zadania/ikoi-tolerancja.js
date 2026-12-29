module.exports = {
    id: 'ikoi-tolerancja',
    szkopul: '0tol',
    zrodlo: 'IKOI 2026/2027',
    title: 'Tolerancja',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '128 MB',
    statement: [
        'Bajtek układa w rzędzie n klocków. Ma klocki w k kolorach, a w każdym kolorze co najmniej n sztuk; klocki tego samego koloru niczym się nie różnią.',
        'Bajtek chce, żeby każdy z k kolorów pojawił się w rzędzie przynajmniej raz. Ile różnych rzędów może ułożyć? Dwa rzędy są różne, jeśli na którymś miejscu mają klocki innych kolorów.',
    ],
    input_format: ['W jedynym wierszu są dwie liczby całkowite n i k: długość rzędu i liczba kolorów.'],
    output_format: ['Wypisz resztę z dzielenia liczby rzędów przez 1 000 000 007.'],
    constraints: ['1 ≤ k ≤ n ≤ 1 000 000'],
    examples: [
        { input: '4 3', note: 'Jeden kolor musi wystąpić dwa razy, a pozostałe dwa po razie. Podwójny kolor można wybrać na 3 sposoby, a cztery klocki, z których dwa są takie same, da się ustawić na 12 sposobów. Razem 3 · 12 = 36.' },
    ],
    hint: 'Łatwo policzyć rzędy, w których używamy tylko niektórych kolorów. Popraw ten wynik zasadą włączeń i wyłączeń.',
    testy: ['1 1', '3 1', '5 2', '7 3', '20 11', '1000 500', '100000 3', '1000000 1', '1000000 2', '1000000 500000', '999983 777777', '1000000 999999', '1000000 1000000'],
    stres: (r) => { const n = r.int(1, 30); return `${n} ${r.int(1, n)}`; },
    // doklejanie klocków po jednym: ile rzędów długości i używa dokładnie j kolorów
    brut: (we) => {
        const [n, k] = we.split(/\s+/).map(Number), K = BigInt(k);
        let d = [1n, ...new Array(k).fill(0n)];
        for (let i = 0; i < n; i++) d = d.map((x, j) => x * BigInt(j) + (j ? d[j - 1] * (K - BigInt(j - 1)) : 0n));
        return String(d[k] % 1000000007n);
    },
    brutMax: 8,
};
