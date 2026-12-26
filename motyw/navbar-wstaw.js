/* T-Olimpians — wstawia wspólny navbar na strony. Uruchom po każdej zmianie w tym pliku:
     node motyw/navbar-wstaw.js
   Zmieniasz link w pasku tutaj, a nie na stronach. Nowa strona: dopisz ją do STRONY, a w pliku zostaw
   <!-- NAVBAR:START --><!-- NAVBAR:END --> zaraz za <body>.
   Kalendarz, progress-app i Liga mają własne paski (kalendarz-app/, motyw/pasek.css). */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const LINKI = [
  ['cpp', '/materialy.html', 'C++/logika'],
  ['alg', '/net.html', 'Algorytmy'],
  ['zad', '/zadania-oi-oij.html', 'Zadania OI/OIJ'],
  ['liga', '/liga/', 'Liga'],
];
/* tu = podświetlony link (strona, na której jesteśmy), uklad = pasek zajmuje miejsce na stronie */
const STRONY = {
  'index.html': { uklad: true, logo: '#start' },
  'kacper_ziemecki.html': { uklad: true },
  'gp_hash_table.html': { uklad: true },
  'materialy.html': { tu: 'cpp' },
  'net.html': { tu: 'alg' },
  'zadania-oi-oij.html': { tu: 'zad' },
  'zapisy.html': { dolacz: '#formularz' },
  'konkursy.html': {}, 'wkuwanie.html': {}, 'wskazniki.html': {}, 'grafy.html': {}, 'tagi-oi.html': {},
  'etap-szkolny-oij.html': {}, 'zadania-tematowe-app/zadania.html': {},
};
for (const d of ['c++_logika', 'algorytmy']) for (const f of fs.readdirSync(path.join(ROOT, d))) if (f.endsWith('.html')) STRONY[d + '/' + f] = {};

const HEAD = `<!-- NAVBAR-HEAD:START -->
<script src="/motyw/glitch-z-ligi.js"></script>
<link rel="stylesheet" href="/motyw/navbar.css">
<script>try { if (localStorage.getItem('tolimpians_focus_mode') === '1') document.documentElement.classList.add('focus-mode'); } catch (e) {}</script>
<script src="/motyw/menu-algorytmy.js" defer></script>
<script src="/motyw/navbar.js" defer></script>
<!-- NAVBAR-HEAD:END -->`;

const klawisz = (kl, napis) => `<span class="focus-klawisz ${kl}"><span class="focus-znak" aria-hidden="true"><i></i><i></i></span>${napis}</span>`;
const pasek = o => `<!-- NAVBAR:START (motyw/navbar-wstaw.js) -->
<header class="tn${o.uklad ? ' tn-w-ukladzie' : ''}">
    <div class="tn-in">
        <a class="tn-logo" href="${o.logo || '/'}"><img src="/img/logo/t-olimpians-znak.svg" alt="" width="46" height="32"><span class="tn-nazwa"><b>T-Olimpians</b><small>Team Poland</small></span></a>
        <span class="tn-focus-logo" role="img" aria-label="Olimpiada Informatyczna i Olimpiada Informatyczna Juniorów">${klawisz('focus-oi', 'OI')}${klawisz('focus-oij', 'OIJ')}</span>
        <nav class="tn-linki" id="tnLinki" aria-label="T-Olimpians Net">
${LINKI.map(([id, href, napis]) => `            <a href="${href}"${o.tu === id ? ' aria-current="page"' : ''}>${napis}</a>`).join('\n')}
            <button class="tn-focus" type="button" role="switch" aria-checked="false">Focus<i aria-hidden="true"></i></button>
        </nav>
        <a class="tn-dolacz" href="${o.dolacz || '/zapisy.html'}">Dołącz</a>
        <button class="tn-burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="tnLinki"><span></span><span></span></button>
    </div>
</header>
<!-- NAVBAR:END -->`;

let zmienione = 0;
for (const [plik, o] of Object.entries(STRONY)) {
  const p = path.join(ROOT, plik), stary = fs.readFileSync(p, 'utf8');
  const nl = stary.includes('\r\n') ? '\r\n' : '\n', kon = t => t.replace(/\n/g, nl);
  if (!/<!-- NAVBAR:START[\s\S]*?<!-- NAVBAR:END -->/.test(stary)) throw new Error(plik + ': brak znaczników NAVBAR:START / NAVBAR:END');
  let s = stary.replace(/<!-- NAVBAR:START[\s\S]*?<!-- NAVBAR:END -->/, () => kon(pasek(o)));
  s = /<!-- NAVBAR-HEAD:START -->/.test(s)
    ? s.replace(/<!-- NAVBAR-HEAD:START -->[\s\S]*?<!-- NAVBAR-HEAD:END -->/, () => kon(HEAD))
    : s.replace(/<\/head>/, () => kon(HEAD + '\n') + '</head>');
  if (s !== stary) { fs.writeFileSync(p, s); zmienione++; }
}
console.log(`stron: ${Object.keys(STRONY).length}, zmienionych: ${zmienione}`);
