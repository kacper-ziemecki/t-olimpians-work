module.exports = {
    id: 'ikoi-koleje',
    szkopul: '2kol',
    zrodlo: 'IKOI 2026/2027',
    title: 'Koleje',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '32 MB',
    statement: [
        'Pociąg jedzie przez n miast, kolejno od miasta 1 do miasta n, i ma m miejsc siedzących. Każdy pasażer musi mieć miejsce na całej swojej trasie.',
        'Do kasy przychodzi po kolei z zamówień. W zamówieniu grupa l osób prosi o miejsca na przejazd z miasta p do miasta k. Kasjer przyjmuje zamówienie, jeśli na każdym odcinku tej trasy jest jeszcze co najmniej l wolnych miejsc, i wtedy od razu je rezerwuje. W przeciwnym razie odrzuca zamówienie w całości. Osoby, które wysiadają w mieście k, zwalniają miejsca dla tych, które w nim wsiadają.',
        'Dla każdego zamówienia powiedz, czy zostanie przyjęte.',
    ],
    input_format: [
        'W pierwszym wierszu są trzy liczby całkowite n, m i z: liczba miast, liczba miejsc i liczba zamówień.',
        'W każdym z kolejnych z wierszy są trzy liczby p, k i l: miasto początkowe, miasto końcowe i liczba osób. Zamówienia są podane w kolejności przychodzenia.',
    ],
    output_format: ['Wypisz z wierszy. W i-tym z nich wypisz T, jeśli i-te zamówienie zostanie przyjęte, albo N, jeśli zostanie odrzucone.'],
    constraints: ['1 ≤ n, m, z ≤ 60 000', '1 ≤ p < k ≤ n', '1 ≤ l ≤ m'],
    examples: [
        { input: '5 4 5\n1 4 3\n2 5 2\n4 5 4\n1 2 1\n3 5 1', note: 'Pierwsza grupa zajmuje 3 z 4 miejsc na trasie 1–4. Druga potrzebuje 2 miejsc między 2 a 4, a jest tylko 1 — odmowa. Trzecia jedzie z 4 do 5, gdzie pociąg jest pusty. Czwarta bierze ostatnie miejsce między 1 a 2. Piąta miałaby miejsce między 3 a 4, ale między 4 a 5 wszystkie są już zajęte — odmowa.' },
    ],
    hint: 'Na każdym odcinku między sąsiednimi miastami pamiętaj liczbę zajętych miejsc. O przyjęciu zamówienia decyduje tylko jeden odcinek z jego trasy — który?',
    testy: ['2 1 2\n1 2 1\n1 2 1', ['los', 10, 10, 40, 4, 1], ['los', 1000, 500, 3000, 20, 1], ['los', 60000, 60000, 14500, 8, 40000], ['los', 60000, 60000, 14500, 30, 1], ['los', 60000, 1000, 14500, 1000, 1], ['los', 59999, 60000, 14500, 10, 55000]],
    stres: (r) => TolPlus.zadania['ikoi-koleje'].gen.los(r, r.int(2, 8), 6, r.int(1, 14), r.int(1, 6), 1),
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), m = t[1], s = new Array(t[0] + 1).fill(0), out = [];
        for (let i = 3; i < t.length; i += 3) {
            const [p, k, l] = t.slice(i, i + 3); let ok = true;
            for (let j = p; j < k; j++) if (s[j] + l > m) ok = false;
            if (ok) for (let j = p; j < k; j++) s[j] += l;
            out.push(ok ? 'T' : 'N');
        }
        return out.join('\n');
    },
};
