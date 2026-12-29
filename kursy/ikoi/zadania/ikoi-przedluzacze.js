module.exports = {
    id: 'ikoi-przedluzacze',
    szkopul: '5pdc',
    zrodlo: 'IKOI 2026/2027',
    title: 'Przedłużacze',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '64 MB',
    statement: [
        'Elektryk ma n jednakowych przedłużaczy, każdy z k gniazdami. Pierwszy przedłużacz podłącza do gniazda w ścianie, a każdy następny do dowolnego wolnego gniazda jednego z już podłączonych. Tak powstaje pęk. Nie trzeba zużyć wszystkich przedłużaczy, ale pęk musi mieć przynajmniej jeden.',
        'Gniazda w obrębie jednego przedłużacza niczym się nie różnią. Dwa pęki uważamy za takie same, jeśli z jednego można dostać drugi, przekładając wtyczki między gniazdami tego samego przedłużacza. Oblicz, ile różnych pęków da się zbudować.',
    ],
    input_format: ['W jedynym wierszu są dwie liczby całkowite n i k: liczba przedłużaczy i liczba gniazd w każdym z nich.'],
    output_format: ['Wypisz resztę z dzielenia liczby różnych pęków przez 1 000 000 007.'],
    constraints: ['1 ≤ n ≤ 1000', '2 ≤ k ≤ 10'],
    examples: [
        { input: '4 3', note: 'Z jednego przedłużacza powstaje 1 pęk, z dwóch też 1, z trzech 2 (łańcuch albo dwa przedłużacze wpięte w pierwszy), a z czterech 4: łańcuch, trzy wpięte w pierwszy, dwa wpięte w drugi oraz dwa wpięte w pierwszy, z których jeden ma dołączony kolejny. Razem 1 + 1 + 2 + 4 = 8.' },
    ],
    hint: 'Pęk to pierwszy przedłużacz i zestaw co najwyżej k mniejszych pęków. Dokładaj pęki w kolejności rozmiarów i licz, na ile sposobów można wybrać kilka pęków tego samego rozmiaru z powtórzeniami.',
    testy: ['1 2', '2 10', '5 2', '9 4', '10 10', '20 3', '100 2', '300 7', '1000 2', '1000 3', '999 9', '1000 10'],
    stres: (r) => `${r.int(1, 9)} ${r.int(2, 10)}`,
    // wszystkie pęki: dokładamy po jednym przedłużaczu i sprowadzamy do wspólnej postaci
    brut: (we) => {
        const [n, k] = we.split(/\s+/).map(Number), kanon = (d) => '(' + d.map(kanon).sort().join('') + ')';
        const czytaj = (s) => { const st = [[]]; for (const c of s) if (c === '(') st.push([]); else { const x = st.pop(); st[st.length - 1].push(x); } return st[0][0]; };
        let zb = new Set(['()']), razem = 1;
        for (let i = 2; i <= n; i++) {
            const nowe = new Set();
            for (const s of zb) {
                const d = czytaj(s), idz = (v) => { if (v.length < k) { v.push([]); nowe.add(kanon(d)); v.pop(); } v.slice().forEach(idz); };
                idz(d);
            }
            zb = nowe;
            razem += zb.size;
        }
        return String(razem);
    },
    brutMax: 5,
};
