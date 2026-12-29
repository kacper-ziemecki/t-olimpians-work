// Klocki tylko do lekcji „DP na drzewach”: rysunki drzew, ramki krok po kroku, materiały, listy zadań.
const { rysuj } = require('../dp-na-drzewach');
const { zadania, materialy, kursy } = require('./dp-na-drzewach-baza');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const POZIOMY = [null, ['Rozgrzewka', 'Jedno proste przejście po drzewie.'], ['Podstawy', 'Jeden pomysł z lekcji, prawie wprost.'], ['II etap', 'Trzeba samemu wymyślić stan albo połączyć dwie rzeczy.'], ['Trudne', 'Trudny II etap albo łatwiejszy finał OI.'], ['Finał', 'Najtrudniejsze zadania z tej listy, poziom finału i laureata.']];
const poziom = (p) => `<span class="zz-poziom p${p}">${POZIOMY[p][0]}</span>`;

// drz('1-2 1-3', {...}) — krawędzie „ojciec-dziecko” albo „ojciec-dziecko-waga”; klasy: { hl: '1 2', zm: '3' }, krawędzie: { hl: '1-2' }
const krawedzie = (t) => t.split(' ').map((x) => x.split('-').map(Number));
const odwroc = (o = {}) => Object.fromEntries(Object.entries(o).flatMap(([k, l]) => String(l).split(' ').map((x) => [x, k])));
const drz = (t, { kl, klk, pod, et, opis, dod } = {}) => `<div class="drz-rys">${rysuj(krawedzie(t), { kl: odwroc(kl), klk: odwroc(klk), pod, et, opis, dod })}</div>`;

const krokami = (tryb, tytul, kr, a) => `<div class="anim w-drzewo reveal" data-tryb="${tryb}" data-kr="${kr}"${a ? ` data-a="${a}"` : ''}>
<div class="anim-gora"><span class="anim-tytul">${tytul}</span><div class="anim-przyciski"><button type="button" data-a="krok">Krok</button><button type="button" data-a="graj">Odtwórz</button><button type="button" data-a="reset">Od nowa</button><button type="button" data-a="nowe">Nowe drzewo</button></div></div>
<div class="drz-rys"></div>
<div class="anim-stan" aria-live="polite"></div>
</div>`;

const naZewnatrz = 'target="_blank" rel="noopener"';
const karta = (m) => `<a class="mat-karta" href="${esc(m.url)}" ${naZewnatrz}><span class="mat-ikona" aria-hidden="true">${m.typ === 'film' ? '▶' : '≡'}</span><span><span class="mat-nazwa">${esc(m.tytul)}</span><span class="mat-info"><b>${m.jezyk}</b> · ${m.typ === 'film' ? 'film ' + m.czas : 'tekst'} · ${esc(m.autor)}</span><span class="mat-po">${esc(m.po)}</span></span></a>`;
const materialyHtml = (nr) => `<div class="mat reveal"><div class="mat-tytul">Filmy i teksty do tej części</div><div class="mat-lista">
${materialy[nr].map(karta).join('\n')}
</div></div>`;
const kursyHtml = () => `<div class="mat reveal"><div class="mat-lista">
${kursy.map(karta).join('\n')}
</div></div>`;

const pozycja = (z, czescNr) => `<li class="zz-poz" data-poziom="${z.poziom}" data-oi="${z.oi ? 1 : 0}"><input type="checkbox" value="${esc(z.url)}" aria-label="Zrobione: ${esc(z.nazwa)}"><div class="zz-tresc"><a class="zz-nazwa" href="${esc(z.url)}" ${naZewnatrz}>${esc(z.nazwa)}</a><span class="zz-skad${z.oi ? ' oi' : ''}">${esc(z.skad)}${z.ocena ? ' · ' + z.ocena : ''}</span><p>${esc(z.opis)}</p>${czescNr || z.omowienie ? `<details><summary>${czescNr ? 'Pokaż temat' + (z.omowienie ? ' i omówienie' : '') : 'Omówienie'}</summary>${czescNr ? `<a href="#c${czescNr}">Część ${czescNr}</a>` : ''}${czescNr && z.omowienie ? ' · ' : ''}${z.omowienie ? `<a href="${esc(z.omowienie[1])}" ${naZewnatrz}>${z.omowienie[0]} (oficjalne)</a>` : ''}</details>` : ''}</div>${poziom(z.poziom)}</li>`;

const zadaniaHtml = (nr) => `<div class="zz reveal"><div class="zz-gora"><h3>Zadania z innych sprawdzarek</h3><span class="zz-licz"></span></div>
<p class="zz-opis">Od najłatwiejszego. Rób je po kolei i odhaczaj.</p>
<ol class="zz-lista">
${zadania[nr].map((z) => pozycja(z)).join('\n')}
</ol></div>`;

// Cała lista od najłatwiejszego: poziom, potem numer części
function bazaHtml() {
    const l = Object.entries(zadania).flatMap(([nr, t]) => t.map((z) => ({ ...z, nr: Number(nr) })));
    const guzik = (f, w, t, on) => `<button type="button" data-filtr="${f}" data-w="${w}" aria-pressed="${!!on}">${t}</button>`;
    return `<div class="zz zz-baza"><div class="zz-gora"><h3>${l.length} zadań od najłatwiejszego</h3><span class="zz-licz"></span></div>
<p class="zz-opis">Odhaczenia zapisują się w tej przeglądarce i są wspólne z listami w częściach. Przy nazwie stoi źródło i trudność z Codeforces albo AtCodera. Temat jest ukryty, żeby nie podpowiadał.</p>
<div class="zz-filtry">${guzik('poziom', 0, 'Każdy poziom', true)}${[1, 2, 3, 4, 5].map((p) => guzik('poziom', p, POZIOMY[p][0])).join('')}<span class="zz-przerwa"></span>${guzik('co', 'wszystkie', 'Wszystkie', true)}${guzik('co', 'oi', 'Tylko olimpiady')}${guzik('co', 'zostalo', 'Tylko niezrobione')}</div>
<p class="zz-pusto" hidden>Nic tu nie pasuje do wybranych filtrów.</p>
${[1, 2, 3, 4, 5].map((p) => `<div class="zz-grupa"><h4>Poziom ${p} · ${POZIOMY[p][0]}</h4><p>${POZIOMY[p][1]}</p><ol class="zz-lista">
${l.filter((z) => z.poziom === p).map((z) => pozycja(z, z.nr)).join('\n')}
</ol></div>`).join('\n')}
</div>`;
}
module.exports = { drz, krokami, materialyHtml, zadaniaHtml, bazaHtml, kursyHtml, poziom, POZIOMY, zadania, materialy };
