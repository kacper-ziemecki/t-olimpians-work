// reszta miejsca na stosie, przy której gracz zaczynający od stawki 1 wygrywa (do losowania danych)
const wygrane = (() => {
    const M = 3000, A = 14, B = 9, W = [null];
    for (let R = 1; R <= M; R++) {
        const w = Array.from({ length: A }, () => new Uint8Array(B));
        for (let a = A - 2; a >= 0; a--) for (let b = B - 2; b >= 0; b--) {
            const s = 2 ** a * 3 ** b;
            if (s < R && (!W[R - s][0][0] || !w[a + 1][b] || !w[a][b + 1])) w[a][b] = 1;
        }
        W.push(w);
    }
    const t = [];
    for (let R = 1; R <= M; R++) if (W[R][0][0]) t.push(R);
    return t;
})();

module.exports = {
    id: 'ikoi-licytacja',
    szkopul: '3licy',
    zrodlo: 'IKOI 2026/2027 · XIX OI, etap III',
    title: 'Licytacja',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '128 MB',
    statement: [
        'To zadanie jest interaktywne: Twój program gra jako Alojzy, a biblioteka cliclib.h gra jako Bajtazar.',
        'W grze liczą się stos i stawka. Na początku stos jest pusty, a stawka to jeden kamyk. Gracze ruszają się na przemian, zaczyna Alojzy. W swoim ruchu gracz robi jedną z trzech rzeczy: pasuje, podwaja stawkę albo ją potraja. Po pasie cała stawka trafia na stos, nowa stawka to znów jeden kamyk, a ruch ma druga osoba.',
        'Kto swoim pasem doprowadzi do tego, że na stosie leży co najmniej n kamyków, ten przegrywa. Jeżeli stos i stawka mają razem co najmniej n kamyków, stawki nie wolno już podnosić, więc gracz na ruchu musi spasować i przegrać.',
        'Wygraj z biblioteką. W każdym teście da się to zrobić niezależnie od ruchów Bajtazara.',
        'Na początku programu napisz #include "cliclib.h". Biblioteka daje trzy funkcje:',
        'int inicjuj() — zwraca n; wywołaj ją dokładnie raz, przed wszystkimi innymi.',
        'void alojzy(int x) — wykonuje Twój ruch: 1 to pas, 2 podwojenie, 3 potrojenie stawki.',
        'int bajtazar() — zwraca ruch Bajtazara zapisany tak samo.',
        'Po inicjuj wywołuj na zmianę alojzy i bajtazar. Gdy gra się skończy, biblioteka sama zakończy program. Nie czytaj niczego ze standardowego wejścia i niczego nie wypisuj.',
    ],
    input_format: ['Dane czyta biblioteka, a nie Twój program. Do testów u siebie podaj na wejściu dwie liczby całkowite n i z. Liczba z ustala, co robi Bajtazar, gdy nie ma ruchu prowadzącego do wygranej: dla 0 po kolei pasuje, podwaja i potraja, a dla liczby dodatniej wybiera ruchy losowo (z to ziarno).'],
    output_format: ['Wynik wypisuje biblioteka: OK, jeśli Twój program wygrał, albo ZLE z powodem.'],
    constraints: ['1 ≤ n ≤ 30 000', 'w połowie testów n ≤ 25'],
    examples: [
        { input: '5 0', note: 'Przykładowa rozgrywka: inicjuj() zwraca 5. Alojzy pasuje i na stosie jest 1 kamyk. Bajtazar pasuje i na stosie są 2 kamyki. Alojzy wywołuje alojzy(3), więc stawka to 3. Stos i stawka mają razem 5 kamyków, dlatego Bajtazar musi spasować i przegrywa.' },
    ],
    hint: 'Ile różnych stawek może się pojawić w grze? Dla każdej pary stosu i stawki ustal, czy gracz na ruchu wygrywa.',
    testy: ['2 0', '3 1', '7 5', '10 0', '14 2', '17 3', '20 4', '22 7', '25 1', '24 9', '60 0', '1000 12', '3002 5', '15003 0', '29997 8', '29999 1', '29999 77', '29996 0'],
    stres: (r) => `${r.int(0, 2) ? wygrane[r.int(0, 60)] : r.z(wygrane)} ${r.int(0, 100000)}`,
    brut: () => 'OK',
};
