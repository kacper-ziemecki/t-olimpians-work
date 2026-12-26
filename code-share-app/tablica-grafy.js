// ── Gotowe grafy i drzewa do wspólnej tablicy (wspolne-kodowanie.html) ──
// Plik tylko z danymi i rysowaniem: nie zna pokoju ani synchronizacji.
//
// Graf (g) to zwykły obiekt, który wędruje w całości do reszty pokoju:
//   { t: 'graf' | 'seg',            rodzaj ('seg' = drzewo przedziałowe z prostokątnymi węzłami)
//     d: 0 | 1,                     czy krawędzie są skierowane
//     r: promień węzła,             (dla 'seg' zamiast tego q: [szerokość, wysokość] węzła)
//     b: [szerokość, wysokość],     rozmiar całego rysunku
//     n: [[x, y, napis, przedział?], …],
//     e: [[od, do, waga?], …] }     numery węzłów od 0
// Współrzędne są w pikselach tablicy wzorcowej (szerokiej na 1400 px).
(function (global) {
    'use strict';

    const FONT = '"JetBrains Mono", monospace';
    const TLO_TABLICY = '#2c2e32';
    const TLO_WEZLA = '#383b40';
    const NAPIS = '#e9e5db';
    const OPIS = '#b3aea3';
    const WAGA = '#dccb86';
    const MARGINES = 12;

    // ── Budowanie grafów ──

    // Wagi są stałe dla danego grafu (ten sam wzór u każdego i przy każdym wstawieniu).
    function dodajWagi(e) {
        let z = 7 + e.length * 31;
        return e.map(([u, v]) => {
            z = (z * 1103515245 + 12345) % 2147483648;
            return [u, v, 1 + Math.floor(z / 65536) % 15];
        });
    }

    // punkty: [[x, y], …], krawedzie: '1-2 1-3 …' (albo '1>2' dla skierowanych)
    function graf(punkty, krawedzie, opcje) {
        const r = (opcje && opcje.r) || 25;
        const d = krawedzie.indexOf('>') !== -1 ? 1 : 0;
        const e = krawedzie.trim().split(/\s+/).map(k => k.split(/[->]/).map(x => Number(x) - 1));
        const odstep = r + MARGINES;
        const minX = Math.min(...punkty.map(p => p[0])), maxX = Math.max(...punkty.map(p => p[0]));
        const minY = Math.min(...punkty.map(p => p[1])), maxY = Math.max(...punkty.map(p => p[1]));
        return {
            t: 'graf', d, r,
            b: [Math.round(maxX - minX + 2 * odstep), Math.round(maxY - minY + 2 * odstep)],
            n: punkty.map((p, i) => [Math.round(p[0] - minX + odstep), Math.round(p[1] - minY + odstep), String(i + 1)]),
            e: dodajWagi(e)
        };
    }

    // ojcowie: rodzic wierzchołka 2, 3, 4, … (korzeniem jest 1). Liście dostają kolejne
    // miejsca od lewej, a rodzic staje pośrodku swoich synów.
    function drzewo(ojcowie, opcje) {
        const dx = (opcje && opcje.dx) || 78, dy = (opcje && opcje.dy) || 100;
        const n = ojcowie.length + 1;
        const synowie = Array.from({ length: n + 1 }, () => []);
        ojcowie.forEach((p, i) => synowie[p].push(i + 2));
        const punkty = new Array(n);
        let lisc = 0;
        (function ustaw(v, gl) {
            for (const s of synowie[v]) ustaw(s, gl + 1);
            const s = synowie[v];
            const x = s.length ? (punkty[s[0] - 1][0] + punkty[s[s.length - 1] - 1][0]) / 2 : dx * lisc++;
            punkty[v - 1] = [x, dy * gl];
        })(1, 0);
        return graf(punkty, ojcowie.map((p, i) => p + '-' + (i + 2)).join(' '), opcje);
    }

    // Drzewo przedziałowe jak w kodzie: korzeń 1, synowie 2v i 2v+1, liście to pozycje 0…n-1.
    function drzewoPrzedzialowe(liscie) {
        const [qw, qh, dx] = liscie <= 4 ? [108, 88, 134] : liscie <= 8 ? [94, 80, 112] : [74, 70, 83];
        const dy = qh + 46;
        const n = [], e = [];
        for (let v = 1; v < 2 * liscie; v++) {
            const gl = Math.floor(Math.log2(v));
            const dl = liscie >> gl;                    // ile liści jest pod węzłem
            const lewy = (v - (1 << gl)) * dl;
            n.push([
                Math.round(MARGINES + qw / 2 + (lewy + (dl - 1) / 2) * dx),
                Math.round(MARGINES + qh / 2 + gl * dy),
                String(v),
                dl === 1 ? '[' + lewy + ']' : '[' + lewy + ', ' + (lewy + dl - 1) + ']'
            ]);
            if (v > 1) e.push([(v >> 1) - 1, v - 1]);
        }
        const poziomy = Math.log2(liscie);
        return {
            t: 'seg', d: 0, q: [qw, qh],
            b: [Math.round((liscie - 1) * dx + qw + 2 * MARGINES), Math.round(poziomy * dy + qh + 2 * MARGINES)],
            n, e
        };
    }

    // n punktów na elipsie, pierwszy na górze, dalej zgodnie z ruchem wskazówek zegara
    function okrag(n, rx, ry) {
        return Array.from({ length: n }, (_, i) => {
            const a = -Math.PI / 2 + i * 2 * Math.PI / n;
            return [rx * Math.cos(a), (ry || rx) * Math.sin(a)];
        });
    }
    function kazdyZKazdym(n, znak) {
        const k = [];
        for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) k.push(i + znak + j);
        return k.join(' ');
    }
    function siatka(wiersze, kolumny, odstep) {
        const p = [], k = [];
        for (let i = 0; i < wiersze; i++) for (let j = 0; j < kolumny; j++) {
            const v = i * kolumny + j + 1;
            p.push([j * odstep, i * odstep]);
            if (j + 1 < kolumny) k.push(v + '-' + (v + 1));
            if (i + 1 < wiersze) k.push(v + '-' + (v + kolumny));
        }
        return graf(p, k.join(' '));
    }

    // ── Lista gotowców (kolejność = kolejność w menu) ──
    const GRUPY = [
        {
            nazwa: 'Drzewa przedziałowe',
            grafy: [
                { nazwa: '4 liście', g: () => drzewoPrzedzialowe(4) },
                { nazwa: '8 liści', g: () => drzewoPrzedzialowe(8) },
                { nazwa: '16 liści', g: () => drzewoPrzedzialowe(16) }
            ]
        },
        {
            nazwa: 'Drzewa',
            grafy: [
                { nazwa: 'Zwykłe, 10 w.', g: () => drzewo([1, 1, 1, 2, 2, 3, 4, 4, 4]) },
                { nazwa: 'Szerokie, 13 w.', g: () => drzewo([1, 1, 1, 1, 2, 2, 2, 3, 4, 4, 4, 5], { dy: 120 }) },
                { nazwa: 'Głębokie, 12 w.', g: () => drzewo([1, 1, 2, 4, 4, 4, 5, 8, 8, 9, 3], { dx: 92, dy: 84 }) },
                { nazwa: 'Duże, 20 w.', g: () => drzewo([1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 4, 5, 5, 7, 8, 8, 10, 12], { dy: 110 }) },
                { nazwa: 'Binarne, 15 w.', g: () => drzewo([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]) },
                {
                    nazwa: 'Bez korzenia, 11 w.',
                    g: () => graf([[250, 150], [120, 90], [140, 240], [390, 120], [0, 20], [10, 160], [60, 340], [230, 330], [480, 20], [530, 150], [420, 250]],
                        '1-2 1-3 1-4 2-5 2-6 3-7 3-8 4-9 4-10 4-11')
                },
                {
                    nazwa: 'Gąsienica, 12 w.',
                    g: () => graf([[0, 110], [120, 110], [240, 110], [360, 110], [480, 110], [80, 0], [160, 0], [240, 220], [320, 0], [400, 0], [440, 220], [520, 220]],
                        '1-2 2-3 3-4 4-5 2-6 2-7 3-8 4-9 4-10 5-11 5-12')
                }
            ]
        },
        {
            nazwa: 'DAG-i',
            grafy: [
                {
                    nazwa: 'Mały, 6 w.',
                    g: () => graf([[0, 90], [130, 0], [130, 180], [270, 90], [410, 0], [410, 180]],
                        '1>2 1>3 2>4 3>4 2>5 4>5 4>6 3>6')
                },
                {
                    nazwa: 'Diamenty, 10 w.',
                    g: () => graf([[0, 80], [100, 0], [100, 160], [200, 80], [300, 0], [300, 160], [400, 80], [500, 0], [500, 160], [600, 80]],
                        '1>2 1>3 2>4 3>4 4>5 4>6 5>7 6>7 7>8 7>9 8>10 9>10')
                },
                {
                    nazwa: 'Warstwy, 10 w.',
                    g: () => graf([[0, 70], [0, 210], [160, 0], [160, 140], [160, 280], [320, 0], [320, 140], [320, 280], [480, 70], [480, 210]],
                        '1>3 1>4 2>4 2>5 3>6 3>7 4>7 5>7 5>8 6>9 7>9 7>10 8>10')
                },
                {
                    nazwa: 'Zależności, 9 w.',
                    g: () => graf([[0, 0], [150, 0], [330, 30], [40, 120], [200, 130], [350, 150], [0, 250], [170, 260], [320, 270]],
                        '1>4 2>4 2>5 3>5 3>6 4>7 4>8 5>8 5>9 6>9')
                },
                { nazwa: 'Gęsty, 6 w.', g: () => graf([[0, 130], [120, 0], [120, 260], [330, 0], [330, 260], [450, 130]], kazdyZKazdym(6, '>')) }
            ]
        },
        {
            nazwa: 'Grafy rzadkie',
            grafy: [
                {
                    nazwa: 'Rzadki, 10 w.',
                    g: () => graf([[0, 60], [130, 0], [120, 140], [260, 70], [400, 0], [390, 150], [530, 80], [30, 250], [180, 270], [330, 270]],
                        '1-2 1-3 2-4 3-4 4-5 4-6 5-7 3-8 8-9 6-10 6-7')
                },
                {
                    nazwa: 'Mosty i cykle, 11 w.',
                    g: () => graf([[0, 60], [90, 0], [90, 130], [210, 65], [330, 65], [420, 0], [510, 65], [420, 130], [330, 200], [230, 220], [430, 240]],
                        '1-2 2-3 1-3 2-4 3-4 4-5 5-6 6-7 7-8 5-8 5-9 9-10 9-11')
                },
                {
                    nazwa: 'Niespójny, 12 w.',
                    g: () => graf([[0, 0], [120, 20], [50, 120], [150, 150], [270, 0], [390, 30], [270, 130], [390, 160], [510, 0], [500, 120], [0, 230], [120, 250]],
                        '1-2 1-3 2-3 3-4 5-6 5-7 6-8 7-8 9-10 11-12')
                },
                { nazwa: 'Cykl, 8 w.', g: () => graf(okrag(8, 150), '1-2 2-3 3-4 4-5 5-6 6-7 7-8 1-8') }
            ]
        },
        {
            nazwa: 'Zwykłe grafy',
            grafy: [
                {
                    nazwa: 'Mały, 6 w.',
                    g: () => graf([[0, 90], [120, 0], [120, 180], [270, 0], [270, 180], [390, 90]], '1-2 1-3 2-3 2-4 3-5 4-5 4-6 5-6')
                },
                {
                    nazwa: 'Zwykły, 8 w.',
                    g: () => graf([[0, 100], [130, 0], [140, 200], [250, 100], [380, 0], [390, 200], [510, 40], [520, 170]],
                        '1-2 1-3 2-4 3-4 2-5 3-6 4-5 4-6 5-7 6-8 7-8 5-6')
                },
                {
                    nazwa: 'Średni, 12 w.',
                    g: () => graf([[0, 80], [130, 0], [110, 170], [240, 90], [370, 0], [360, 180], [500, 80], [630, 0], [620, 170], [40, 290], [230, 290], [480, 290]],
                        '1-2 1-3 2-3 2-4 3-4 2-5 4-5 4-6 5-7 6-7 5-8 7-8 7-9 8-9 3-10 3-11 10-11 6-11 6-12 9-12')
                },
                {
                    nazwa: 'Dwudzielny, 4 + 5',
                    g: () => graf([[0, 40], [0, 130], [0, 220], [0, 310], [260, 0], [260, 88], [260, 176], [260, 264], [260, 352]],
                        '1-5 1-6 1-8 2-5 2-7 3-6 3-7 3-9 4-8 4-9')
                },
                { nazwa: 'Siatka 4 × 5', g: () => siatka(4, 5, 100) },
                {
                    nazwa: 'Skierowany, 9 w.',
                    g: () => graf([[0, 0], [130, 60], [0, 130], [270, 0], [400, 60], [270, 140], [540, 0], [540, 130], [140, 220]],
                        '1>2 2>3 3>1 2>4 4>5 5>6 6>4 5>7 7>8 8>5 3>9 9>6')
                }
            ]
        },
        {
            nazwa: 'Grafy gęste',
            grafy: [
                { nazwa: 'Pełny K5', g: () => graf(okrag(5, 160), kazdyZKazdym(5, '-')) },
                { nazwa: 'Pełny K6', g: () => graf(okrag(6, 180), kazdyZKazdym(6, '-')) },
                {
                    nazwa: 'Gęsty, 8 w.',
                    g: () => graf(okrag(8, 215), '1-2 2-3 3-4 4-5 5-6 6-7 7-8 1-8 1-3 1-4 1-6 2-4 2-5 2-7 3-6 3-8 4-7 5-7 5-8 6-8')
                },
                {
                    nazwa: 'Pełny K3,4',
                    g: () => graf([[70, 0], [210, 0], [350, 0], [0, 220], [140, 220], [280, 220], [420, 220]],
                        '1-4 1-5 1-6 1-7 2-4 2-5 2-6 2-7 3-4 3-5 3-6 3-7')
                }
            ]
        }
    ];

    // ── Rysowanie ──

    function odcinekPunkt(px, py, ax, ay, bx, by) {
        const dx = bx - ax, dy = by - ay;
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(px - ax - t * dx, py - ay - t * dy);
    }

    // Waga stoi na swojej krawędzi tam, gdzie ma najdalej do innych krawędzi, węzłów
    // i już postawionych wag — w gęstych grafach środek krawędzi to zwykle skrzyżowanie.
    const miejscaWag = new WeakMap();
    function ustawWagi(g) {
        let miejsca = miejscaWag.get(g);
        if (miejsca) return miejsca;
        miejsca = [];
        g.e.forEach(([u, v], i) => {
            const a = g.n[u], b = g.n[v];
            let naj = null;
            for (const t of [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.26, 0.74]) {
                const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
                let luz = 40;
                g.e.forEach(([p, q], j) => {
                    if (j !== i) luz = Math.min(luz, odcinekPunkt(x, y, g.n[p][0], g.n[p][1], g.n[q][0], g.n[q][1]));
                });
                for (const w of g.n) luz = Math.min(luz, Math.hypot(x - w[0], y - w[1]) - g.r);
                for (const m of miejsca) luz = Math.min(luz, Math.hypot(x - m[0], y - m[1]) - 14);
                luz -= Math.abs(t - 0.5) * 8;           // przy podobnym luzie wygrywa środek
                if (!naj || luz > naj[2]) naj = [x, y, luz];
            }
            miejsca.push(naj);
        });
        miejscaWag.set(g, miejsca);
        return miejsca;
    }

    function zaokraglony(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    // Rysuje graf od punktu (0, 0) w jego własnych jednostkach — położenie i skalę
    // ustawia wcześniej ten, kto woła (translate + scale).
    // opcje: { kolor, numery: czy pisać numery/przedziały, wagi: czy pisać wagi }
    function rysuj(ctx, g, opcje) {
        const kolor = opcje.kolor || '#d7e0d9';
        const numery = opcje.numery !== false;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Krawędzie — pod węzłami, lekko przygaszone, żeby węzły były na pierwszym planie
        ctx.strokeStyle = kolor;
        ctx.fillStyle = kolor;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        const groty = [];
        for (const [u, v] of g.e) {
            const a = g.n[u], b = g.n[v];
            let kx = b[0], ky = b[1];
            if (g.d) {
                const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
                const ux = (b[0] - a[0]) / dl, uy = (b[1] - a[1]) / dl;
                const cx = b[0] - ux * (g.r + 3), cy = b[1] - uy * (g.r + 3);   // czubek strzałki
                groty.push([cx, cy, ux, uy]);
                kx = cx - ux * 10;
                ky = cy - uy * 10;
            }
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(kx, ky);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
        for (const [x, y, ux, uy] of groty) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - ux * 15 - uy * 7, y - uy * 15 + ux * 7);
            ctx.lineTo(x - ux * 11, y - uy * 11);
            ctx.lineTo(x - ux * 15 + uy * 7, y - uy * 15 - ux * 7);
            ctx.closePath();
            ctx.fill();
        }

        if (opcje.wagi && g.t !== 'seg') {
            ctx.font = '700 17px ' + FONT;
            ustawWagi(g).forEach(([x, y], i) => {
                const napis = String(g.e[i][2]);
                const sz = napis.length * 10.5 + 8;
                ctx.fillStyle = TLO_TABLICY;
                zaokraglony(ctx, x - sz / 2, y - 12, sz, 24, 7);
                ctx.fill();
                ctx.fillStyle = WAGA;
                ctx.fillText(napis, x, y + 1);
            });
        }

        ctx.strokeStyle = kolor;
        for (const [x, y, napis, przedzial] of g.n) {
            ctx.fillStyle = TLO_WEZLA;
            if (g.t === 'seg') {
                const [qw, qh] = g.q;
                zaokraglony(ctx, x - qw / 2, y - qh / 2, qw, qh, 12);
                ctx.fill();
                ctx.stroke();
                if (!numery) continue;
                // Środek węzła zostaje pusty — tam wpisuje się mazakiem wartość
                const maly = qw < 80 ? 13 : 15;
                ctx.fillStyle = OPIS;
                ctx.font = '500 ' + maly + 'px ' + FONT;
                ctx.fillText(przedzial, x, y + qh / 2 - maly * 0.85);
                ctx.textAlign = 'left';
                ctx.fillText(napis, x - qw / 2 + 8, y - qh / 2 + maly * 0.95);
                ctx.textAlign = 'center';
            } else {
                ctx.beginPath();
                ctx.arc(x, y, g.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                if (!numery) continue;
                ctx.fillStyle = NAPIS;
                ctx.font = '600 21px ' + FONT;
                ctx.fillText(napis, x, y + 1);
            }
        }
        ctx.restore();
    }

    global.TablicaGrafy = { GRUPY, rysuj, odcinekPunkt, ustawWagi };
})(typeof window !== 'undefined' ? window : globalThis);
