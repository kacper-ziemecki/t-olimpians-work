#!/usr/bin/env node
/*
 * Prezentacje o drzewie Trie (T-Olimpians, kompendium → Struktury Danych → Trie) — 12 części:
 * Trie na napisach (01–08) i Trie binarne (09–12). Treść każdej części jest w pdf-src/trie/NN-….js
 * (lista w pdf-src/trie/talie.js), rysunki drzew w pdf-src/trie/rysunki.js, kod C++ w pdf-src/trie/kod.js.
 *
 *     node pdf-src/build-prezentacja-trie.js             — wszystkie części, tylko HTML (pdf-src/prezentacja-trie-NN-….html)
 *     node pdf-src/build-prezentacja-trie.js 3 5 --pdf   — wybrane części, HTML + PDF (prezentacja-trie-NN-…-t-olimpians.pdf)
 *
 * Po zmianie nazw lub kolejności części uruchom też  node pdf-src/trie/kompendium.js  (linki w network-data.json).
 */
const L = require('./prezentacja_lib');
const R = require('./trie/rysunki');
const TALIE = require('./trie/talie');

(async () => {
    const wybrane = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
    for (const t of TALIE) {
        if (wybrane.length && !wybrane.includes(t.nr)) continue;
        const { D, meta } = t.zbuduj(L, R);
        await D.build(Object.assign({
            html: `pdf-src/${t.plik}.html`,
            pdf: `${t.plik}-t-olimpians.pdf`,
            generator: 'pdf-src/build-prezentacja-trie.js',
            css: R.CSS,
        }, meta));
    }
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
