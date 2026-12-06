/*
 * Lista prezentacji o Trie w kolejności: pliki pdf-src/trie/NN-….js (NN = numer części).
 * Każdy moduł eksportuje { nr, plik, tytul, zbuduj(L, R) → { D, meta } }.
 */
const fs = require('fs');

module.exports = fs.readdirSync(__dirname)
    .filter((f) => /^\d\d-.+\.js$/.test(f))
    .sort()
    .map((f) => require(`./${f}`));
