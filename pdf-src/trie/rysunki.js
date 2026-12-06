/*
 * Rysunki do prezentacji o drzewie Trie (T-Olimpians):
 *   trie()       — Trie na napisach (SVG): litery w węzłach, koniec słowa, liczniki, listy indeksów, ścieżki,
 *   trieBin()    — Trie binarne (SVG): lewe dziecko = bit 0, prawe = bit 1, w liściach wartości liczb,
 *   wezelTab()   — „anatomia” węzła: tablica dzieci + pola,
 *   legenda()    — opis kolorów węzłów,
 *   bity()       — liczba rozpisana na bity (z numerami bitów).
 * Style są w CSS (eksport CSS) — budowanie prezentacji dokleja je przez D.build({ css }).
 */
const { esc, arr } = require('../prezentacja_lib');

// ---------------------------------------------------------------- model drzewa

function wezel(c, pref, d) {
    return { c, pref, d, ch: new Map(), end: 0, pass: 0, idx: [] };
}

// Trie ze słów (napisów albo tablic znaków). Korzeń też liczy słowa (pass = N), ale tego nie rysujemy.
function zbuduj(slowa) {
    const root = wezel('', '', 0);
    slowa.forEach((w, i) => {
        let v = root;
        root.pass++;
        root.idx.push(i);
        for (const c of w) {
            if (!v.ch.has(c)) v.ch.set(c, wezel(c, v.pref + c, v.d + 1));
            v = v.ch.get(c);
            v.pass++;
            v.idx.push(i);
        }
        v.end++;
    });
    return root;
}

function znajdz(root, pref) {
    let v = root;
    for (const c of pref) {
        v = v.ch.get(c);
        if (!v) return null;
    }
    return v;
}

function wszystkie(root) {
    const out = [];
    (function go(v) { out.push(v); [...v.ch.values()].forEach(go); })(root);
    return out;
}

const posortowane = (v) => [...v.ch.values()].sort((a, b) => (a.c < b.c ? -1 : a.c > b.c ? 1 : 0));

// ---------------------------------------------------------------- rysowanie (wspólne)

const CW = 0.61; // szerokość znaku JetBrains Mono względem rozmiaru czcionki

/*
 * Rysuje drzewo z ustawionymi już pozycjami (v._x, v._y). o.klasy(v) — klasy węzła, o.krawedz(v) — klasy
 * krawędzi od rodzica do v, o.prawy(v) — plakietka obok węzła [tekst, 'p'|'e'|'i'], o.pod(v) — napis pod węzłem
 * [tekst, klasa], o.etykieta(v) — tekst w węźle.
 */
function rysuj(root, kids, o, W, H) {
    const r = o.r, fs = o.fs;
    const out = [];
    const all = [];
    (function go(v) { all.push(v); kids(v).forEach(go); })(root);
    for (const v of all) for (const ch of kids(v)) {
        const k = o.krawedz(ch, v);
        out.push(`<line class="ed ${k}" x1="${v._x.toFixed(1)}" y1="${(v._y + r).toFixed(1)}" x2="${ch._x.toFixed(1)}" y2="${(ch._y - r).toFixed(1)}"/>`);
    }
    for (const v of all) {
        const cls = o.klasy(v);
        const lab = o.etykieta(v);
        const x = v._x, y = v._y;
        let g = '';
        if (v.d === 0) {
            const w = Math.max(o.rootW, Math.round(lab.length * 13 * CW + 22));
            g += `<rect class="b" x="${(x - w / 2).toFixed(1)}" y="${(y - r).toFixed(1)}" width="${w}" height="${2 * r}" rx="${r}"/>`;
            g += `<text class="l" x="${x.toFixed(1)}" y="${(y + 4.6).toFixed(1)}" text-anchor="middle" style="font-size:13px">${esc(lab)}</text>`;
        } else {
            g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
            g += `<text class="l" x="${x.toFixed(1)}" y="${(y + fs * 0.36).toFixed(1)}" text-anchor="middle" style="font-size:${fs}px">${esc(lab)}</text>`;
            if (cls.includes('miss')) {
                const q = r * 0.62;
                g += `<line class="xx" x1="${(x - q).toFixed(1)}" y1="${(y - q).toFixed(1)}" x2="${(x + q).toFixed(1)}" y2="${(y + q).toFixed(1)}"/>`;
            }
        }
        const pr = v.d === 0 ? null : o.prawy(v);
        if (pr && pr[0] !== '' && pr[0] != null) {
            const t = String(pr[0]);
            const bw = Math.round(t.length * o.bfs * CW + 10), bh = o.bfs + 8;
            const bx = x + r * 0.62, by = y - r - 6;
            g += `<g class="bdg ${pr[1] || 'p'}"><rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw}" height="${bh}" rx="${bh / 2}"/>`
                + `<text x="${(bx + bw / 2).toFixed(1)}" y="${(by + bh / 2 + o.bfs * 0.36).toFixed(1)}" text-anchor="middle" style="font-size:${o.bfs}px">${esc(t)}</text></g>`;
        }
        const pd = o.pod(v);
        if (pd && pd[0] !== '' && pd[0] != null) {
            out.push(`<text class="pod ${pd[1] || ''}" x="${x.toFixed(1)}" y="${(y + r + o.pfs + 3).toFixed(1)}" text-anchor="middle" style="font-size:${o.pfs}px">${esc(String(pd[0]))}</text>`);
        }
        out.push(`<g class="nd ${cls}">${g}</g>`);
    }
    // napisy pod węzłami mają być na wierzchu krawędzi, ale pod węzłami — kolejność: krawędzie, napisy, węzły
    const edges = out.filter((s) => s.startsWith('<line'));
    const pods = out.filter((s) => s.startsWith('<text'));
    const nds = out.filter((s) => s.startsWith('<g'));
    const maxPx = o.width ?? Math.round(W * (o.zoom ?? 1));
    return `<div class="triebox"><svg class="trie" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" style="width:min(100%, ${maxPx}px)" xmlns="http://www.w3.org/2000/svg">${edges.join('')}${pods.join('')}${nds.join('')}</svg></div>`;
}

// Domyślne opcje i obsługa skrótów: sciezka, nowe/przed, usun, brak, liczniki, konce, indeksy, prefiksy, hit.
function opcje(root, o, ghosts) {
    const r = o.r ?? 19;
    const pathSet = new Set();
    if (o.sciezka != null) {
        pathSet.add('');
        let v = root;
        for (const c of o.sciezka) {
            v = v.ch.get(c) || (ghosts.get(v) && ghosts.get(v).c === c ? ghosts.get(v) : null);
            if (!v) break;
            pathSet.add(v.pref);
        }
    }
    const przed = o.przed ? new Set(wszystkie(zbuduj(o.przed)).map((v) => v.pref)) : null;
    const po = o.usun ? new Set(wszystkie(zbuduj(o.usun)).map((v) => v.pref)) : null;
    const hit = new Set([].concat(o.hit || []));
    const dimOff = o.dim === true;
    const klasy = (v) => {
        const k = [];
        if (v.d === 0) k.push('root');
        if (v.ghost) k.push('miss');
        else {
            if (v.end > 0 && o.konceKolor !== false) k.push('end');
            if (przed && !przed.has(v.pref)) k.push('new');
            if (po && !po.has(v.pref)) k.push('cut');
        }
        if (pathSet.has(v.pref) && !v.ghost) k.push('on');
        if (hit.has(v.pref)) k.push('hit');
        if (dimOff && !pathSet.has(v.pref) && !hit.has(v.pref)) k.push('dim');
        if (o.klasy) k.push(o.klasy(v) || '');
        return k.join(' ');
    };
    const krawedz = (v) => {
        const k = [];
        if (v.ghost) k.push('miss');
        if (pathSet.has(v.pref) && !v.ghost) k.push('on');
        if (przed && !przed.has(v.pref)) k.push('new');
        if (po && !po.has(v.pref)) k.push('cut');
        if (dimOff && !pathSet.has(v.pref) && !v.ghost) k.push('dim');
        if (o.krawedz) k.push(o.krawedz(v) || '');
        return k.join(' ');
    };
    const prawy = (v) => {
        if (v.ghost) return null;
        if (o.prawy) return o.prawy(v);
        if (o.liczniki) return [v.pass, 'p'];
        if (o.konce && v.end > 0) return [v.end, 'e'];
        return null;
    };
    const pod = (v) => {
        if (v.ghost) return o.brakNapis === false ? null : ['brak', 'or'];
        if (o.pod) return o.pod(v);
        if (o.indeksy && v.d > 0) return [`{${v.idx.join(',')}}`, 'ix'];
        if (o.prefiksy && v.d > 0) return [v.pref, ''];
        if (o.konce && o.liczniki && v.end > 0) return [`kończy: ${v.end}`, 'tl'];
        return null;
    };
    return {
        r, fs: o.fs ?? 18, bfs: o.bfs ?? 13, pfs: o.pfs ?? 13, rootW: o.rootW ?? 84, width: o.width, zoom: o.zoom,
        klasy, krawedz, prawy, pod,
        etykieta: (v) => (v.d === 0 ? (o.korzen ?? 'korzeń') : o.etykieta ? o.etykieta(v) : v.c),
    };
}

// ---------------------------------------------------------------- Trie na napisach

/*
 * trie(slowa, o) — slowa: tablica napisów (albo gotowy korzeń z zbuduj()).
 * o.sciezka: 'kos' — ścieżka na pomarańczowo; o.brak: 'kre' — dorysuj brakujący węzeł przy szukaniu;
 * o.przed: [...] — węzły, których nie było w Trie z tych słów, są „nowe”; o.usun: [...] — słowa PO usunięciu,
 * węzły, których w nim nie ma, są „wycięte”; o.liczniki — plakietka z ilePrzechodzi; o.konce — z ileKonczy;
 * o.indeksy — listy indeksów pod węzłami; o.prefiksy — prefiks pod węzłem; o.hit — prefiks(y) do wyróżnienia;
 * o.dim — wszystko poza ścieżką przygaszone; o.slot, o.dy, o.r — rozmiary; o.width — maks. szerokość w px.
 */
function trie(slowa, o = {}) {
    const root = Array.isArray(slowa) ? zbuduj(slowa) : slowa;
    const ghosts = new Map();
    if (o.brak != null) {
        let v = root;
        for (const c of o.brak) {
            if (v.ch.has(c)) { v = v.ch.get(c); continue; }
            const g = wezel(c, v.pref + c, v.d + 1);
            g.ghost = true;
            ghosts.set(v, g);
            break;
        }
    }
    const kids = (v) => {
        const k = posortowane(v);
        if (ghosts.has(v)) { k.push(ghosts.get(v)); k.sort((a, b) => (a.c < b.c ? -1 : a.c > b.c ? 1 : 0)); }
        return k;
    };
    const op = opcje(root, o, ghosts);
    const slot = o.slot ?? 62, dy = o.dy ?? 68, top = (o.top ?? 14) + op.r;
    let leaf = 0, maxD = 0;
    (function place(v) {
        maxD = Math.max(maxD, v.d);
        const k = kids(v);
        if (!k.length) { v._x = leaf * slot + slot / 2; leaf++; } else { k.forEach(place); v._x = (k[0]._x + k[k.length - 1]._x) / 2; }
        v._y = top + v.d * dy;
    })(root);
    let W = Math.max(leaf * slot, op.rootW + 24);
    // przesunięcie, gdy korzeń szerszy niż drzewo
    const shift = (W - leaf * slot) / 2;
    if (shift > 0) (function mv(v) { v._x += shift; kids(v).forEach(mv); })(root);
    const H = top + maxD * dy + op.r + (o.dol ?? 26);
    return rysuj(root, kids, op, W, H);
}

// ---------------------------------------------------------------- Trie binarne

/*
 * trieBin(liczby, bity, o) — liczby zapisane na `bity` bitach (od najstarszego). Układ „po wartościach”:
 * na każdym poziomie lewa połowa to bit 0, prawa — bit 1. o.sciezka: '0110' (prefiks bitów) albo liczba;
 * o.wartosci — pod liśćmi wartości liczb (domyślnie tak); o.liczniki — plakietka z liczbą liczb w poddrzewie;
 * o.szer — szerokość rysunku w px (domyślnie 1080), o.dy — odstęp poziomów; o.zwarty — układ po liściach
 * (o.slot px na liść) zamiast po wartościach — przy 5+ bitach.
 */
function trieBin(liczby, bity, o = {}) {
    const bin = (x) => (typeof x === 'number' ? x.toString(2).padStart(bity, '0') : x);
    const slowa = liczby.map(bin);
    const root = zbuduj(slowa);
    const ghosts = new Map();
    const o2 = Object.assign({}, o);
    if (o.sciezka != null) o2.sciezka = bin(o.sciezka);
    if (o.przed) o2.przed = o.przed.map(bin);
    if (o.usun) o2.usun = o.usun.map(bin);
    if (o.hit != null) o2.hit = [].concat(o.hit).map(bin);
    if (o.brak != null) {
        const b = typeof o.brak === 'number' ? o.brak.toString(2).padStart(bity, '0') : o.brak;
        let v = root;
        for (const c of b) {
            if (v.ch.has(c)) { v = v.ch.get(c); continue; }
            const g = wezel(c, v.pref + c, v.d + 1);
            g.ghost = true;
            ghosts.set(v, g);
            break;
        }
    }
    if (o.wartosci !== false && !o.pod) {
        o2.pod = (v) => (v.d === bity ? [String(parseInt(v.pref, 2)), 'or'] : null);
    }
    const kids = (v) => {
        const k = posortowane(v);
        if (ghosts.has(v)) k.push(ghosts.get(v));
        return k.sort((a, b) => (a.c < b.c ? -1 : 1));
    };
    const op = opcje(root, Object.assign({ r: 15, fs: 16, rootW: 80 }, o2), ghosts);
    let W = o.szer ?? 1080;
    const dy = o.dy ?? 62, top = (o.top ?? 14) + op.r;
    if (o.zwarty) {
        // układ „po liściach” jak w trie(): przy wielu bitach pozycje po wartościach byłyby za ciasne
        const slot = o.slot ?? 48;
        let leaf = 0;
        (function place(v) {
            const k = kids(v);
            if (!k.length) { v._x = leaf * slot + slot / 2; leaf++; } else { k.forEach(place); v._x = (k[0]._x + k[k.length - 1]._x) / 2; }
            v._y = top + v.d * dy;
        })(root);
        W = Math.max(leaf * slot, op.rootW + 24);
        const shift = (W - leaf * slot) / 2;
        if (shift > 0) (function mv(v) { v._x += shift; kids(v).forEach(mv); })(root);
    } else {
        (function place(v) {
            const p = v.d === 0 ? 0 : parseInt(v.pref, 2);
            v._x = (p + 0.5) * W / 2 ** v.d;
            v._y = top + v.d * dy;
            kids(v).forEach(place);
        })(root);
    }
    const H = top + bity * dy + op.r + (o.dol ?? 28);
    return rysuj(root, kids, op, W, H);
}

// Plakietka „przed→po” dla ilePrzechodzi, gdy zbiór słów zmienia się z `przed` na `po` (dodawanie, usuwanie).
function zmianaLicznikow(przed, po) {
    const a = zbuduj(przed), b = zbuduj(po);
    return (v) => {
        const x = znajdz(a, v.pref), y = znajdz(b, v.pref);
        const pa = x ? x.pass : 0, pb = y ? y.pass : 0;
        return pa === pb ? [pb, 'p'] : [`${pa}→${pb}`, 'p'];
    };
}

// Małe drzewka na okładkę i ostatni slajd (najwyżej ~150 px wysokości, żeby nie wchodziły na stopkę).
const deco = (slowa, o = {}) => trie(slowa, Object.assign({ r: 12, fs: 13, slot: 40, dy: 36, rootW: 64, top: 4, dol: 4, brakNapis: false }, o));
const decoBin = (liczby, bity, o = {}) => trieBin(liczby, bity, Object.assign({ r: 11, fs: 12, pfs: 12, szer: 300, dy: 32, rootW: 64, top: 4, dol: 18 }, o));

// ---------------------------------------------------------------- węzeł z tablicą dzieci

/*
 * wezelTab({ litery: 'abc…' albo ['0','1'], on: 'ot' (dzieci, które istnieją), pola: [[wartość, 'nazwa · typ', klasa]] })
 */
function wezelTab(o = {}) {
    const litery = o.litery || 'abcdefghijklmnopqrstuvwxyz';
    const on = new Set(o.on || []);
    const cells = [...litery].map((c) => `<div class="wz-c${on.has(c) ? ' on' : ''}"><span class="wz-l">${esc(c)}</span><span class="wz-v">${on.has(c) ? '•' : ''}</span></div>`).join('');
    const pola = (o.pola || []).map(([v, n, k]) => `<div class="wz-p ${k || ''}"><b>${esc(v)}</b><span>${n}</span></div>`).join('');
    return `<div class="wz${o.duze ? ' duze' : ''}"><div class="wz-cap">${o.cap ?? `dzieci[${[...litery].length}]`}</div>`
        + `<div class="wz-row" style="grid-template-columns:repeat(${[...litery].length}, 1fr)">${cells}</div>`
        + (pola ? `<div class="wz-pola">${pola}</div>` : '')
        + `<div class="wz-leg"><span><i class="on"></i>jest dziecko (wskaźnik na węzeł)</span><span><i></i>nullptr — brak dziecka</span></div></div>`;
}

// ---------------------------------------------------------------- tabela z wyróżnionymi wierszami

/*
 * tabela(head, rows, { cls, widths, wiersz }) — jak table() z prezentacja_lib, ale wiersz(i) zwraca klasę wiersza:
 * 'hl' (turkus), 'ho' (pomarańcz) albo ''.
 */
function tabela(head, rows, o = {}) {
    const cg = o.widths ? '<colgroup>' + o.widths.map((w) => `<col style="width:${w}">`).join('') + '</colgroup>' : '';
    const th = head.map((x) => `<th>${x}</th>`).join('');
    const tb = rows.map((r, i) => `<tr class="${o.wiersz ? o.wiersz(i) || '' : ''}">` + r.map((x) => `<td>${x}</td>`).join('') + '</tr>').join('');
    return `<table class="tbl ${o.cls || ''}">${cg}<thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table>`;
}

// ---------------------------------------------------------------- legenda i bity

function legenda(items) {
    return '<div class="tleg">' + items.map(([k, t]) => {
        if (k === 'p' || k === 'e' || k === 'i') return `<span class="tl-b ${k}"><i>3</i>${t}</span>`;
        return `<span class="tl-n ${k}"><i></i>${t}</span>`;
    }).join('') + '</div>';
}

// Liczba rozpisana na bity: komórki z bitami, pod spodem numery bitów (od najstarszego).
function bity(x, n, o = {}) {
    const s = x.toString(2).padStart(n, '0');
    const idxs = [...s].map((_, k) => String(n - 1 - k));
    return '<div class="bity">' + arr([...s], { name: o.name ?? `${x} =`, idxs, size: o.size ?? 'sm', hi: o.hi || [], sel: o.sel || [], namew: o.namew })
        .replace('>indeks</div>', '>bit</div>') + '</div>';
}

// ---------------------------------------------------------------- CSS

const CSS = String.raw`
/* ---------- rysunki Trie ---------- */
.triebox { display: flex; justify-content: center; }
.trie { display: block; height: auto; overflow: visible; }
.trie text { font-family: 'JetBrains Mono', monospace; }
.trie .ed { stroke: #3a3a4c; stroke-width: 2.2; }
.trie .ed.on { stroke: var(--or); stroke-width: 3.4; }
.trie .ed.new { stroke: #a58bff; stroke-dasharray: 6 4; }
.trie .ed.cut { stroke-dasharray: 5 5; opacity: .4; }
.trie .ed.miss { stroke: var(--or); stroke-dasharray: 5 5; }
.trie .ed.dim { opacity: .25; }
.trie .nd circle, .trie .nd rect.b { fill: var(--panel); stroke: #4a4a60; stroke-width: 2.2; }
.trie .nd text.l { fill: #e8e8f0; font-weight: 700; }
.trie .nd.root rect.b { fill: var(--panel2); stroke: #5c5c74; }
.trie .nd.root text.l { fill: var(--mu); font-weight: 500; letter-spacing: .04em; }
.trie .nd.end circle { fill: #0d2421; stroke: var(--tl); }
.trie .nd.end text.l { fill: var(--tl); }
.trie .nd.new circle { fill: rgba(124,92,255,.2); stroke: #a58bff; stroke-dasharray: 5 3; }
.trie .nd.new text.l { fill: #d6ccff; }
.trie .nd.new.end circle { fill: #0d2421; stroke: var(--tl); stroke-dasharray: 5 3; }
.trie .nd.new.end text.l { fill: var(--tl); }
.trie .nd.on circle, .trie .nd.on rect.b { stroke: var(--or); stroke-width: 3.6; }
.trie .nd.on.root text.l { fill: var(--or); }
.trie .nd.hit circle { fill: rgba(255,180,84,.18); stroke: var(--or); stroke-width: 3.6; }
.trie .nd.hit text.l { fill: var(--or); }
.trie .nd.cut { opacity: .3; }
.trie .nd.cut circle { stroke-dasharray: 5 4; }
.trie .nd.miss circle { fill: rgba(255,180,84,.05); stroke: var(--or); stroke-dasharray: 5 4; }
.trie .nd.miss text.l { fill: var(--or); opacity: .45; }
.trie .nd .xx { stroke: var(--or); stroke-width: 3; stroke-linecap: round; }
.trie .nd.dim { opacity: .28; }
.trie .bdg rect { stroke-width: 1.5; }
.trie .bdg text { font-weight: 700; }
.trie .bdg.p rect { fill: #1e170d; stroke: rgba(255,180,84,.6); }
.trie .bdg.p text { fill: var(--or); }
.trie .bdg.e rect { fill: #0d2421; stroke: rgba(0,229,199,.6); }
.trie .bdg.e text { fill: var(--tl); }
.trie .bdg.i rect { fill: #17132b; stroke: rgba(124,92,255,.7); }
.trie .bdg.i text { fill: #c6b8ff; }
.trie .nd.dim .bdg, .trie .nd.cut .bdg { opacity: .6; }
.trie .pod { fill: var(--mu); paint-order: stroke; stroke: var(--bg); stroke-width: 5px; stroke-linejoin: round; }
.trie .pod.or { fill: var(--or); font-weight: 700; }
.trie .pod.tl { fill: var(--tl); }
.trie .pod.ix { fill: #c6b8ff; font-weight: 700; }
.trie .pod.pu { fill: #c6b8ff; }

/* legenda */
.tleg { display: flex; flex-wrap: wrap; gap: 8px 22px; justify-content: center; font-size: 15.5px; color: var(--mu); }
.tleg span { display: inline-flex; align-items: center; gap: 8px; }
.tleg .tl-n i { width: 18px; height: 18px; border-radius: 50%; border: 2.2px solid #4a4a60; background: var(--panel); display: inline-block; }
.tleg .tl-n.end i { border-color: var(--tl); background: #0d2421; }
.tleg .tl-n.on i { border-color: var(--or); border-width: 3px; }
.tleg .tl-n.new i { border: 2.2px dashed #a58bff; background: rgba(124,92,255,.2); }
.tleg .tl-n.hit i { border: 3px solid var(--or); background: rgba(255,180,84,.18); }
.tleg .tl-n.cut i { border-style: dashed; opacity: .45; }
.tleg .tl-n.miss i { border: 2.2px dashed var(--or); }
.tleg .tl-b i { font-style: normal; font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 700; padding: 1px 7px;
                border-radius: 99px; border: 1.5px solid; }
.tleg .tl-b.p i { color: var(--or); border-color: rgba(255,180,84,.6); background: #1e170d; }
.tleg .tl-b.e i { color: var(--tl); border-color: rgba(0,229,199,.6); background: #0d2421; }
.tleg .tl-b.i i { color: #c6b8ff; border-color: rgba(124,92,255,.7); background: #17132b; }

/* węzeł z tablicą dzieci */
.wz { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px 14px; }
.wz-cap { font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: .12em; color: #c6b8ff; margin-bottom: 10px; }
.wz-row { display: grid; gap: 4px; }
.wz-c { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.wz-l { font-family: 'JetBrains Mono', monospace; font-size: 13px; color: var(--mu); }
.wz-v { width: 100%; height: 30px; border: 1.8px solid var(--line); border-radius: 5px; background: var(--panel2);
        display: flex; align-items: center; justify-content: center; color: var(--tl); font-size: 22px; line-height: 1; }
.wz-c.on .wz-l { color: var(--tl); font-weight: 700; }
.wz-c.on .wz-v { border-color: var(--tl); background: rgba(0,229,199,.12); }
.wz.duze .wz-l { font-size: 18px; }
.wz.duze .wz-v { height: 48px; font-size: 28px; }
.wz-pola { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-top: 16px; }
.wz-p { border: 2px solid var(--line); border-radius: 8px; padding: 9px 12px; text-align: center; background: var(--panel2); }
.wz-p b { display: block; font-family: 'JetBrains Mono', monospace; font-size: 22px; color: #fff; }
.wz-p span { display: block; font-family: 'JetBrains Mono', monospace; font-size: 13px; color: var(--mu); margin-top: 3px; }
.wz-p.tl { border-color: rgba(0,229,199,.55); }
.wz-p.tl b { color: var(--tl); }
.wz-p.or { border-color: rgba(255,180,84,.55); }
.wz-p.or b { color: var(--or); }
.wz-p.pu { border-color: rgba(124,92,255,.65); }
.wz-p.pu b { color: #c6b8ff; }
.wz-leg { display: flex; gap: 22px; margin-top: 12px; font-size: 14px; color: var(--mu); }
.wz-leg span { display: inline-flex; align-items: center; gap: 7px; }
.wz-leg i { width: 14px; height: 14px; border-radius: 3px; border: 1.8px solid var(--line); background: var(--panel2); display: inline-block; }
.wz-leg i.on { border-color: var(--tl); background: rgba(0,229,199,.12); }

/* słupki: ile węzłów na poziomie */
.lvb { display: grid; grid-template-columns: 112px 1fr 150px; gap: 7px 14px; align-items: center;
       font-family: 'JetBrains Mono', monospace; font-size: 16px; color: var(--mu); }
.lvb .lv { text-align: right; }
.lvb .tr { height: 20px; background: var(--panel2); border: 1px solid var(--line); border-radius: 4px; overflow: hidden; }
.lvb .br { height: 100%; min-width: 3px; background: var(--tl); }
.lvb .br.cap { background: var(--or); }
.lvb .vl { color: #fff; font-weight: 700; }
.lvb .vl.cap { color: var(--or); }
.lvb .dots { grid-column: 1 / -1; text-align: center; color: var(--mu); line-height: 1; }

/* drobne */
.mini { font-size: 16px; color: var(--mu); line-height: 1.45; }
.mini b { color: #fff; }
.qbox { font-family: 'JetBrains Mono', monospace; font-size: 22px; color: #fff; background: var(--panel); border: 1px solid var(--line);
        border-radius: 8px; padding: 10px 16px; }
.qbox .tl { color: var(--tl); } .qbox .or { color: var(--or); } .qbox .mu { color: var(--mu); } .qbox .pu { color: #c6b8ff; }
.wynik { font-family: 'JetBrains Mono', monospace; font-weight: 700; }
.ramka { display: inline-block; min-width: 1.6em; outline: 2.5px solid var(--or); outline-offset: 3px; border-radius: 4px; }
.trie-cap { font-family: 'JetBrains Mono', monospace; font-size: 14px; letter-spacing: .1em; color: #c6b8ff; text-align: center; }
.wynik.tak { color: var(--tl); } .wynik.nie { color: var(--or); }
table.tbl td.tak { color: var(--tl); font-weight: 700; } table.tbl td.nie { color: var(--or); font-weight: 700; }
table.tbl td.mu { color: var(--mu); }
table.tbl.mono td { font-family: 'JetBrains Mono', monospace; font-size: 17px; }
table.tbl tr.hl td { background: rgba(0,229,199,.09) !important; }
table.tbl tr.ho td { background: rgba(255,180,84,.08) !important; }
.cover .deco .triebox { justify-content: flex-start; }
`;

module.exports = { zbuduj, znajdz, wszystkie, trie, trieBin, zmianaLicznikow, deco, decoBin, wezelTab, tabela, legenda, bity, CSS };
