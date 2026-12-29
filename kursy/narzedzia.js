#!/usr/bin/env node
/*
 * Zadania kursów (kursy/<kurs>/zadania/<id>.js) — testy, sprawdzanie i zapis do sprawdzarki.
 *
 *   node kursy/narzedzia.js stres <id…>   rozwiązanie C++ na losowych małych danych kontra powolny program w JS (pole brut)
 *   node kursy/narzedzia.js testy <id…>   tworzy testy, liczy wzorcowe wyniki rozwiązaniem C++ i zapisuje testy/<id>.json
 *   node kursy/narzedzia.js sprawdz <id…> liczy duże testy drugi raz i porównuje z zapisanymi (rób to zawsze po „testy”)
 *   node kursy/narzedzia.js zapisz        wpisuje wszystkie zadania kursów do zadania.json i lekcje.json oraz kursy/kursy.json
 *
 * Pliki zadania:
 *   kursy/<kurs>/zadania/<id>.js                  treść, przykłady, lista testów, stres, brut
 *   zadania-tematowe-app/plus/<id>.js             gen i check (wspólne ze stroną) — patrz plus.js
 *   zadania-tematowe-app/rozwiazania/<id>.cpp     rozwiązanie pokazywane pod przyciskiem „Rozwiązanie”
 *
 * Programy uruchamia Compiler Explorer (te same flagi co na stronie).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const APP = path.join(ROOT, 'zadania-tematowe-app');
const TolPlus = require('../zadania-tematowe-app/plus.js');
const MAX_WYJSCIE = 30000;          // Compiler Explorer oddaje najwyżej 32 768 znaków
const MALE = 4000;                  // krótsze wejścia zapisujemy wprost, dłuższe tworzy generator

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ziarno = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };

function katalogZadan() {
    const out = {};
    for (const k of fs.readdirSync(__dirname)) {
        const d = path.join(__dirname, k, 'zadania');
        if (!fs.existsSync(d)) continue;
        for (const f of fs.readdirSync(d)) if (f.endsWith('.js')) out[f.slice(0, -3)] = path.join(d, f);
    }
    return out;
}

function wczytaj(id) {
    const plik = katalogZadan()[id];
    if (!plik) throw new Error(`nie ma zadania ${id}`);
    const z = require(plik);
    if (z.id !== id) throw new Error(`${id}: w pliku jest id ${z.id}`);
    const plus = path.join(APP, 'plus', id + '.js');
    if (fs.existsSync(plus)) require(plus);
    z._plus = TolPlus.zadania[id] || null;
    z._cpp = fs.readFileSync(path.join(APP, 'rozwiazania', id + '.cpp'), 'utf8').replace(/\r\n/g, '\n');
    if (z._plus && z._plus.biblioteka) z._plus._kod = fs.readFileSync(path.join(APP, 'biblioteki', z._plus.biblioteka), 'utf8').replace(/\r\n/g, '\n');
    return z;
}

// ---------------------------------------------------------------- Compiler Explorer

// Kilka procesów naraz: najwyżej 3 zapytania w tym samym czasie, bo serwis odpowiada wtedy HTTP 429.
const ZAMKI = path.join(os.tmpdir(), 'tol-ce-zamki');
async function zZamkiem(fn) {
    fs.mkdirSync(ZAMKI, { recursive: true });
    for (;;) {
        for (let i = 0; i < 3; i++) {
            const p = path.join(ZAMKI, 'z' + i);
            try { fs.mkdirSync(p); } catch (e) {
                try { if (Date.now() - fs.statSync(p).mtimeMs > 90000) fs.rmdirSync(p); } catch (e2) { /* ktoś już zdjął */ }
                continue;
            }
            try { return await fn(); } finally { try { fs.rmdirSync(p); } catch (e) { /* już zdjęty */ } }
        }
        await sleep(300 + Math.random() * 400);
    }
}

async function uruchom(source, stdin) {
    let blad;
    for (let proba = 0; proba < 6; proba++) {
        try {
            return await zZamkiem(async () => {
                const res = await fetch('https://godbolt.org/api/compiler/g142/compile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({
                        source, lang: 'c++', allowStoreCodeDebug: false,
                        options: {
                            userArguments: '-O2 -std=gnu++17', executeParameters: { args: [], stdin },
                            compilerOptions: { executorRequest: true, skipAsm: true }, filters: { execute: true },
                        },
                    }),
                    signal: AbortSignal.timeout(60000),
                });
                const txt = await res.text();
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const j = JSON.parse(txt), b = j.buildResult || {};
                const tekst = (a) => (a || []).map((x) => String(x.text).replace(/\u001b\[[0-9;]*[A-Za-z]/g, '')).join('\n');
                if (b.code) return { ce: tekst(b.stderr) };
                if (j.code == null || !j.didExecute && !j.stdout) throw new Error('program nie został uruchomiony');
                return { wy: tekst(j.stdout), err: tekst(j.stderr), kod: j.code, wolno: !!j.timedOut, ms: Number(j.execTime) || 0, uciete: !!j.truncated };
            });
        } catch (e) {
            blad = e;
            await sleep(3000 * (proba + 1) + Math.random() * 3000);
        }
    }
    throw blad;
}

// Wiele danych w jednym zapytaniu: konstruktor przed main dzieli stdin i dla każdych danych robi fork(),
// więc rozwiązanie zostaje bez zmian, a zmienne globalne są zawsze czyste.
const WIELE = `#include <unistd.h>
#include <stdlib.h>
#include <stdio.h>
#include <sys/mman.h>
#include <sys/wait.h>
__attribute__((constructor(101))) static void tol_wiele_testow() {
    size_t cap = 1 << 20, len = 0; char *b = (char *)malloc(cap); ssize_t k;
    while ((k = read(0, b + len, cap - len)) > 0) { len += k; if (len == cap) b = (char *)realloc(b, cap *= 2); }
    for (size_t p = 0; p < len; ) {
        size_t e = p; while (e < len && b[e] != 2) e++;
        int fd = memfd_create("t", 0); size_t w = p; while (w < e) { ssize_t x = write(fd, b + w, e - w); if (x <= 0) break; w += x; }
        lseek(fd, 0, SEEK_SET);
        int pid = fork();
        if (!pid) { dup2(fd, 0); alarm(5); return; }
        int st = 0; waitpid(pid, &st, 0); close(fd);
        dprintf(1, "\\n@@KONIEC %d\\n", WIFEXITED(st) ? WEXITSTATUS(st) : 1000 + WTERMSIG(st));
        p = e + 1;
    }
    _exit(0);
}
`;
// Wyniki programu na wielu wejściach; oczekiwana długość wyjść decyduje o podziale na paczki.
async function uruchomWiele(cpp, wejscia, dlugosc) {
    const wyniki = new Array(wejscia.length);
    const paczki = [];
    let cur = [], suma = 0;
    wejscia.forEach((w, i) => {
        const d = dlugosc(i) + 16;
        if (cur.length && suma + d > 28000) { paczki.push(cur); cur = []; suma = 0; }
        cur.push(i); suma += d;
    });
    if (cur.length) paczki.push(cur);
    await Promise.all(paczki.map(async (p) => {
        const r = await uruchom(WIELE + cpp, p.map((i) => wejscia[i]).join('\u0002'));
        if (r.ce) throw new Error('błąd kompilacji:\n' + r.ce.slice(0, 3000));
        const czesci = [];
        const re = /\n?@@KONIEC (\d+)\n?/g;
        let m, od = 0;
        while ((m = re.exec(r.wy))) { czesci.push({ wy: r.wy.slice(od, m.index), kod: Number(m[1]) }); od = re.lastIndex; }
        p.forEach((i, j) => { wyniki[i] = czesci[j] || { wy: '', kod: -1, brak: r.uciete ? 'ucięte wyjście paczki' : r.wolno ? 'za wolno' : 'brak wyniku' }; });
    }));
    return wyniki;
}

// ---------------------------------------------------------------- polecenia

const kodDoUruchomienia = (z) => TolPlus.kod(z.id, z._cpp);
function dobrze(z, we, wzor, wy, cut) {
    if (z._plus && z._plus.check) return z._plus.check(we, TolPlus.norma(wzor), TolPlus.norma(wy), !!cut);
    const a = TolPlus.norma(wzor), b = TolPlus.norma(wy);
    return cut ? b.slice(0, a.length) === a : a === b;
}
const krotko = (s, n = 400) => (s.length > n ? s.slice(0, n) + '…' : s);

async function stres(id, ile) {
    const z = wczytaj(id);
    if (!z.brut || !z.stres) { console.log(`– ${id}: bez stresu (brak pola brut albo stres)`); return true; }
    const r = TolPlus.rng(ziarno(id + '/stres'));
    const we = z.examples.map((e) => e.input.trim());
    for (let i = 0; i < ile; i++) we.push(String(z.stres(r, i)).trim());
    const wz = we.map((w) => TolPlus.norma(z.brut(w)));
    const wyn = await uruchomWiele(kodDoUruchomienia(z), we, (i) => Math.max(wz[i].length, 8) + (z._plus && z._plus.check ? 200 : 0));
    for (let i = 0; i < we.length; i++) {
        const ok = wyn[i].kod === 0 ? dobrze(z, we[i], wz[i], wyn[i].wy) : `kod wyjścia ${wyn[i].kod} ${wyn[i].brak || ''}`;
        if (ok !== true) {
            console.log(`✗ ${id}: dane ${i} (${ok || 'zły wynik'})\n--- wejście\n${krotko(we[i])}\n--- brut\n${krotko(wz[i])}\n--- rozwiązanie\n${krotko(TolPlus.norma(wyn[i].wy))}`);
            return false;
        }
    }
    console.log(`✓ ${id}: stres ${we.length} zestawów danych`);
    return true;
}

async function testy(id) {
    const z = wczytaj(id);
    const kod = kodDoUruchomienia(z);
    const lista = z.examples.map((e) => ({ we: e.input.trim() }));
    z.testy.forEach((t, i) => {
        if (typeof t === 'string') { lista.push({ we: t.trim() }); return; }
        const g = [t[0], ziarno(`${id}/${i}`), ...t.slice(1)];
        lista.push({ g, we: TolPlus.wejscie(id, { g }) });
    });
    const male = lista.filter((t) => t.we.length <= 20000), duze = lista.filter((t) => t.we.length > 20000);
    // małe: najpierw nie znamy długości wyjść, więc po jednym zapytaniu na paczkę i ewentualny podział
    const wm = await uruchomWiele(kod, male.map((t) => t.we), (i) => (z.brut && male[i].we.length < 3000 ? 200 : 6000));
    male.forEach((t, i) => { t.r = wm[i]; });
    const osobno = duze.concat(male.filter((t) => t.r.brak));
    await Promise.all(osobno.map(async (t) => { t.r = await uruchom(kod, t.we); }));
    let zle = 0, maxMs = 0;
    const out = lista.map((t, i) => {
        const r = t.r;
        const opis = `test ${i + 1}${t.g ? ' ' + JSON.stringify([t.g[0], ...t.g.slice(2)]) : ''}`;
        if (r.ce) throw new Error('błąd kompilacji:\n' + r.ce.slice(0, 3000));
        if (r.kod !== 0 && !r.uciete || r.wolno) { console.log(`✗ ${id} ${opis}: ${r.wolno ? 'przekroczony czas serwisu' : 'kod wyjścia ' + r.kod} ${r.err || ''}`); zle++; return null; }
        if (r.ms > maxMs) maxMs = r.ms;
        let wy = TolPlus.norma(r.wy).replace(/\n?\[Truncated\]$/, ''), cut = !!r.uciete || wy.length > MAX_WYJSCIE;
        if (cut) {
            wy = wy.slice(0, MAX_WYJSCIE);
            wy = wy.slice(0, Math.max(wy.lastIndexOf('\n'), wy.lastIndexOf(' ')));
            if (!z.ucinanie) { console.log(`✗ ${id} ${opis}: wyjście ponad ${MAX_WYJSCIE} znaków (ustaw ucinanie: true tylko wtedy, gdy każdy sensowny program wypisuje wszystko na końcu)`); zle++; }
        }
        const ok = dobrze(z, t.we, wy, wy, cut);
        if (ok !== true) { console.log(`✗ ${id} ${opis}: check odrzuca rozwiązanie: ${ok}`); zle++; }
        if (z.brut && t.we.length < (z.brutMax || 1500)) {
            const b = TolPlus.norma(z.brut(t.we));
            const ok2 = dobrze(z, t.we, b, wy, cut);
            if (ok2 !== true) { console.log(`✗ ${id} ${opis}: niezgodne z brut (${ok2})\n${krotko(t.we)}\n--- brut\n${krotko(b)}\n--- rozw\n${krotko(wy)}`); zle++; }
        }
        const o = t.g && t.we.length > MALE ? { g: t.g, output: wy } : { input: t.we, output: wy };
        if (cut) o.cut = true;
        return o;
    });
    if (zle) { console.log(`✗ ${id}: ${zle} problemów, nie zapisuję`); return false; }
    if (z._plus) out[0].plus = true;       // znak dla sprawdzarki, że ma wczytać plus/<id>.js
    fs.writeFileSync(path.join(APP, 'testy', id + '.json'), JSON.stringify(out));
    const najw = Math.max(...lista.map((t) => t.we.length));
    const limit = parseFloat(String(z.time_limit).replace(',', '.')) * 1000;
    console.log(`✓ ${id}: ${out.length} testów, największe wejście ${(najw / 1e6).toFixed(2)} MB, najwolniejszy ${Math.round(maxMs)} ms (limit ${z.time_limit})${maxMs * 2 > limit ? '  ← ZA CIASNY LIMIT' : ''}`);
    return true;
}

// ---------------------------------------------------------------- zapis

const SITE = 'https://t-olimpians.com';
// Compiler Explorer potrafi (rzadko) oddać wynik innego zapytania, a dużych testów nie porównujemy z brut —
// dlatego liczymy je drugi raz i porównujemy z tym, co zapisaliśmy.
async function sprawdz(id) {
    const z = wczytaj(id), kod = kodDoUruchomienia(z);
    const t = JSON.parse(fs.readFileSync(path.join(APP, 'testy', id + '.json'), 'utf8'));
    let zle = 0;
    await Promise.all(t.map(async (x, i) => {
        if (!x.g) return;
        const r = await uruchom(kod, TolPlus.wejscie(id, x)), wy = TolPlus.norma(r.wy);
        if ((r.kod === 0 || r.uciete) && (x.cut ? wy.slice(0, x.output.length) === x.output : wy === x.output)) return;
        zle++;
        console.log(`✗ ${id} test ${i + 1}: zapisane ${JSON.stringify(x.output.slice(0, 50))}, teraz ${JSON.stringify(wy.slice(0, 50))}, kod ${r.kod}`);
    }));
    if (!zle) console.log(`✓ ${id}: duże testy zgodne`);
    return !zle;
}

const NUMER_OD = 5001;             // numery zadań kursów; lekcje mają niższe i build.js ich nie rusza

function zapisz(czesc) {
    const kursy = require('./kursy.js');
    // --czesc: tylko zadania, które mają już treść i testy (podgląd w trakcie pracy)
    if (czesc) for (const k of kursy) for (const x of k.zajecia || []) x.zadania = x.zadania.filter((id) => katalogZadan()[id] && fs.existsSync(path.join(APP, 'testy', id + '.json')));
    const p = path.join(APP, 'zadania.json');
    const raw = fs.readFileSync(p, 'utf8'), crlf = raw.includes('\r\n');
    const data = JSON.parse(raw);
    const lp = path.join(APP, 'lekcje.json');
    const lraw = fs.readFileSync(lp, 'utf8'), lcrlf = lraw.includes('\r\n');
    const lekcje = JSON.parse(lraw).filter((d) => d.cat !== 'Kursy');
    const nowe = [], tematy = [], publiczne = [];
    let numer = NUMER_OD;
    for (const k of kursy) {
        const pub = { id: k.id, nazwa: k.nazwa, opis: k.opis, dostepny: !!k.zajecia, link: k.link || null, zajecia: [] };
        const sekcje = [];
        for (const zaj of k.zajecia || []) {
            const lista = [];
            for (const id of zaj.zadania) {
                const z = wczytaj(id);
                const testyPlik = path.join(APP, 'testy', id + '.json');
                if (!fs.existsSync(testyPlik)) throw new Error(`${id}: brak testów — uruchom „testy ${id}”`);
                const t = JSON.parse(fs.readFileSync(testyPlik, 'utf8'));
                const o = {
                    id, number: numer++, title: z.title, category: `${k.nazwa} / ${zaj.nazwa}`,
                    time_limit: z.time_limit, memory_limit: z.memory_limit,
                    statement: z.statement, input_format: z.input_format, output_format: z.output_format, constraints: z.constraints,
                    examples: z.examples.map((e, i) => ({ input: e.input.trim(), output: t[i].output, ...(e.note ? { note: e.note } : {}) })),
                    hint: z.hint, tests_count: t.length, rozwiazanie: true, zrodlo: { nazwa: z.zrodlo, url: k.link + z.szkopul + '/' },
                };
                if (z._plus && z._plus.biblioteka) o.pliki = [{ nazwa: z._plus.biblioteka, url: 'biblioteki/' + z._plus.biblioteka }];
                nowe.push(o);
                lista.push({ name: z.title, url: `${SITE}/zadania-tematowe-app/zadania.html#${id}`, level: z.level });
                (pub._z = pub._z || []).push(id);
            }
            sekcje.push({ name: `${zaj.data} · ${zaj.nazwa}`, note: zaj.opis, tasks: lista });
            pub.zajecia.push({ data: zaj.data, nazwa: zaj.nazwa, opis: zaj.opis, zadania: zaj.zadania.map((id) => { const z = wczytaj(id); return { id, nazwa: z.title, poziom: z.level, szkopul: k.link + z.szkopul + '/', zrodlo: z.zrodlo }; }) });
        }
        delete pub._z;
        publiczne.push(pub);
        if (sekcje.length) tematy.push({ name: k.nazwa, note: k.opis, sections: sekcje });
    }
    const ids = new Set(nowe.map((t) => t.id)), prefiksy = kursy.filter((k) => k.prefiks).map((k) => k.prefiks);
    data.tasks = data.tasks.filter((t) => !ids.has(t.id) && !prefiksy.some((x) => t.id.startsWith(x))).concat(nowe);
    const pisz = (plik, d, wzor, crlf2) => { let s = JSON.stringify(d, null, 2); if (/\n$/.test(wzor)) s += '\n'; if (crlf2) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(plik, s); };
    pisz(p, data, raw, crlf);
    lekcje.push({ cat: 'Kursy', topics: tematy });
    pisz(lp, lekcje, lraw, lcrlf);
    fs.writeFileSync(path.join(__dirname, 'kursy.json'), JSON.stringify(publiczne) + '\n');
    console.log(`Zapisano ${nowe.length} zadań kursów (numery ${NUMER_OD}–${numer - 1}).`);
}

module.exports = { wczytaj, uruchom, uruchomWiele, katalogZadan };
if (require.main === module) (async () => {
    const [co, ...reszta] = process.argv.slice(2);
    if (co === 'zapisz') return zapisz(reszta.includes('--czesc'));
    const n = reszta.find((a) => /^--ile=/.test(a));
    const ids = reszta.filter((a) => !a.startsWith('--'));
    if (!['stres', 'testy', 'sprawdz'].includes(co) || !ids.length) { console.log('użycie: stres|testy|sprawdz <id…> | zapisz'); process.exit(2); }
    const wyn = await Promise.all(ids.map((id) => (co === 'stres' ? stres(id, n ? Number(n.slice(6)) : 300) : co === 'sprawdz' ? sprawdz(id) : testy(id)).catch((e) => { console.log(`✗ ${id}: ${e.stack || e}`); return false; })));
    process.exitCode = wyn.every(Boolean) ? 0 : 1;
})();
