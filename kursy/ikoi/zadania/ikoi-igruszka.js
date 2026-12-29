module.exports = {
    id: 'ikoi-igruszka',
    szkopul: '0igr',
    zrodlo: 'IKOI 2026/2027 · Warsztaty LO Kochanowskiego',
    title: 'iGruszka',
    level: 'latwe',
    time_limit: '2 s',
    memory_limit: '64 MB',
    statement: [
        'Firma iGruszka wprowadza do sprzedaży nowy telefon. Fabryka może zrobić najwyżej s sztuk, a wyprodukowanie jednej kosztuje k złotych. Każdy z n klientów podał największą kwotę, jaką zapłaci za telefon: klient kupi jeden telefon, jeśli cena nie przekracza jego kwoty i telefonów jeszcze nie zabrakło.',
        'Firma ustala jedną cenę dla wszystkich i produkuje tylko tyle telefonów, ile sprzeda. Oblicz największy zysk, jaki może osiągnąć. Jeśli na sprzedaży nie da się zarobić, firma nie sprzedaje nic i jej zysk wynosi 0.',
    ],
    input_format: [
        'W pierwszym wierszu są trzy liczby całkowite s, k i n: największa liczba telefonów, koszt jednego telefonu i liczba klientów.',
        'W każdym z kolejnych n wierszy jest jedna liczba x — największa kwota, jaką zapłaci kolejny klient.',
    ],
    output_format: ['Wypisz jedną liczbę całkowitą: największy możliwy zysk firmy.'],
    constraints: ['0 ≤ s, k, n ≤ 1 000 000', '0 ≤ x ≤ 1 000 000'],
    examples: [
        { input: '3 4 6\n9\n7\n12\n7\n5\n10', note: 'Przy cenie 9 telefon chcą kupić trzy osoby (te z kwotami 9, 12 i 10), a na każdym firma zarabia 5, razem 15. Przy cenie 10 kupią dwie osoby i zysk to 12. Przy cenie 7 chętnych jest pięciu, ale telefonów są tylko trzy, więc zysk to 9.' },
        { input: '2 10 3\n4\n8\n10', note: 'Nikt nie zapłaci więcej niż 10, a tyle kosztuje sama produkcja. Zarobić się nie da.' },
    ],
    hint: 'Cena równa kwocie któregoś z klientów zawsze wystarcza. Po posortowaniu kwot od razu wiadomo, ilu klientów stać na daną cenę.',
    testy: ['0 5 2\n7\n8', '5 0 1\n1000000', '7 3 0', '1 1 4\n1\n1\n2\n2', ['los', 200, 100, 30, 200], ['los', 2000, 900, 500, 1000000], ['los', 500000, 1000000, 0, 1000000], ['los', 500000, 120000, 250000, 1000000], ['los', 1000000, 700000, 100, 999], ['rowne', 480000, 1000000, 1]],
    stres: (r) => { const n = r.int(0, 8), m = r.z([5, 12, 30]); return [`${r.int(0, 7)} ${r.int(0, m)} ${n}`, ...r.liczby(n, 0, m)].join('\n'); },
    brut: (we) => {
        const [s, k, , ...x] = we.split(/\s+/).map(Number);
        let w = 0;
        for (const c of x) w = Math.max(w, (c - k) * Math.min(s, x.filter((y) => y >= c).length));
        return String(w);
    },
};
