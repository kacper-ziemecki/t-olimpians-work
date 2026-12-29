// node grafy-zadania/wstaw.js — zapisuje grafy-zadania/dane.js (treści dla strony) i listy zadań w grafy.html
// (między znacznikami <!-- zadania:N --> … <!-- /zadania:N -->). Wygląd i skrypt są w grafy.html (.gz).
const fs = require('fs'), path = require('path');
const R = require('./razem.js'), STRONA = path.join(__dirname, '..', 'grafy.html');
const SPR = 'zadania-tematowe-app/zadania.html#';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const POZ = ['', 'Łatwe', 'Średnie', 'Trudne'];
const adres = (z) => (z.sp ? SPR + z.sp : z.url || '#zad-' + z.n);
const NAGL = {
  1: ['20 zadań: czym jest graf', 'Wczytywanie krawędzi, sąsiedzi i stopnie.'],
  2: ['20 zadań: rodzaje grafów', 'Grafy skierowane i ważone, drzewa i plansze.'],
  3: ['20 zadań: słowniczek', 'Każde pojęcie w praktyce. Kilka zadań robi się na kartce.'],
  4: ['20 zadań: zapisywanie grafu', 'Listy, macierze i plansze.'],
  5: ['20 zadań: DFS', 'Przeszukiwanie w głąb na grafach i na planszach.'],
  6: ['Jeszcze 20 zadań w stylu etapu szkolnego', 'Od najprostszych do trochę trudniejszych.'],
  7: ['20 zadań z planszą', ''], 8: ['20 zadań z drzewem', ''],
};

const blok = (r) => {
  const [h, p] = NAGL[r.nr], wl = r.z.filter((z) => z.sp).length;
  return `<div class="sub reveal"><h3>${h}</h3><p>${p ? p + ' ' : ''}Wybierz zadanie z&nbsp;listy, a pod nią zobaczysz całą treść z&nbsp;przykładami.</p></div>
        <div class="gz reveal" id="gz-${r.nr}" data-gz="${r.nr}">
            <div class="gz-lista">
${[1, 2, 3].filter((l) => r.z.some((z) => z.l === l)).map((l) => `                <small>${POZ[l]}</small>
                <div class="gz-rzad">
${r.z.filter((z) => z.l === l).map((z) => `                    <a class="key" href="${esc(adres(z))}" data-n="${z.n}"${z.sp ? ` data-id="${z.sp}"` : ''}><b>${z.n.split('.')[1]}</b><span>${esc(z.t)}</span></a>`).join('\n')}
                </div>`).join('\n')}
            </div>
            <p class="gz-stan" hidden>Zaliczone w&nbsp;sprawdzarce: <b>0</b> z&nbsp;${wl}</p>
            <div class="gz-karty"></div>
        </div>`;
};

let html = fs.readFileSync(STRONA, 'utf8').replace(/\r\n/g, '\n');
for (const r of R) {
  const re = new RegExp(`<!-- zadania:${r.nr} -->[\\s\\S]*?<!-- /zadania:${r.nr} -->`);
  if (!re.test(html)) throw new Error(`grafy.html: brak znaczników <!-- zadania:${r.nr} -->`);
  html = html.replace(re, () => `<!-- zadania:${r.nr} -->\n        ${blok(r)}\n        <!-- /zadania:${r.nr} -->`);
}
fs.writeFileSync(STRONA, html);

const pola = (z) => ({ n: z.n, t: z.t, l: z.l, typ: z.typ, zr: z.zr, u: adres(z), uw: z.uw, s: z.s, we: z.we, wy: z.wy, ex: z.ex, lista: z.lista, odp: z.odp, rys: z.rys });
const D = Object.fromEntries(R.map((r) => [r.nr, r.z.map(pola)]));
fs.writeFileSync(path.join(__dirname, 'dane.js'), '/* Plik z node grafy-zadania/wstaw.js — nie zmieniaj ręcznie. */\nwindow.GRAFY_ZADANIA = ' + JSON.stringify(D).replace(/\},\{"n"/g, '},\n{"n"') + ';\n');
console.log(`grafy.html: ${R.reduce((a, r) => a + r.z.length, 0)} zadań, dane.js ${(fs.statSync(path.join(__dirname, 'dane.js')).size / 1024).toFixed(0)} KB`);
