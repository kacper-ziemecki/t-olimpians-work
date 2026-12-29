const pierwsza = (x) => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; };
module.exports = {
    id: 'ikoi-zly',
    szkopul: '3zly',
    zrodlo: 'IKOI 2026/2027',
    title: 'Zły 176782206',
    level: 'trudne',
    time_limit: '1 s',
    memory_limit: '256 MB',
    statement: [
        'Program użytkownika 176782206 porównuje napisy tylko po ich haszach. Znajdź dwa różne napisy tej samej długości, które mają ten sam hasz — wtedy jego program się pomyli.',
        'Hasz napisu A = a_1 a_2 … a_d liczy się tak: zaczynamy od h = 0, a potem dla kolejnych liter robimy h = (h · p + ord(litera)) mod M, gdzie ord(a) = 1, ord(b) = 2, …, ord(z) = 26. Innymi słowy H(A) = (ord(a_1)·p^(d−1) + ord(a_2)·p^(d−2) + … + ord(a_d)) mod M.',
        'Liczb p i M nie znasz. Wiesz tylko, w jakim są zakresie, że M jest liczbą pierwszą i że w czasie działania programu się nie zmieniają. Możesz zadać najwyżej K pytań o hasze wybranych napisów. Szukaną parę też trzeba podać jako pytanie, więc mieści się ona w tym limicie.',
    ],
    input_format: [
        'To zadanie interaktywne: program nic nie wczytuje, tylko woła funkcje z biblioteki zly.h. Na początku kodu napisz #include "zly.h".',
        'int init() — wywołaj raz, przed innymi funkcjami. Zwraca K, czyli liczbę pytań, które możesz zadać.',
        'pair<int, int> Test(string A, string B) — jedno pytanie. A i B to dwa różne napisy z małych liter alfabetu angielskiego, każdy o długości od 1 do 10. Zwraca parę H(A), H(B). Jeśli te hasze są równe, biblioteka od razu kończy program.',
        'Do testów u siebie: pobierz zly.h i podaj na wejściu trzy liczby K p M. Sprawdzarka robi to samo, a w przykładach poniżej widać właśnie te liczby.',
    ],
    output_format: [
        'Program nic nie wypisuje na standardowe wyjście (do własnych komunikatów użyj cerr) i sam się nie kończy — robi to biblioteka. Wypisuje OK, gdy podasz dwa różne napisy tej samej długości o równych haszach.',
        'Po K-tym pytaniu bez takiej pary, po złym wywołaniu funkcji albo gdy program skończy się wcześniej, biblioteka wypisuje ZLE i powód.',
    ],
    constraints: ['K jest jedną z liczb 10, 8, 6, 4, 3, 2', '27 ≤ p ≤ 128', '250 000 000 ≤ M ≤ 2 000 000 000, M jest liczbą pierwszą'],
    examples: [
        { input: '3 31 1000000007', note: 'Tu p = 31 i M = 1 000 000 007, ale program o tym nie wie. init() zwraca 3. Test("hasz", "szkopul") zwraca parę (239904, 617549381). Test("rfiyuhel", "hxochkeg") kończy program z wynikiem OK, bo oba te napisy mają hasz 833456434.' },
    ],
    hint: 'Możliwych wartości p jest tylko około stu. Dla ustalonego p policz wartość wielomianu bez modulo: co wiadomo o różnicy między nią a zwróconym haszem? Gdy znasz p i M, kolizji poszukaj już bez pytań, losując napisy.',
    testy: ['10 27 250000013', '8 128 1999999973', '6 101 998244353', '4 53 1000000009', '3 37 1610612741', '2 31 1000000007', '2 27 250000013', '2 128 1999999973', '2 127 754974721', '2 64 469762049', '2 97 1224736769'],
    stres: (r) => { let M; do M = r.int(250000000, 2000000000); while (!pierwsza(M)); return `${r.z([2, 2, 2, 3, 4, 6, 8, 10])} ${r.int(27, 128)} ${M}`; },
    brut: () => 'OK',
};
