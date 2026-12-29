#!/usr/bin/env node
/*
 * Strony lekcji z roadmapy algorytmów (algorytmy/<temat>.html).
 *
 *   node algorytmy/generator/buduj.js sumy-prefiksowe            buduje stronę, wstawia ćwiczenia i bazę zadań
 *                                                                (lekcje-cpp-zadania/build.js --lekcja …) oraz pasek nawigacji
 *   node algorytmy/generator/buduj.js sumy-prefiksowe --sprawdz  uruchamia wszystkie programy i quizy ze strony
 *                                                                na Compiler Explorerze i porównuje z podanymi wynikami
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const s = require('./strona');
const ROOT = path.join(__dirname, '..', '..');

const plik = process.argv[2];
if (!plik || plik.startsWith('--')) throw new Error('podaj temat, np. sumy-prefiksowe');
const temat = require('./' + plik);

if (process.argv.includes('--sprawdz')) {
    const { bundle, uruchom, normalizeOutput } = require('../../lekcje-cpp-zadania/build');
    (async () => {
        const zad = s.programy.map((p, i) => ({ id: 'p' + i, _cpp: p.kod, tests: p.testy.map(([we, wy]) => ({ input: we, output: normalizeOutput(wy) })) }));
        const r = await uruchom(bundle(zad, temat.osobno));
        if (r.compileError) { console.log(r.compileError.slice(0, 5000)); process.exitCode = 1; return; }
        const wiersze = r.stdout.split('\n').filter((w) => /^(OK|ZLE) /.test(w));
        const zle = wiersze.filter((w) => w.startsWith('ZLE'));
        zle.forEach((w) => console.log(s.programy[Number(w.split(' ')[1])].nazwa.replace(/\n/g, ' '), '|', w));
        const ile = zad.reduce((a, z) => a + z.tests.length, 0);
        console.log(`${zad.length} programów, ${wiersze.length - zle.length} z ${ile} wyników zgodnych (${r.provider})`);
        process.exitCode = wiersze.length === ile && !zle.length ? 0 : 1;
    })();
} else {
    const wzor = fs.readFileSync(path.join(ROOT, 'c++_logika', 'zlozonosc-czasowa.html'), 'utf8');
    temat.czcionki = wzor.match(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>/)[0];
    fs.writeFileSync(path.join(ROOT, 'algorytmy', plik + '.html'), s.szablon(temat), 'utf8');
    const node = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit' });
    node('lekcje-cpp-zadania/build.js', '--lekcja', temat.prefiks);
    node('motyw/navbar-wstaw.js');
}
