/*
 * Wspólne dane prezentacji o Trie: tytuł, stopka, okładka i ostatni slajd mają w każdej części ten sam układ.
 * meta({ nr, temat, secs, cover: { h1, sub, deco }, end: { h1, sub, deco } }) → obiekt dla D.build().
 */
const ILE = 12;

function meta({ nr, temat, secs, cover, end }) {
    return {
        title: `Trie — część ${nr}: ${temat} — T-Olimpians`,
        brand: `trie · część ${nr} z ${ILE}`,
        foot: `Trie, część ${nr} — ${temat}`,
        secs,
        cover: Object.assign({
            kicker: '// T-OLIMPIANS — PREZENTACJA DO LEKCJI',
            meta: `C++ · STRUKTURY DANYCH · TRIE · CZĘŚĆ ${nr} Z ${ILE}`,
        }, cover),
        end: Object.assign({ kicker: `// KONIEC CZĘŚCI ${nr}` }, end),
    };
}

// Zapytanie / dane w ramce: q('X = ', ['"abce"', 'tl'], ' → 3')
const q = (...parts) => `<div class="qbox">${parts.map((p) => (Array.isArray(p) ? `<span class="${p[1]}">${p[0]}</span>` : p)).join('')}</div>`;

module.exports = { meta, q, ILE };
