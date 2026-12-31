/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — okno „Zdjęcie i baner” na liście postępów (kliknięcie w zdjęcie profilowe) i na T-Olimpians League (liga/league.js)

   Po lewej baner na żywo, po prawej cztery zakładki: zdjęcia i nick, ramka, odznaki, statystyki.
   Zmiany są w kopii (rob) i trafiają do bazy dopiero po „Zapisz”.
   Skąd brać i gdzie zapisać profil, mówi strona, która używa okna: zrodloProfilu() niżej.
   Zdjęcia kadrujemy i zmniejszamy tutaj, w przeglądarce — oryginał nigdzie nie jest wysyłany.
   Na banerze zamiast zdjęcia może być filmik: kadruje się go tak samo, a nagrywa dopiero po „Zapisz” (film.js).
   Odznaki i statystyki z Codeforces i CodeChefa odblokowują się po podaniu loginu (konta.js). Połączenie konta zapisuje się od razu, bez „Zapisz”.
   Odznaki i miejsca z olimpiad bierzemy z oficjalnych wyników, po imieniu i nazwisku (olimpiady/olimp.js). Też zapisuje się od razu.
   Odznaki, statystyki i rysowanie banera: baner.js, ramki: ramki.js, wygląd: baner.css.
   ══════════════════════════════════════════════════════════════════ */

import { ODZNAKI, STATY, KOLORY, MAX, odznakaOf, odznakaUrl, odblokowana, stopien, statOf, statWartosc, karta, banerHTML, nazwaHTML, pokazBaner, kolorRamki, esc } from "/progress-app/baner.js";
import { KONTA, kontoOf, loginZ, pobierzKonto, odswiezKonta } from "/progress-app/konta.js";
import { MAX_IMIE, czysteImie, znajdz, dokument, wynikiZ, idWyniku, nazwaWyniku, miejsce, szczegoly, opisOsoby } from "/olimpiady/olimp.js";
import { RAMKI, ramkaHTML } from "/progress-app/ramki.js";
import { FILM_S, filmHTML, umieNagrac, rozgrzej, otworzFilm, zamknijFilm, naKlatke, nagraj } from "/progress-app/film.js";

const FOTO = {
  avatar: { nazwa: "Zdjęcie profilowe", opis: "Kwadrat. Widać je na Twojej liście postępów.", w: 256, h: 256, max: 60000 },
  baner:  { nazwa: "Zdjęcie albo filmik na banerze", opis: `Pionowe. Lewą stronę zasłonią odznaki i statystyki, więc postać ustaw po prawej. Filmik gra bez dźwięku, do ${FILM_S} sekund w kółko.`, w: 480, h: 640, max: 200000 }
};
const ZOOM_MAX = 4;

let zrodlo = null;           // { profil(), fakty(), zapiszProfil(p, plik), konta(), zapiszKonto(id, k), bezZdjec } — bezZdjec: konta otwarte ustawiają tylko nick, bez zdjęć
export const zrodloProfilu = z => { zrodlo = z; };
let d = null;                // otwarte okno
let rob = null, start = "";  // edytowana kopia i jej stan po otwarciu (JSON)
let f = null;                // fakty() z chwili otwarcia
let zakladka = "foto";
let slot = { odznaki: 0, staty: 0 };
let kadr = {};               // { avatar, baner }: { src, sw, sh, x, y, k } — wgrane zdjęcie i jego wymiary, środek kadru i powiększenie
                             // filmik ma jeszcze: film (<video>, to samo co src), od (początek fragmentu), dl (długość), plik (gotowe nagranie)
let zajete = "";             // napis na przycisku w trakcie zapisu
let kont = {};               // { cf, cc, ac, lc }: { wpis, trwa, blad } — pole z loginem i łączenie konta
let ol = {};                 // imię i nazwisko do wyników z olimpiad: { wpis, trwa, blad, osoby (imiennicy do wyboru), zmiana (otwarte pole mimo zapisanego nazwiska) }
let noweLiczby = false;      // zmieniło się coś z kont: baner warto zapisać, choć sam profil jest bez zmian
const NOWY = "nowy";         // rob.film, póki filmik nie jest nagrany i zapisany

const $ = s => d.querySelector(s);
const zmienione = () => JSON.stringify(rob) !== start;

export function zamknijProfil(){ if(d) d.close(); }
export function otworzProfil(naZakladce){
  if(d) return;
  rob = zrodlo.profil();
  if(!rob) return;
  start = JSON.stringify(rob);
  f = zrodlo.fakty();
  zakladka = naZakladce || "foto";
  slot = { odznaki: wolny(rob.odznaki), staty: wolny(rob.staty) };
  kadr = {}; zajete = ""; noweLiczby = false;
  kont = Object.fromEntries(KONTA.map(k => [k.id, { wpis: (zrodlo.konta()[k.id] || {}).login || "", trwa: "", blad: "" }]));
  ol = { wpis: czysteImie((zrodlo.konta().olimp || {}).imie), trwa: "", blad: "", osoby: null, zmiana: false };
  d = document.createElement("dialog");
  d.className = "pf";
  d.setAttribute("aria-labelledby", "pfTytul");
  d.innerHTML = `
    <div class="pf-okno">
      <header class="pf-gora"><h2 id="pfTytul">${zrodlo.bezZdjec ? "Twój baner" : "Zdjęcie i baner"}</h2><button type="button" class="btn-ghost pf-x" data-pf="zamknij" aria-label="Zamknij">✕</button></header>
      <div class="pf-srodek">
        <aside class="pf-podglad"><div id="pfBaner"></div>
          <button type="button" class="btn-ghost" data-pf="pokaz">Zobacz na starcie rundy</button></aside>
        <div class="pf-opcje">
          <div class="pf-zakladki" role="tablist">${[["foto", zrodlo.bezZdjec ? "Nick" : "Zdjęcia<span> i nick</span>"], ["ramka", "Ramka"], ["odznaki", "Odznaki"], ["staty", "Statystyki"]]
            .map(([id, n]) => `<button type="button" role="tab" class="filter-btn" data-zakl="${id}">${n}</button>`).join("")}</div>
          <div id="pfTresc" role="tabpanel"></div>
        </div>
      </div>
      <footer class="pf-dol"><div class="pf-msg" id="pfMsg" role="status"></div><div class="pf-guziki" id="pfGuziki"></div></footer>
    </div>`;
  document.body.appendChild(d);
  d.addEventListener("click", klik);
  d.addEventListener("input", wpis);
  d.addEventListener("change", plik);
  d.addEventListener("submit", e => { e.preventDefault(); const id = e.target.dataset.konto; if(zajete || !id) return; if(id === "olimp") szukajOlimp(); else polacz(id, kont[id].wpis); });
  d.addEventListener("cancel", e => { if(e.target !== d) return; e.preventDefault(); sprobujZamknac(); });
  d.addEventListener("close", e => { if(e.target !== d) return; Object.keys(kadr).forEach(zwolnij); d.remove(); d = null; });
  d.showModal();
  rysujZakladke(); rysujBaner(); guziki();
  const okno = d;
  odswiezKonta(zrodlo.konta(), async (id, k) => { if(d === okno && !(id === "olimp" ? ol : kont[id]).trwa){ await zrodlo.zapiszKonto(id, k); if(d === okno) poKoncie(); } });
}
document.addEventListener("tol-edytuj-baner", () => otworzProfil());

const wolny = t => Math.max(0, t.indexOf(""));

/* ─ dół okna: Zapisz, a przy zamykaniu ze zmianami pytanie ─ */

function msg(t, zle){ const m = $("#pfMsg"); m.textContent = t || ""; m.classList.toggle("err", !!zle); }
function guziki(pytanie){
  $("#pfGuziki").innerHTML = pytanie
    ? `<button type="button" class="btn-ghost" data-pf="odrzuc">Nie zapisuj</button><button type="button" class="btn-primary" data-pf="zapisz">Zapisz</button>`
    : `<button type="button" class="btn-primary" data-pf="zapisz" ${zajete || !(zmienione() || noweLiczby) ? "disabled" : ""}>${zajete || "Zapisz"}</button>`;
}
function sprobujZamknac(){
  if(zajete) return;
  if(!zmienione()){ d.close(); return; }
  msg("Masz niezapisane zmiany."); guziki(true);
  $('[data-pf="zapisz"]').focus();
}
async function zapisz(){
  const okno = d;
  Object.keys(kadr).filter(id => !kadr[id].film).forEach(eksport);        // kadr przesunięty przed chwilą też ma się zapisać
  const q = kadr.baner && kadr.baner.film ? kadr.baner : null;
  zajete = "Zapisywanie…"; msg("");
  try{
    if(q && !q.plik) await nagrajFilmik(q, okno);
    if(d !== okno) return;
    guziki();
    await zrodlo.zapiszProfil(rob, q && q.plik);
    if(d === okno) d.close();
  }catch(e){
    console.error("Profil:", e);
    if(d !== okno) return;
    zajete = ""; guziki();
    if(q) graj("baner");
    if(q && !q.plik) msg(e.zaDuzy ? "W tym filmiku jest za dużo drobnego ruchu i plik wychodzi za duży. Wybierz spokojniejszy fragment." : "Nie udało się przygotować filmiku — spróbuj ponownie albo wgraj inny plik.", true);
    else msg(e.doOsoby ? e.message : "Nie udało się zapisać — sprawdź internet i spróbuj ponownie.", true);
  }
}
/* fragment w wybranym kadrze → mały plik; pierwsza klatka zostaje zdjęciem na wypadek, gdyby filmik nie mógł zagrać */
async function nagrajFilmik(q, okno){
  const o = FOTO.baner, napis = p => {
    zajete = `Przygotowuję filmik… ${Math.round(p * 100)}%`;
    const b = $('[data-pf="zapisz"]');
    if(b) b.textContent = zajete;
  };
  napis(0); guziki();
  q.stop();
  const n = await nagraj({ v: q.film, od: q.od, doo: q.od + q.dl, w: o.w, h: o.h, przerwane: () => d !== okno, postep: napis,
    rysuj: c => { narysuj(c, "baner"); rysujZywe(); } });
  if(d !== okno) return;
  q.plik = n.plik;
  rob.baner = doUrl(n.klatka, o.max);
  zajete = "Zapisywanie…";
}
function zmiana(){ rysujBaner(); msg(""); guziki(); }
const naBanerze = () => ({ ...karta(rob, f), zywy: !!(kadr.baner && kadr.baner.film) });
function rysujBaner(){
  const stary = $("#pfBaner tol-film");
  $("#pfBaner").innerHTML = banerHTML(naBanerze(), { puste: true });
  const nowy = $("#pfBaner tol-film");
  if(stary && nowy && stary.getAttribute("film") === nowy.getAttribute("film")) nowy.replaceWith(stary);     // filmik gra dalej, a nie od nowa
  rysujZywe();
}
/* bieżąca klatka wgrywanego filmiku: w kadrze i na każdym narysowanym banerze */
function rysujZywe(){
  if(!kadr.baner || !kadr.baner.film) return;
  rysujKadr("baner");
  document.querySelectorAll("canvas[data-zywy]").forEach(c => narysuj(c, "baner"));
}

/* ─ zakładki ─ */

function rysujZakladke(){
  d.querySelectorAll("[data-zakl]").forEach(b => {
    const on = b.dataset.zakl === zakladka;
    b.classList.toggle("active", on); b.setAttribute("aria-selected", on);
  });
  $("#pfTresc").innerHTML = zakladka === "foto" ? fotoHTML() : zakladka === "ramka" ? ramkaZakladkaHTML() : zakladka === "odznaki" ? odznakiHTML() : statyHTML();
  if(zakladka === "foto") for(const id in FOTO) if(kadr[id]) podlaczKadr(id);
}

function fotoHTML(){
  return `
    <label class="pf-pole"><span class="field-label">Nick na banerze</span><input type="text" data-wpis="nick" maxlength="${MAX.nick}" value="${esc(rob.nick)}" autocomplete="off" spellcheck="false"></label>${zrodlo.bezZdjec ? `<p>Nick widzą wszyscy w lidze, więc nie wpisuj imienia i nazwiska.</p>` : `
    <div class="pf-foty">${Object.entries(FOTO).map(([id, o]) => `<section class="pf-foto pf-foto-${id}">
      <h3>${o.nazwa}</h3><p>${o.opis}</p>
      <div class="pf-kadr" style="aspect-ratio:${o.w}/${o.h}">${kadr[id]
        ? `<canvas id="kadr-${id}" width="${o.w}" height="${o.h}" tabindex="0" aria-label="Kadr zdjęcia: przeciągnij albo użyj strzałek, + i −"></canvas>${id === "baner" ? `<i class="pf-zaslona" aria-hidden="true"></i>` : ""}`
        : rob[id] ? `<img src="${rob[id]}" alt="">${id === "baner" ? filmHTML(rob.film) : ""}` : `<span>${id === "avatar" ? esc(rob.nick.charAt(0)) : "Brak zdjęcia"}</span>`}</div>
      ${kadr[id] ? `<label class="pf-zoom"><span>Powiększenie</span><input type="range" min="1" max="${ZOOM_MAX}" step="0.01" value="${kadr[id].k}" data-zoom="${id}"></label>` : ""}
      ${kadr[id] && kadr[id].film && kadr[id].film.duration > FILM_S + .1 ? `<label class="pf-zoom"><span>Fragment</span><input type="range" min="0" max="${kadr[id].film.duration - FILM_S}" step="0.1" value="${kadr[id].od}" data-od="${id}"><output>${fragment(kadr[id])}</output></label>` : ""}
      <div class="pf-rzad"><label class="btn-ghost pf-wgraj">${rob[id] || kadr[id] ? "Zmień" : id === "baner" ? "Wgraj zdjęcie albo filmik" : "Wgraj zdjęcie"}<input type="file" accept="image/*${id === "baner" ? ",video/*" : ""}" data-plik="${id}"></label>
        ${rob[id] || kadr[id] ? `<button type="button" class="btn-ghost" data-usun="${id}">Usuń</button>` : ""}</div>
    </section>`).join("")}</div>`}`;
}

function ramkaZakladkaHTML(){
  return `<fieldset class="pf-kolory"><legend class="field-label">Kolor</legend>${KOLORY.map(k => `<label title="${k.nazwa}"><input type="radio" name="pfKolor" value="${k.id}" ${rob.kolor === k.id ? "checked" : ""}><i style="--a:${kolorRamki(k.id, rob.ramka, f.liga)}"></i><span>${k.nazwa}</span></label>`).join("")}</fieldset>`
    + RAMKI.map(g => `<section class="pf-grupa"><h3>${g.grupa}</h3><div class="pf-ramki${g.duza ? " duze" : ""}${g.obraz ? " z-obrazu" : ""}">${g.lista.map(r => { const kolor = kolorRamki(rob.kolor, r.id, f.liga);
      return `<button type="button" class="pf-ramka" data-ramka="${r.id}" aria-pressed="${rob.ramka === r.id}">
        <span class="rm-prob${r.id ? "" : " cienka"}" style="--a:${kolor}"><i></i>${ramkaHTML(r.id, kolor)}</span><b>${r.nazwa}</b></button>`;
    }).join("")}</div></section>`).join("");
}
/* nowy kolor albo ramka: podmieniamy atrybuty, żeby animacje i fokus zostały na miejscu */
function odswiezRamki(){
  d.querySelectorAll("[data-ramka]").forEach(b => {
    const p = b.querySelector(".rm-prob"), r = p.querySelector("tol-ramka"), kolor = kolorRamki(rob.kolor, b.dataset.ramka, f.liga);
    b.setAttribute("aria-pressed", rob.ramka === b.dataset.ramka);
    p.style.setProperty("--a", kolor);
    if(r) r.setAttribute("kolor", kolor);
  });
  d.querySelector('[name="pfKolor"][value=""] + i').style.setProperty("--a", kolorRamki("", rob.ramka, f.liga));
}

/* loginy w innych serwisach: bez Codeforces i CodeChefa odznaki i statystyki stamtąd są zablokowane */
const UWAGA = {
  lc: () => "LeetCode podaje datę tylko 20 ostatnich zadań, starsze liczą się bez daty, poza mapą aktywności.",
  cc: x => x.hist >= 0 ? "Starsze zadania dochodzą po trochu, gdy masz otwartą listę postępów." : ""
};
function kontaHTML(){
  const dane = zrodlo.konta(), polaczone = k => !!(dane[k.id] && dane[k.id].login && dane[k.id].sync);
  return `<div class="pf-konta">${KONTA.every(polaczone) ? "" : `<p>Podaj swój login, a zadania z tych serwisów policzą się w Twojej aktywności, z datą i godziną. Codeforces i CodeChef odblokują też odznaki i statystyki na banerze. Hasła nie potrzebujemy.</p>`}${KONTA.map(k => {
    const s = kont[k.id], x = dane[k.id];
    return `<form class="pf-konto" data-konto="${k.id}" novalidate>${polaczone(k)
      ? `<div><b>${k.nazwa}: ${esc(x.login)}</b><small>${x.max ? `Rating ${x.rating}, najwyższy ${x.max}, r` : k.id === "ac" ? "R" : "Jeszcze bez ratingu, r"}ozwiązane zadania: ${x.zadania}</small>${UWAGA[k.id] && UWAGA[k.id](x) ? `<small>${UWAGA[k.id](x)}</small>` : ""}</div>
        <button type="button" class="btn-ghost" data-odswiez="${k.id}" ${s.trwa ? "disabled" : ""}>${s.trwa || "Odśwież"}</button><button type="button" class="btn-ghost" data-odlacz="${k.id}" ${s.trwa ? "disabled" : ""}>Odłącz</button>`
      : `<label for="pfKonto-${k.id}">${k.nazwa}</label><input type="text" id="pfKonto-${k.id}" data-login="${k.id}" value="${esc(s.wpis)}" placeholder="Twój login" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" ${s.trwa ? "disabled" : ""}>
        <button class="btn-primary" ${s.trwa ? "disabled" : ""}>${s.trwa || "Połącz"}</button>`}${s.blad ? `<p class="pf-blad" role="alert">${esc(s.blad)}</p>` : ""}</form>`;
  }).join("")}</div>`;
}
function rysujKonta(){ const el = $(".pf-konta"); if(el) el.outerHTML = kontaHTML(); }
/* zmieniły się liczby z kont: inne odznaki mogą być odblokowane */
function poKoncie(){
  f = zrodlo.fakty(); noweLiczby = true;
  if(zakladka === "odznaki" || zakladka === "staty") odswiez(); else zmiana();
}
async function polacz(id, login){
  const s = kont[id], okno = d, k = kontoOf(id);
  if(s.trwa) return;
  const l = loginZ(id, login);
  s.blad = l ? "" : "Wpisz sam login z " + k.z + ".";
  if(!l){ rysujKonta(); return; }
  s.trwa = "Sprawdzam…"; rysujKonta();
  try{
    const n = await pobierzKonto(id, l, zrodlo.konta()[id]);
    if(d !== okno) return;
    await zrodlo.zapiszKonto(id, n);
    s.wpis = n.login;
  }catch(e){
    if(!e.doOsoby) console.error(k.nazwa + ":", e);
    s.blad = e.doOsoby ? e.message : "Nie udało się zapisać konta. Sprawdź internet i spróbuj ponownie.";
  }
  s.trwa = "";
  if(d !== okno) return;
  if(s.blad) rysujKonta(); else poKoncie();
}
async function odlacz(id){
  const s = kont[id], okno = d;
  s.trwa = "Odłączam…"; s.blad = ""; rysujKonta();
  try{ await zrodlo.zapiszKonto(id, null); s.wpis = ""; }
  catch(e){ console.error("Odłączanie konta:", e); s.blad = "Nie udało się odłączyć konta. Spróbuj ponownie."; }
  s.trwa = "";
  if(d !== okno) return;
  if(s.blad) rysujKonta(); else poKoncie();
}

/* imię i nazwisko: po nim szukamy ucznia w wynikach olimpiad */
function olimpHTML(){
  const x = zrodlo.konta().olimp, jest = x && czysteImie(x.imie), n = wynikiZ(x).length;
  const stan = !jest ? "" : n ? `Znalezione wyniki z olimpiad: ${n}` : x.odrzucone ? "Bez wyników z olimpiad" : x.kilka ? "W wynikach jest kilka osób o tym nazwisku. Kliknij „Zmień”, potem „Sprawdź” i wybierz siebie" : "Nie ma Cię w wynikach olimpiad z ostatnich lat. Na listach są tylko osoby, które przeszły I etap, a z InstaLogiku laureaci i finaliści edycji I–VI.";
  const tresc = ol.osoby ? `<div class="pf-osoby"><b>W wynikach jest kilka osób o tym nazwisku. Która to Ty?</b>${ol.osoby.map((o, i) => `<button type="button" class="btn-ghost" data-osoba="${i}" ${ol.trwa ? "disabled" : ""}>${esc(opisOsoby(o))}</button>`).join("")}<button type="button" class="btn-ghost" data-osoba="-1" ${ol.trwa ? "disabled" : ""}>Żadna z nich</button></div>`
    : jest && !ol.zmiana ? `<div><b>${esc(x.imie)}</b><small>${stan}${x.nauczyciel ? ". Nazwisko wpisał nauczyciel" : ""}</small></div>${x.nauczyciel ? "" : `${n ? `<button type="button" class="btn-ghost" data-olimp="nieja" ${ol.trwa ? "disabled" : ""}>To nie ja</button>` : ""}<button type="button" class="btn-ghost" data-olimp="zmien" ${ol.trwa ? "disabled" : ""}>Zmień</button>`}`
    : `<label for="pfOlimp">Imię i nazwisko</label><input type="text" id="pfOlimp" data-olimpimie value="${esc(ol.wpis)}" placeholder="Tak jak na liście wyników" maxlength="${MAX_IMIE}" autocomplete="name" spellcheck="false" ${ol.trwa ? "disabled" : ""}><button class="btn-primary" ${ol.trwa ? "disabled" : ""}>${ol.trwa || "Sprawdź"}</button>`;
  return `<div class="pf-konta pf-olimp">${jest ? "" : `<p>Odznaki i miejsca z OI, OIJ, OM, OMJ i InstaLogiku sprawdzamy w oficjalnych wynikach. Nazwisko widzisz tylko Ty i nauczyciel, na banerze go nie ma.</p>`}
    <form class="pf-konto" data-konto="olimp" novalidate>${tresc}${ol.blad ? `<p class="pf-blad" role="alert">${esc(ol.blad)}</p>` : ""}</form></div>`;
}
function rysujOlimp(){ const el = $(".pf-olimp"); if(el) el.outerHTML = olimpHTML(); }
async function szukajOlimp(){
  const okno = d, imie = czysteImie(ol.wpis);
  if(ol.trwa) return;
  ol.blad = ""; ol.trwa = "Szukam…"; rysujOlimp();
  let osoby = null;
  try{
    osoby = await znajdz(imie);
    if(!osoby) ol.blad = "Wpisz imię i nazwisko.";
  }catch(e){ console.error("Wyniki olimpiad:", e); ol.blad = "Nie udało się wczytać wyników. Sprawdź internet i spróbuj ponownie."; }
  if(d !== okno) return;
  ol.trwa = "";
  if(ol.blad) return rysujOlimp();
  if(osoby.length > 1){ ol.osoby = osoby; return rysujOlimp(); }
  return zapiszOlimp(dokument(imie, osoby[0]));
}
async function zapiszOlimp(x){
  const okno = d;
  ol.trwa = "Zapisuję…"; ol.blad = ""; rysujOlimp();
  try{
    await zrodlo.zapiszKonto("olimp", x);
    Object.assign(ol, { osoby: null, zmiana: false, wpis: x.imie });
  }catch(e){ console.error("Wyniki olimpiad:", e); ol.blad = "Nie udało się zapisać. Sprawdź internet i spróbuj ponownie."; }
  ol.trwa = "";
  if(d !== okno) return;
  if(ol.blad) rysujOlimp(); else poKoncie();
}
/* miejsca z olimpiad do założenia na baner */
function miejscaHTML(){
  const w = wynikiZ(zrodlo.konta().olimp);
  return w.length ? `<ul class="pf-staty">${w.map(x => { const id = idWyniku(x), na = rob.staty.includes(id); return `<li><span><b>${nazwaWyniku(x)}</b><small>${szczegoly(x)}</small></span><output>${miejsce(x)}</output>
        <button type="button" class="${na ? "btn-ghost" : "btn-primary"}" data-stat="${id}" aria-pressed="${na}">${na ? "Zdejmij" : "Załóż"}</button></li>`; }).join("")}</ul>` : "";
}

/* trzy miejsca na banerze; kliknięte miejsce = tam trafi następna odznaka albo statystyka */
function slotyHTML(co, wnetrze){
  return `<div class="pf-sloty pf-sloty-${co}" role="group" aria-label="Miejsca na banerze">${rob[co].map((id, i) => `<div class="pf-slot">
    <button type="button" data-slot="${i}" aria-pressed="${slot[co] === i}" aria-label="Miejsce ${i + 1}${id ? "" : ", wolne"}">${id ? wnetrze(id) : `<span class="pf-wolne">Miejsce ${i + 1}</span>`}</button>
    ${id ? `<button type="button" class="pf-zdejmij" data-zdejmij="${i}" aria-label="Zdejmij" title="Zdejmij">✕</button>` : ""}</div>`).join("")}</div>`;
}
function odznakiHTML(){
  return slotyHTML("odznaki", id => { const o = odznakaOf(id), s = stopien(o, f), ok = odblokowana(o, f); return `<img src="${odznakaUrl(s.id)}" alt="${esc(s.nazwa)}" ${ok ? "" : 'class="brak"'}>${ok ? "" : "<small>Zablokowana</small>"}`; })
    + ODZNAKI.map(g => `<section class="pf-grupa"><h3>${g.grupa}</h3>${g.olimp ? olimpHTML() : g.lista.some(o => o.olimp) ? f.olimp ? "" : `<p>Odblokują się, gdy podasz wyżej imię i nazwisko.</p>` : g.lista.some(o => !o.ile) ? `<p>Wybieraj tylko te, które naprawdę masz. Zobaczą je inni uczestnicy i nauczyciel.</p>` : ""}${g.konta ? kontaHTML() : ""}
      <div class="pf-odznaki">${g.lista.map(o => {
        const ok = odblokowana(o, f), na = rob.odznaki.includes(o.id), ile = f[o.z], s = stopien(o, f);
        const st = o.ewolucje ? [o, ...o.ewolucje] : [], cel = st.find(e => !odblokowana(e, f));      // cel = następny stopień ewolucji
        return `<button type="button" class="pf-odznaka" data-odznaka="${o.id}" aria-pressed="${na}" ${ok ? "" : "disabled"}>
          <img src="${odznakaUrl(s.id)}" alt=""><b>${nazwaHTML(s.nazwa)}</b>${na && ok ? "<small>Na banerze</small>"
          : ok ? "" : o.olimp ? `<small>${ile === null ? "Podaj imię i nazwisko" : o.brak || "Nie ma w wynikach"}</small>` : `<small>${o.konto && ile === null ? "Połącz konto " + o.konto : `${ile || 0} / ${o.ile}`}</small>`}${st.length ? `<span class="pf-ewolucje">${st.map(e => `<img src="${odznakaUrl(e.id)}" alt="" title="${e.nazwa}" class="${odblokowana(e, f) ? "" : "brak"}">`).join("")}</span>${ok ? `<small class="pf-cel">${cel ? `Ewolucja: ${ile} / ${cel.ile}` : "Najwyższy stopień"}</small>` : ""}` : ""}</button>`;
      }).join("")}</div></section>`).join("");
}
function statyHTML(){
  const w = s => esc(statWartosc(s, rob, f) || "–");
  return slotyHTML("staty", id => { const s = statOf(id); return `<small>${nazwaHTML(s.wlasna ? rob.wlasna.n || s.nazwa : s.nazwa)}</small><b>${w(s)}</b>`; })
    + `<section class="pf-grupa"><h3>Miejsca w olimpiadach</h3>${olimpHTML()}${miejscaHTML()}</section><h3>Pozostałe</h3>`
    + kontaHTML() + `<ul class="pf-staty">${STATY.map(s => {
      const auto = s.auto && (f[s.auto] !== null || !s.reczna), zamkniete = auto && s.konto && f[s.auto] === null, na = rob.staty.includes(s.id), v = statWartosc(s, rob, f);
      const pole = auto ? `<output>${w(s)}</output>`
        : `<input type="text" data-wart="${s.id}" aria-label="${s.wlasna ? "Wartość własnej statystyki" : s.nazwa}" maxlength="${s.tekst ? MAX.tekst : MAX.wart}" ${s.tekst ? "" : 'inputmode="numeric"'} value="${esc(v)}" placeholder="${s.wlasna ? "wartość" : s.tekst ? "np. Dijkstra" : "0"}" autocomplete="off">`;
      return `<li class="${s.wlasna ? "wlasna" : ""}">${s.wlasna ? `<input type="text" data-wpis="wlasna" aria-label="Nazwa własnej statystyki" maxlength="${MAX.nazwa}" value="${esc(rob.wlasna.n)}" placeholder="Własna statystyka" autocomplete="off">`
        : `<span><b>${s.nazwa}</b>${zamkniete ? `<small>połącz konto ${s.konto}, żeby odblokować</small>` : auto ? "<small>liczy się samo</small>" : ""}</span>`}${pole}
        <button type="button" class="${na ? "btn-ghost" : "btn-primary"}" data-stat="${s.id}" aria-pressed="${na}">${na ? "Zdejmij" : "Załóż"}</button></li>`;
    }).join("")}</ul>`;
}

/* załóż na wybrane miejsce; to, co już jest na banerze, po kliknięciu schodzi */
function przelacz(co, id){
  const t = rob[co], jest = t.indexOf(id);
  if(jest >= 0){ t[jest] = ""; slot[co] = jest; }
  else{
    t[slot[co]] = id;
    const w = t.indexOf("");
    slot[co] = w >= 0 ? w : slot[co];
  }
  odswiez();
}
/* przerysowanie zakładki bez gubienia przewinięcia i fokusu */
function odswiez(){
  const a = document.activeElement, box = $(".pf-opcje"), y = box.scrollTop, y2 = $(".pf-srodek").scrollTop;
  const klucz = a && d.contains(a) && ["odznaka", "stat", "slot", "zdejmij", "login", "olimpimie", "wart", "wpis"].map(k => a.dataset[k] !== undefined ? `[data-${k}="${a.dataset[k]}"]` : "").find(Boolean);
  rysujZakladke();
  const n = klucz && ($(klucz) || $(klucz.replace("zdejmij", "slot")));
  if(n){ n.focus({ preventScroll: true }); if(n.value) n.setSelectionRange(n.value.length, n.value.length); }
  box.scrollTop = y; $(".pf-srodek").scrollTop = y2;
  zmiana();
}

/* ─ zdarzenia ─ */

function klik(e){
  const b = e.target.closest("button");
  if(!b || zajete) return;
  const { pf, zakl, slot: s, zdejmij, odznaka, stat, usun, ramka, odswiez: znowu, odlacz: precz, osoba, olimp } = b.dataset;
  const co = zakladka === "odznaki" ? "odznaki" : "staty";
  if(pf === "zamknij") sprobujZamknac();
  else if(pf === "odrzuc") d.close();
  else if(pf === "zapisz") zapisz();
  else if(pf === "pokaz"){
    pokazBaner({ tytul: "Tak zobaczą Cię inni", opis: "Na starcie rundy każdy baner pokazuje się osobno na całym ekranie.", ja: "ja", karta: { ...naBanerze(), id: "ja", miejsce: 0 } });
  }
  else if(zakl){ zakladka = zakl; $(".pf-opcje").scrollTop = 0; rysujZakladke(); }
  else if(s !== undefined){ slot[co] = +s; odswiez(); }
  else if(zdejmij !== undefined){ rob[co][+zdejmij] = ""; slot[co] = +zdejmij; odswiez(); }
  else if(ramka !== undefined){ rob.ramka = ramka; odswiezRamki(); zmiana(); }
  else if(znowu) polacz(znowu, zrodlo.konta()[znowu].login);
  else if(precz) odlacz(precz);
  else if(osoba){ const o = ol.osoby[+osoba]; zapiszOlimp(o ? dokument(ol.wpis, o) : { ...dokument(ol.wpis, null), odrzucone: true }); }
  else if(olimp === "nieja") zapiszOlimp({ ...dokument(zrodlo.konta().olimp.imie, null), odrzucone: true });
  else if(olimp === "zmien"){ ol.zmiana = true; rysujOlimp(); const i = $("#pfOlimp"); i.focus(); i.select(); }
  else if(odznaka) przelacz("odznaki", odznaka);
  else if(stat){
    const st = statOf(stat);
    if(!rob.staty.includes(stat) && !(statWartosc(st, rob, f) && (!st.wlasna || rob.wlasna.n))){
      const k = st.konto && KONTA.find(x => x.nazwa === st.konto);
      if(k){
        msg(`Najpierw połącz konto ${k.nazwa}.`, true);
        const l = $(`[data-login="${k.id}"]`);
        if(l){ l.scrollIntoView({ block: "center" }); l.focus({ preventScroll: true }); }
        return;
      }
      msg(st.auto && !st.reczna ? "Ta statystyka jeszcze się wczytuje." : st.wlasna ? "Najpierw wpisz nazwę i wartość statystyki." : `Najpierw wpisz wartość: ${st.nazwa}.`, true);
      const pole = [...b.closest("li").querySelectorAll("input")].find(i => !i.value);
      if(pole) pole.focus();
      return;
    }
    przelacz("staty", stat);
  }
  else if(usun){ zwolnij(usun); rob[usun] = ""; if(usun === "baner") rob.film = ""; rysujZakladke(); zmiana(); }
}
function wpis(e){
  const t = e.target, v = t.value ? t.value.replace(/\s+/g, " ").trim() : "";
  if(zajete) return;
  if(t.dataset.olimpimie !== undefined){ ol.wpis = t.value; return; }
  if(t.dataset.login){ kont[t.dataset.login].wpis = t.value; return; }
  if(t.dataset.zoom){ ustawKadr(t.dataset.zoom, { k: +t.value }); return; }
  if(t.dataset.od){
    const q = kadr[t.dataset.od];
    q.od = +t.value;
    t.nextElementSibling.textContent = fragment(q);
    q.film.currentTime = q.od;
    doNagrania(q);
    return;
  }
  if(t.name === "pfKolor"){ rob.kolor = t.value; odswiezRamki(); }
  else if(t.dataset.wpis === "nick") rob.nick = v || JSON.parse(start).nick;
  else if(t.dataset.wpis === "wlasna") rob.wlasna.n = v;
  else if(t.dataset.wart === "wlasna") rob.wlasna.w = v;
  else if(t.dataset.wart){
    const s = statOf(t.dataset.wart);
    if(!s.tekst && /\D/.test(t.value)) t.value = t.value.replace(/\D/g, "");
    if(t.value.trim()) rob.wart[s.id] = s.tekst ? v : t.value; else delete rob.wart[s.id];
  }else return;
  // miejsca nad listą pokazują tę samą wartość
  if(zakladka === "staty"){
    const tmp = document.createElement("div");
    tmp.innerHTML = statyHTML();
    $(".pf-sloty").replaceWith(tmp.querySelector(".pf-sloty"));
  }
  zmiana();
}

/* ─ zdjęcia i filmik: wczytanie, kadr, zapis do małego obrazka ─ */

/* koniec pracy z wgranym plikiem: filmik trzeba zatrzymać i zwolnić */
function zwolnij(id){
  const q = kadr[id];
  if(q && q.film){ q.stop(); zamknijFilm(q.film); }
  delete kadr[id];
}
const czas = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const fragment = q => czas(q.od) + "–" + czas(q.od + q.dl);
/* kadr albo fragment się zmienił: gotowe nagranie jest nieaktualne */
function doNagrania(q){ q.plik = null; rob.baner = ""; rob.film = NOWY; msg(""); guziki(); }

async function wgrajFilmik(p, okno){
  if(!umieNagrac()) return msg("Ta przeglądarka nie potrafi przygotować filmiku. Zaktualizuj ją albo użyj Chrome.", true);
  msg("Otwieram filmik…");
  rozgrzej();
  let v;
  try{ v = await otworzFilm(p, okno.querySelector(".pf-okno")); }
  catch(e){
    console.warn("Filmik:", e);
    if(d === okno) msg("Ta przeglądarka nie otwiera tego filmiku. Wgraj plik MP4 (H.264) albo WebM.", true);
    return;
  }
  if(d !== okno || zajete) return zamknijFilm(v);
  if(v.duration < 1){ zamknijFilm(v); msg("Filmik jest za krótki — musi mieć co najmniej sekundę.", true); return; }
  zwolnij("baner");
  kadr.baner = { src: v, sw: v.videoWidth, sh: v.videoHeight, x: v.videoWidth / 2, y: v.videoHeight / 2, k: 1, film: v, od: 0, dl: Math.min(FILM_S, v.duration), plik: null, stop(){} };
  doNagrania(kadr.baner);
  if(zakladka === "foto") rysujZakladke();
  rysujBaner();
  graj("baner");
}
/* podgląd: wybrany fragment w kółko */
function graj(id){
  const q = kadr[id], v = q.film, odNowa = () => { v.currentTime = q.od; if(v.paused) v.play().catch(() => {}); };
  q.stop();
  const koniecKlatek = naKlatke(v, () => {
    if(v.currentTime >= q.od + q.dl - .02 || v.currentTime < q.od - .3) odNowa();
    rysujZywe();
  });
  v.addEventListener("ended", odNowa);
  q.stop = () => { koniecKlatek(); v.removeEventListener("ended", odNowa); v.pause(); };
  odNowa();
}

async function plik(e){
  const id = e.target.dataset.plik, p = e.target.files && e.target.files[0], okno = d;
  if(!id || !p) return;
  e.target.value = "";
  if(zajete) return;
  msg("");
  if(id === "baner" && (p.type.startsWith("video/") || /\.(mp4|mov|m4v|webm|mkv)$/i.test(p.name))) return wgrajFilmik(p, okno);
  let bmp;
  try{ bmp = await createImageBitmap(p); }
  catch(err){ if(d === okno) msg("Nie udało się otworzyć tego pliku. Wgraj zdjęcie JPG, PNG albo WebP.", true); return; }
  if(d !== okno || zajete) return;
  const m = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), src = document.createElement("canvas");
  src.width = Math.max(1, Math.round(bmp.width * m)); src.height = Math.max(1, Math.round(bmp.height * m));
  const c = src.getContext("2d");
  c.imageSmoothingQuality = "high";
  c.drawImage(bmp, 0, 0, src.width, src.height);
  bmp.close();
  zwolnij(id);
  if(id === "baner") rob.film = "";
  kadr[id] = { src, sw: src.width, sh: src.height, x: src.width / 2, y: src.height / 2, k: 1 };
  if(zakladka === "foto") rysujZakladke();
  eksport(id);
}
/* wycinek źródła dla kadru; k = 1 → zdjęcie ledwo wypełnia ramkę */
function wycinek(id){
  const q = kadr[id], o = FOTO[id], s = Math.max(o.w / q.sw, o.h / q.sh) * q.k;
  return { w: o.w / s, h: o.h / s, s };
}
function ustawKadr(id, zm){
  if(zajete) return;
  const q = Object.assign(kadr[id], zm);
  q.k = Math.min(ZOOM_MAX, Math.max(1, q.k));
  const { w, h } = wycinek(id);
  q.x = Math.min(q.sw - w / 2, Math.max(w / 2, q.x));
  q.y = Math.min(q.sh - h / 2, Math.max(h / 2, q.y));
  if(q.film){ rysujZywe(); doNagrania(q); return; }
  rysujKadr(id);
  clearTimeout(q.czeka);
  q.czeka = setTimeout(() => { if(d && kadr[id] === q) eksport(id); }, 140);
}
function narysuj(canvas, id){
  const q = kadr[id], { w, h } = wycinek(id), c = canvas.getContext("2d");
  c.fillStyle = "#202123";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.imageSmoothingQuality = "high";
  c.drawImage(q.src, q.x - w / 2, q.y - h / 2, w, h, 0, 0, canvas.width, canvas.height);
}
function rysujKadr(id){
  const c = document.getElementById("kadr-" + id);
  if(c) narysuj(c, id);
}
function eksport(id){
  const o = FOTO[id], c = document.createElement("canvas");
  clearTimeout(kadr[id].czeka);
  c.width = o.w; c.height = o.h;
  narysuj(c, id);
  rob[id] = doUrl(c, o.max);
  zmiana();
}
function doUrl(c, max){
  let url = "";
  for(const j of [.86, .74, .6, .45]){
    url = c.toDataURL("image/webp", j);
    if(!url.startsWith("data:image/webp")) url = c.toDataURL("image/jpeg", j);      // Safari nie zapisuje WebP
    if(url.length < max) break;
  }
  return url;
}
function podlaczKadr(id){
  const c = document.getElementById("kadr-" + id), palce = new Map(), zoom = k => {
    ustawKadr(id, { k });
    $(`[data-zoom="${id}"]`).value = kadr[id].k;
  };
  const rozstaw = () => { const [a, b] = [...palce.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  rysujKadr(id);
  c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); palce.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  c.addEventListener("pointermove", e => {
    const p = palce.get(e.pointerId);
    if(!p) return;
    const q = kadr[id], przed = palce.size === 2 ? rozstaw() : 0, dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if(przed) zoom(q.k * rozstaw() / przed);
    const r = c.width / c.clientWidth / wycinek(id).s / palce.size;
    ustawKadr(id, { x: q.x - dx * r, y: q.y - dy * r });
  });
  for(const t of ["pointerup", "pointercancel"]) c.addEventListener(t, e => palce.delete(e.pointerId));
  c.addEventListener("wheel", e => { e.preventDefault(); zoom(kadr[id].k * Math.exp(-e.deltaY * .0015)); }, { passive: false });
  c.addEventListener("keydown", e => {
    const q = kadr[id], s = wycinek(id).w * .03, r = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if(r) ustawKadr(id, { x: q.x + r[0], y: q.y + r[1] });
    else if(e.key === "+" || e.key === "=") zoom(q.k * 1.08);
    else if(e.key === "-") zoom(q.k / 1.08);
    else return;
    e.preventDefault();
  });
}
