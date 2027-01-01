/* Rysunki powiadomień kalendarza (styl „Tablica”): ikona 192×192 i duży obrazek 1350×675 z prawdziwą godziną lekcji.
   Czyste canvas 2D, więc działa w service workerze (sw.js) i na stronie (karta z prośbą o zgodę).
   Powiadomienie ze skryptu: { k: rodzaj, d: dane }, gdzie d = { s: termin, s0: poprzedni termin, m: minuty, kto, kto0,
   w: co tydzień, za: ile minut zostało } albo dla planu dnia { s, e, n: liczba lekcji, l: [[imię, godzina, minuty]] }. */
const RYSUNKI = (() => {
    const K = {
        obud: '#2A2B2E', gora: '#3A3B40', cien: '#121314', plyta: '#1A1B1D',
        // klawisz: [góra, bok, ścianka, krawędź, kolor napisu]
        zielen: ['#5A9E6C', '#4B8A5C', '#3D744D', '#6DAE7E', '#08170D'],
        kosc: ['#DCD6C8', '#C3BCAD', '#A9A293', '#EDE8DC', '#2A2723'],
        grafit: ['#3D4045', '#303236', '#26282B', '#4A4D53', '#E9E5DB'],
        szalwia: ['#94A895', '#7E927F', '#697C6A', '#A5B7A6', '#18201A'],
        miod: ['#C9AD66', '#AC9253', '#8C7642', '#DAC285', '#241B07'],
        roz: ['#C47683', '#A6616D', '#874D57', '#D68E99', '#24090E']
    };
    const KOLOR = { nowa: 'zielen', nrez: 'zielen', n30: 'zielen', zmiana: 'miod', odwolana: 'roz', nauczyciel: 'szalwia', nrano: 'miod' };
    const MONO = '"JetBrains Mono", monospace', SYNE = 'Syne, sans-serif', DM = '"DM Sans", sans-serif';
    const DNI = ['ND', 'PON', 'WT', 'ŚR', 'CZW', 'PT', 'SOB'];
    const MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
    const plotno = (w, h) => (typeof document === 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));

    /* ─── litery i klawisze ─── */
    const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); c.fill(); };
    /** max = szerokość miejsca: dłuższy napis najpierw się zmniejsza (najwyżej do 60%), potem kończy się „…” */
    function napis(c, t, x, y, { px = 48, waga = 700, font = MONO, kol, max = 0, wys = 'left', linia = 'alphabetic', moc = 1 } = {}) {
        const kroj = (p) => { c.font = `${waga} ${p}px ${font}`; };
        kroj(px);
        if (max && c.measureText(t).width > max) {
            kroj(Math.max(Math.floor(px * max / c.measureText(t).width), Math.round(px * .6)));
            while (t.length > 2 && c.measureText(t).width > max) t = t.replace(/…$/, '').slice(0, -1).trimEnd() + '…';
        }
        c.fillStyle = kol; c.textAlign = wys; c.textBaseline = linia; c.globalAlpha = moc;
        c.fillText(t, x, y);
        c.globalAlpha = 1;
    }
    /** wc = wciśnięty: niska ścianka (to, czego już nie ma) */
    function klawisz(c, x, y, w, h, kol, { r, kb, ks, kt, cien }, wc) {
        if (wc) { const d = kb - 8; y += d; h -= d; kb = 8; cien = 2; }
        rr(c, x, y + cien, w, h, r, K.cien);
        rr(c, x, y, w, h, r, kol[2]); rr(c, x, y, w, h - kb, r, kol[1]);
        const rf = Math.max(r - ks * .6, 8);
        rr(c, x + ks, y, w - 2 * ks, h - kb, rf, kol[3]); rr(c, x + ks, y + kt, w - 2 * ks, h - kb - kt, rf, kol[0]);
        return { x: x + ks, y, w: w - 2 * ks, h: h - kb, cx: x + w / 2, cy: y + (h - kb) / 2 + 2, kol };
    }
    const kreska = (c, d, kol, gr) => { c.strokeStyle = kol; c.lineWidth = gr; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
    const ZNAK = {                                                 // rysowane w kwadracie 24×24
        plus: 'M12 5v14M5 12h14', krzyz: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
        zamiana: 'M4.5 8.5h14M15 5l3.5 3.5L15 12M19.5 16h-14M9 12.5L5.5 16 9 19.5',
        osoby: 'M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3.5 19c.3-3.3 2.5-5 5.5-5s5.2 1.7 5.5 5M16 5a3 3 0 0 1 0 5.7M17.5 14.3c1.8.7 2.9 2.3 3.1 4.7'
    };
    function znak(c, n, cx, cy, bok, kol, gr) { c.save(); c.translate(cx - bok / 2, cy - bok / 2); c.scale(bok / 24, bok / 24); kreska(c, ZNAK[n], kol, gr); c.restore(); }
    /** godzina po polsku: duże 17 i małe 00 w górze */
    function godz(c, t, cx, yb, px, kol, moc = 1) {
        const [g, m] = t.split(':'), pm = px * .5;
        c.font = `700 ${px}px ${MONO}`; const wg = c.measureText(g).width;
        c.font = `700 ${pm}px ${MONO}`; const wm = c.measureText(m).width;
        const x = cx - (wg + wm + px * .04) / 2;
        napis(c, g, x, yb, { px, kol, moc }); napis(c, m, x + wg + px * .04, yb - px * .365, { px: pm, kol, moc });
    }

    /* ─── dane lekcji → napisy ─── */
    const dz = (s) => { const [r, m, d] = s.slice(0, 10).split('-').map(Number); return { d, m, tyg: DNI[new Date(Date.UTC(r, m - 1, d)).getUTCDay()] }; };
    const gg = (s) => s.slice(11, 16);
    const skrot = (s) => { const x = dz(s); return x.tyg + ' ' + x.d; };
    const inicjaly = (n) => String(n || '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('') || '?';
    const odmiana = (n, jeden, kilka, wiele) => (n === 1 ? jeden : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? kilka : wiele);

    /* ─── ikona: cztery klawisze 1 7 / 0 0 ─── */
    function ikona(k, d) {
        const p = plotno(192, 192), c = p.getContext('2d'), kol = K[KOLOR[k]];
        rr(c, 2, 8, 188, 184, 44, K.cien); rr(c, 2, 2, 188, 184, 44, K.gora); rr(c, 2, 4, 188, 182, 43, K.obud);
        gg(d.s).replace(':', '').split('').forEach((z, i) => {
            const q = klawisz(c, 13 + (i % 2) * 85, 13 + (i >> 1) * 83, 80, 76, i < 2 ? kol : K.kosc, { r: 20, kb: 11, ks: 7, kt: 3, cien: 3 }, k === 'odwolana' && i > 1);
            napis(c, z, q.cx, q.cy + 3, { px: 58, kol: q.kol[4], wys: 'center', linia: 'middle' });
        });
        return p;
    }

    /* ─── obrazek: duże klawisze jak na stronie głównej ─── */
    const W = 1350, H = 675, X = 56, Y = 54, H1 = 336, H2 = H - 2 * Y - H1 - 32;
    const DUZY = { r: 46, kb: 32, ks: 18, kt: 8, cien: 9 };
    function obudowa() {
        const p = plotno(W, H), c = p.getContext('2d');
        c.fillStyle = K.obud; c.fillRect(0, 0, W, H);
        rr(c, 24, 24, W - 48, H - 48, 54, '#101112'); rr(c, 24, 29, W - 48, H - 53, 54, K.plyta);
        return [p, c];
    }
    function legenda(c, q, { gora = '', srodek = '', dol = '', g = '', zn = '', px = 150, skres = false, moc = 1 }) {
        const il = q.kol[4], x = q.x + 26, max = q.w - 48, cy = q.y + q.h / 2 + (gora && !dol ? 34 : !gora && dol ? -22 : 8);
        if (gora) napis(c, gora, x, q.y + 68, { px: 48, waga: 500, kol: il, max, moc: .72 * moc });
        if (dol) napis(c, dol, x, q.y + q.h - 30, { px: 48, waga: 500, font: DM, kol: il, max, moc: .8 * moc });
        if (g) godz(c, g, q.cx, cy + px * .36, px, il, moc);
        if (srodek) napis(c, srodek, q.cx, cy, { px, kol: il, wys: 'center', linia: 'middle', max, moc });
        if (zn) znak(c, zn, q.cx, cy, 190, il, 2.5);
        if (skres) kreska(c, `M${q.x + 40} ${cy}H${q.x + q.w - 40}`, K.roz[0], 12);
    }
    function szeroki(c, q, t, p) {
        napis(c, t, q.x + 30, q.y + q.h / 2 - 4, { px: 66, font: SYNE, kol: q.kol[4], max: q.w - 60 });
        napis(c, p, q.x + 30, q.y + q.h / 2 + 58, { px: 48, waga: 500, font: DM, kol: q.kol[4], moc: .8, max: q.w - 60 });
    }
    /** dwa klawisze, wysoki po prawej i szeroki na dole */
    function pad(a, b, wysoki, [t, p], { ka = 'kosc', kb = 'kosc', kw = 'zielen', ks = 'szalwia', wc = false } = {}) {
        const [k, c] = obudowa(), g = 24, wt = 300, wl = (W - 2 * X - wt - 2 * g) / 2;
        legenda(c, klawisz(c, X, Y, wl, H1, K[ka], DUZY, a.wc), a);
        legenda(c, klawisz(c, X + wl + g, Y, wl, H1, K[kb], DUZY, b.wc), b);
        legenda(c, klawisz(c, W - X - wt, Y, wt, H1 + H2 + g, K[kw], DUZY), wysoki);
        szeroki(c, klawisz(c, X, Y + H1 + g, 2 * wl + g, H2, K[ks], DUZY, wc), t, p);
        return k;
    }
    /** rząd lekcji i szeroki klawisz z podsumowaniem */
    function rzad(lekcje, [t, p]) {
        const [k, c] = obudowa(), g = 18, n = lekcje.length, w = (W - 2 * X - (n - 1) * g) / n;
        lekcje.forEach(([kto, o, min], i) => {
            const q = klawisz(c, X + i * (w + g), Y, w, H1, K[i ? 'kosc' : 'zielen'], { ...DUZY, ks: 14, r: 38 });
            const dol = { px: 46, kol: q.kol[4], wys: 'center', max: q.w - 20 };
            napis(c, kto, q.cx, q.y + 78, { ...dol, waga: 600 });
            godz(c, o, q.cx, q.cy + 46, 118, q.kol[4]);
            napis(c, min + ' min', q.cx, q.y + q.h - 30, { ...dol, waga: 500, font: DM, moc: .8 });
        });
        szeroki(c, klawisz(c, X, Y + H1 + 24, W - 2 * X, H2, K.grafit, DUZY), t, p);
        return k;
    }
    const dzien = (s, o) => { const x = dz(s); return { gora: x.tyg, srodek: String(x.d), dol: MIES[x.m - 1], px: 164, ...o }; };
    const ile = (d) => d.m + ' min' + (d.w ? ', co tydzień' : '');
    const nowa = (d) => pad(dzien(d.s), { gora: 'godz.', g: gg(d.s), px: 190 }, { zn: 'plus', dol: d.w ? 'nowe' : 'nowa' }, [d.kto, ile(d)]);
    const OBRAZ = {
        nowa, nrez: nowa,
        zmiana: (d) => pad({ gora: skrot(d.s0), g: gg(d.s0), dol: 'było', px: 128, wc: 1, moc: .6 }, { gora: skrot(d.s), g: gg(d.s), dol: 'jest', px: 148 },
            { zn: 'zamiana', dol: 'zmiana' }, [d.kto, ile(d)], { ka: 'grafit', kw: 'miod' }),
        odwolana: (d) => pad(dzien(d.s, { wc: 1, moc: .5 }), { gora: 'godz.', g: gg(d.s), px: 180, wc: 1, moc: .5, skres: 1 },
            { zn: 'krzyz', dol: 'odwołana' }, [d.kto, ile(d)], { ka: 'grafit', kb: 'grafit', kw: 'roz', ks: 'grafit', wc: 1 }),
        nauczyciel: (d) => pad({ gora: 'do tej pory', srodek: inicjaly(d.kto0), px: 160, wc: 1, moc: .6 }, { gora: 'teraz', srodek: inicjaly(d.kto), px: 180 },
            { zn: 'osoby', dol: 'zmiana' }, [d.kto, skrot(d.s).toLowerCase() + ' ' + MIES[dz(d.s).m - 1] + ', ' + gg(d.s)], { ka: 'grafit' }),
        n30: (d) => pad({ gora: 'godz.', srodek: gg(d.s).slice(0, 2), px: 196 }, { gora: 'min', srodek: gg(d.s).slice(3), px: 196 },
            { gora: 'za', srodek: String(d.za), dol: odmiana(d.za, 'minutę', 'minuty', 'minut'), px: 168 }, [d.kto, ile(d)]),
        nrano: (d) => rzad(d.l, [d.n + ' ' + odmiana(d.n, 'lekcja', 'lekcje', 'lekcji') + ' dzisiaj', gg(d.s) + '–' + gg(d.e)])
    };
    return { ikona, obraz: (k, d) => OBRAZ[k](d), umie: (k) => !!OBRAZ[k] };
})();
