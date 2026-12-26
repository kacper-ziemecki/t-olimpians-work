/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — strona główna ligi (/liga/ bez ?k=)

   Bez konta: sześć lig, najbliższe rundy i zakładanie konta (konto.js). Po zalogowaniu: rating, rundy i ranking ligi, zmiana ligi i baner.
   Wchodzą tu konta otwarte i uczniowie z panelu, tym samym haszem. Strona pojedynczej rundy: strona.js.
   Adresy: /liga/#konto (zakładanie), /liga/#hasz (logowanie), /liga/#ligi, /liga/#baner, ?dalej=<id rundy> = wróć tam po zalogowaniu.
   Nowe konto wymaga Szkopuła, a starsze bez niego dostają okno z prośbą (szkopul-konto.js).
   Ranking widać dopiero po zalogowaniu, żeby nicki uczniów nie trafiały do wyszukiwarek.
   ══════════════════════════════════════════════════════════════════ */

import { getCountFromServer, getDocs, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { formatHash, parseHash, saveStudentHash, forgetStudentHash } from "/progress-app/uczniowie.js";
import { LIGI, MAX, ligaOf, esc, banerHTML, karta, czystyProfil, faktyZ, kartyLigiCol, ranking } from "/progress-app/baner.js";
import { zapiszKonto } from "/progress-app/konta.js";
import { zapomnijSzkopul, sesjaSzkopul, zapamietajSesje } from "/progress-app/szkopul.js";
import { otworzProfil, zrodloProfilu } from "/progress-app/profil.js";
import { teraz, dobreId, konkursyCol, czystyKonkurs, faza, koniec, adresKonkursu, ileZadan, ileOsob, ileTrwa, zaIle, zegarek, kiedy } from "/liga/konkursy.js";
import { oddajZalegle } from "/liga/oddaj.js";
import { zalozKonto, zapiszBaner, wejdz, zmienLige, sprawdzNick } from "/liga/konto.js";
import { hero } from "/liga/hero.js";
import { swiatlo, halaHTML } from "/liga/hala.js";
import { polaczSzkopul, polaHTML, powodyHTML, brakSzkopula, oknoSzkopula, odswiezSzkopul } from "/liga/szkopul-konto.js";

const tresc = document.querySelector("#tresc"), $ = s => tresc.querySelector(s);
const DALEJ = new URLSearchParams(location.search).get("dalej");
const WYNIKI_MS = 30 * 86400000, TOP = 10;

let ja = null;               // konto z wejdz(); null = gość bez konta
let rundy = null;            // [konkurs]; null = wczytuje się, false = błąd
let ilu = {};                // liga → ile osób
let tabela = null;           // ranking mojej ligi; null = wczytuje się, false = błąd
let wszyscy = false;         // ranking rozwinięty
let wybrana = "";            // liga wybrana w formularzu zakładania konta
let nowyHasz = "";           // świeżo założone konto: trzeba zapisać hasz, zanim pójdzie się dalej
let zajete = false;

const ranga = l => `<img src="/img/rangi/klawisz-${l.id}.svg" alt="" width="240" height="240">`;
const pusto = t => `<div class="pusto">${t}</div>`;
const haszHTML = h => `<span class="lw-hasz">${formatHash(h).split("-").map(x => `<b>${x}</b>`).join("")}</span>`;
let dymekZegar = 0;
function dymek(t){
  const d = document.querySelector("#dymek");
  d.textContent = t; d.classList.add("on");
  clearTimeout(dymekZegar);
  dymekZegar = setTimeout(() => d.classList.remove("on"), 3200);
}

/* ═══ START ═══ */

/** hash = zapamiętany hasz albo null. Błąd sieci rzuca wyjątek (obsługuje go strona.js). */
export async function otworzLeague(hash){
  if(hash) ja = await wejdz(hash, zmiana);
  if(hash && !ja) forgetStudentHash();
  if(ja && dobreId(DALEJ)) return location.replace(adresKonkursu(DALEJ));
  zrodloProfilu({
    bezZdjec: true, profil: () => ja && czystyProfil(ja.dokumenty.profil, ja.imie), fakty: () => faktyZ(ja.dokumenty, null),
    konta: () => ja.dokumenty, zapiszKonto: async (id, k) => { const u = ja; await zapiszKonto(u.hash, id, k); u.dokumenty = { ...u.dokumenty, [id]: k }; },
    zapiszProfil: async p => { await zapiszBaner(ja, p); dymek("Baner zapisany"); }
  });
  rysuj();
  doMiejsca();
  sprawdzSzkopul();
  onSnapshot(konkursyCol(), s => {
    const pierwszy = rundy === null;
    rundy = s.docs.map(d => czystyKonkurs(d.id, d.data())).filter(Boolean);
    rysujRundy();
    const cel = pierwszy && !ja && rundy.find(k => k.id === DALEJ), r = cel && $(`#nowe [value="${cel.liga}"]`);
    if(r) r.click();                   // ktoś przyszedł z rundy, więc podpowiadamy jej ligę
    if(pierwszy) doMiejsca();          // lista rund właśnie urosła i przesunęła to, do czego prowadzi #adres
  },
    e => { console.error("Rundy:", e); rundy = false; rysujRundy(); });
  policz();
  setInterval(tik, 1000);
  addEventListener("hashchange", doMiejsca);
}
/* konto sprzed wymogu Szkopuła: prosimy o niego przy każdym wejściu */
async function sprawdzSzkopul(){
  const u = ja;
  if(!u || u.blokada) return;
  await oddajZalegle(u.hash, u.idK).catch(e => console.error("Rozwiązania z rund:", e));
  await odswiezSzkopul(u);
  if(ja === u && brakSzkopula(u) && !document.querySelector("dialog[open]")) polaczOkno();
}
const powrot = () => { if(!document.hidden && ja && !nowyHasz && !brakSzkopula(ja)) odswiezSzkopul(ja); };
document.addEventListener("visibilitychange", powrot);
addEventListener("focus", powrot);
const polaczOkno = () => oknoSzkopula(ja, () => { dymek("Konto Szkopuł połączone"); rysuj(); odswiezSzkopul(ja); });
/* zmiana w bazie: naliczony rating, zmiana ligi, blokada, nowy baner */
function zmiana(u){
  if(nowyHasz || u !== ja) return;
  tabela = null; wszyscy = false;
  rysuj();
}
function policz(){
  for(const l of LIGI) getCountFromServer(kartyLigiCol(l.id)).then(s => {
    ilu[l.id] = s.data().count;
    for(const el of tresc.querySelectorAll(`[data-ilu="${l.id}"]`)) el.textContent = ileWLidze(l.id);
  }).catch(e => console.warn("Liczba osób:", e));
}
const ileWLidze = id => ilu[id] ? ileOsob(ilu[id]) : "";
function doMiejsca(){
  const h = location.hash;
  if(h === "#baner" && ja){
    history.replaceState(null, "", location.pathname);
    return ja.otwarte ? otworzProfil() : location.assign("/progress-app/");
  }
  const el = /^#(konto|hasz|ligi|rundy)$/.test(h) && document.getElementById(h.slice(1));
  if(!el) return;
  el.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  const pole = el.querySelector("input[type=text]");
  if(pole) pole.focus({ preventScroll: true });
}

/* ═══ RYSOWANIE ═══ */

function rysuj(){
  tresc.innerHTML = nowyHasz ? nowyHaszHTML() : !ja ? goscHTML() : ja.blokada ? blokadaHTML() : ja.liga ? mojeHTML() : bezLigiHTML();
  hero($(".lw-hero"));
  swiatlo($(".lw-hero"));
  rysujRundy();
  if(ja && ja.liga && !ja.blokada && !nowyHasz) wczytajTabele();
}

/* sześć klawiszy: na górze strony gościa i przy zmianie ligi */
const ligiHTML = (aktywna, nazwa) => `<div class="lw-ligi" role="group" aria-label="${nazwa}">${LIGI.map(l => `<button type="button" class="lw-liga" data-liga="${l.id}" aria-pressed="${l.id === aktywna}" style="--lk:${l.kolor}">
    ${ranga(l)}<b>${l.nazwa}</b><span>${l.opis}</span><small data-ilu="${l.id}">${ileWLidze(l.id)}</small></button>`).join("")}</div>`;
const rundySekcja = `<section class="obudowa" id="rundy"><h2>Rundy</h2><div id="lwRundy"></div></section>`;

const goscHTML = () => `
  <section class="lw-hero">${halaHTML}<div class="lw-start"><h1><span>T-Olimpians</span> <span>League</span></h1>
    <p>Sześć lig programistycznych, otwartych dla każdego. Wybierz poziom, startuj w rundach na żywo i zdobywaj rating.</p>
    <div class="guziki"><a class="btn-primary" href="#konto">Załóż konto</a><a class="btn-ghost" href="#hasz">Mam już hasz</a></div>
    <p class="nota lw-potrzebne">Wystarczy nick i konto na Szkopule. Zakładanie trwa około minuty.</p></div>
    <button type="button" class="btn-ghost lw-muzyka" data-muzyka="cisza"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="fale" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/><path class="iks" d="m16 9.5 5 5m0-5-5 5"/></svg><span>Włącz muzykę</span></button></section>
  ${ligiHTML(wybrana, "Ligi")}
  ${rundySekcja}
  <section class="obudowa"><h2>Jak to działa</h2><ol class="lw-kroki">
    <li><b>Zakładasz konto</b><p>Podajesz nick i łączysz konto ze Szkopuła. Dostajesz hasz, czyli 16 znaków, którymi się logujesz.</p></li>
    <li><b>Startujesz w rundzie</b><p>Konkurujesz z najlepszymi w Polsce i na świecie. W wyższych ligach rozwiązujesz zadania z OI, OIJ, BOI i IOI, a w niższych z <span style="white-space:nowrap">T-Olimpians</span>, Codeforces, CodeChef i LeetCode.</p></li>
    <li><b>Zdobywasz rating</b><p>Na koniec rundy oglądasz jej przebieg: jaką taktykę wybrali najlepsi, co odpuścili, a co zrobili szybko. Potem liczymy rating jak na Codeforces i układamy ranking, w którym każdy chce być pierwszy.</p></li></ol></section>
  <div class="lw-wejscie">
    <section class="obudowa" id="konto"><h2>Załóż konto</h2><form id="nowe" novalidate>
      <fieldset class="lw-krok"><legend>Nick i imię</legend>
        <label for="nNick">Nick</label><input type="text" id="nNick" name="nick" maxlength="${MAX.nick}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="nInfo">
        <p class="nota" id="nInfo">Zobaczą go inni zawodnicy, więc nie wpisuj imienia i nazwiska.</p>
        <label for="nImie">Imię i nazwisko (nieobowiązkowe)</label><input type="text" id="nImie" name="imie" maxlength="60" autocomplete="name" spellcheck="false" aria-describedby="iInfo">
        <p class="nota" id="iInfo">Po nim znajdziemy Twoje wyniki z olimpiad i odblokujemy odznaki. Innym go nie pokazujemy.</p></fieldset>
      <fieldset class="lw-krok"><legend>Liga na start</legend><p class="nota">Możesz ją później zmienić, rating zostaje.</p><div class="lw-wybor">${LIGI.map(l => `<label style="--lk:${l.kolor}"><input type="radio" name="liga" value="${l.id}" ${l.id === wybrana ? "checked" : ""}>${ranga(l)}<span><b>${l.nazwa}</b><i>${l.opis}</i></span></label>`).join("")}</div></fieldset>
      <fieldset class="lw-krok lw-szkopul"><legend>Konto Szkopuł</legend>
        <details class="lw-dlaczego"${matchMedia("(max-width:560px)").matches ? "" : " open"}><summary>Po co nam Szkopuł?</summary>${powodyHTML}</details>${polaHTML(false)}</fieldset>
      <p class="blad" role="alert" data-blad></p><button class="btn-primary">Załóż konto</button></form></section>
    <section class="obudowa" id="hasz"><h2>Mam już hasz</h2><form id="wejscie" novalidate>
      <label for="hHasz">Twój hasz</label><input type="text" id="hHasz" name="h" placeholder="xxxx-xxxx-xxxx-xxxx" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false">
      <p class="nota">Uczniowie T-Olimpians wchodzą tym samym haszem co na listę postępów.</p>
      <label class="ptaszek"><input type="checkbox" name="pamietaj" checked> Zapamiętaj mnie na tym urządzeniu</label>
      <p class="blad" role="alert" data-blad></p><button class="btn-primary">Wejdź</button></form><div class="hl-okno" aria-hidden="true"></div></section>
  </div>`;

const nowyHaszHTML = () => `<section class="obudowa komunikat lw-nowe"><h1>Konto gotowe</h1>
  <p>To Twój hasz. Tylko nim zalogujesz się na innym urządzeniu, a zgubionego nie da się odzyskać. Zapisz go i nikomu nie pokazuj.</p>
  ${haszHTML(nowyHasz)}
  <div class="guziki"><button type="button" class="btn-ghost" data-kopiuj="${nowyHasz}">Kopiuj</button><button type="button" class="btn-ghost" data-pobierz="${nowyHasz}">Pobierz plik</button></div>
  <button type="button" class="btn-primary" data-dalej>Mam go zapisanego, wchodzę</button></section>`;

const blokadaHTML = () => `<section class="obudowa komunikat"><h1>Konto zablokowane</h1>
  <p>Administrator zablokował to konto. Jeśli to pomyłka, napisz na <a href="mailto:t.olympians.poland@gmail.com">t.olympians.poland@gmail.com</a>.</p>
  <button type="button" class="btn-ghost" data-wyloguj>Wyloguj</button></section>`;

const bezLigiHTML = () => `<section class="lw-start"><h1>Wybierz ligę</h1><p>Zaczynasz z ratingiem 0. Ligę możesz później zmienić, a inni z tej ligi zobaczą Twój baner.</p></section>
  ${ligiHTML("", "Wybór ligi")}${rundySekcja}`;

function mojeHTML(){
  const l = ligaOf(ja.liga), f = faktyZ(ja.dokumenty, null), h = ((ja.dokumenty.liga || {}).historia || []).filter(x => x && Number.isFinite(x.po));
  return `<section class="obudowa lw-ja" style="--lk:${l.kolor}">
      <div class="lw-baner">${banerHTML(karta(czystyProfil(ja.dokumenty.profil, ja.imie), f))}</div>
      <div class="lw-stan"><div class="naglowek">${ranga(l)}<div><h1>Liga ${l.nazwa}</h1><p>${l.url ? `<a href="${l.url}">${l.opis}</a>` : l.opis}</p></div></div>
        <dl class="lw-liczby"><div><dt>Rating</dt><dd>${f.rating}</dd></div><div><dt>Miejsce</dt><dd id="lwMiejsce">${miejsce()}</dd></div><div><dt>Rundy</dt><dd>${h.length}</dd></div></dl>
        ${wykresHTML(h)}
        <div class="guziki">${brakSzkopula(ja) ? `<button type="button" class="btn-primary" data-szkopul>Połącz Szkopuł</button>` : sesjaSzkopul(ja.hash) ? "" : `<button type="button" class="btn-ghost" data-szkopul>Zaloguj do Szkopuła</button>`}<a class="btn-ghost" href="#baner">Edytuj baner</a><button type="button" class="btn-ghost" data-pokaz-hasz>Pokaż hasz</button><button type="button" class="btn-ghost" data-wyloguj>Wyloguj</button></div>
        <div id="lwHasz" hidden>${haszHTML(ja.hash)}<button type="button" class="btn-ghost" data-kopiuj="${ja.hash}">Kopiuj</button></div></div></section>
    <div class="lw-dwa">${rundySekcja}
      <section class="obudowa"><h2>Ranking ligi</h2><div id="lwRanking">${rankingHTML()}</div></section></div>
    <section class="lw-zmiana" id="ligi"><h2>Zmień ligę</h2><p class="nota">Kliknij ligę, żeby do niej przejść. Rating i historia rund zostają.</p>${ligiHTML(ja.liga, "Zmiana ligi")}</section>`;
}

/* wykres ratingu na pasach lig; start zawsze od zera */
function wykresHTML(h){
  if(!h.length) return `<p class="nota lw-bez">Rating pojawi się po pierwszej rundzie.</p>`;
  const W = 640, H = 190, max = Math.max(1000, ...h.map(x => x.po + 200)), pkt = [0, ...h.map(x => x.po)];
  const x = i => 12 + i * (W - 24) / (pkt.length - 1), y = v => H - 8 - v / max * (H - 16);
  const pasy = LIGI.filter(l => l.od < max).map((l, i) => {
    const gora = y(LIGI[i + 1] ? Math.min(max, LIGI[i + 1].od) : max);
    return `<rect x="0" width="${W}" y="${gora.toFixed(1)}" height="${(y(l.od) - gora - 2).toFixed(1)}" fill="${l.kolor}" opacity=".26"/>`;
  }).join("");
  return `<svg class="lw-wykres" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rating po kolejnych rundach: ${h.map(x => x.po).join(", ")}">${pasy}
    <polyline points="${pkt.map((v, i) => x(i).toFixed(1) + "," + y(v).toFixed(1)).join(" ")}"/>${pkt.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="5"><title>${i ? esc((h[i - 1].nazwa || "Runda " + i) + ": " + v) : "Start: 0"}</title></circle>`).join("")}</svg>`;
}

/* ─ rundy: moja liga najpierw ─ */

function stanRundy(k, t){
  const f = faza(k, t);
  return f === "przed" ? (k.start - t > 3600000 ? zaIle(k.start - t) : "za " + zegarek(k.start - t)) : f === "koniec" ? "Wyniki" : "Trwa";
}
function rundyHTML(){
  if(rundy === null) return pusto("Ładowanie…");
  if(rundy === false) return pusto("Nie udało się wczytać rund. Odśwież stronę.");
  const t = teraz(), moja = ja ? ja.liga : "", wiersz = k => {
    const f = faza(k, t), l = ligaOf(k.liga);
    return `<li><a href="${adresKonkursu(k.id)}" class="${f === "przed" || f === "koniec" ? f : "trwa"}">${ranga(l)}<div><b>${esc(k.nazwa)}</b>
      <small>${esc(["Liga " + l.nazwa, kiedy(k.start), ileTrwa(k.minuty), k.ile ? ileZadan(k.ile) : ""].filter(Boolean).join(" · "))}</small></div><span data-runda="${esc(k.id)}">${stanRundy(k, t)}</span></a></li>`;
  };
  const grupa = (tytul, l) => l.length ? `${tytul ? `<h3>${tytul}</h3>` : ""}<ul class="lista lw-rundy">${l.map(wiersz).join("")}</ul>` : "";
  const czynne = rundy.filter(k => faza(k, t) !== "koniec").sort((a, b) => a.start - b.start);
  const stare = rundy.filter(k => faza(k, t) === "koniec" && t - koniec(k) < WYNIKI_MS).sort((a, b) => b.start - a.start);
  if(!moja) return (czynne.length ? grupa("", czynne) : pusto("Nie ma jeszcze zaplanowanej rundy. Gdy ją ogłosimy, pojawi się tutaj.")) + grupa("Zakończone", stare.slice(0, 5));
  const moje = czynne.filter(k => k.liga === moja);
  return (moje.length ? grupa("", moje) : pusto("Twoja liga nie ma teraz zaplanowanej rundy.")) + grupa("W innych ligach", czynne.filter(k => k.liga !== moja))
    + grupa("Zakończone w Twojej lidze", stare.filter(k => k.liga === moja).slice(0, 8));
}
const fazy = () => Array.isArray(rundy) ? rundy.map(k => faza(k)).join() : "";
let stanListy = "";
function rysujRundy(){
  const el = $("#lwRundy");
  stanListy = fazy();
  if(el) el.innerHTML = rundyHTML();
}
function tik(){
  if(!Array.isArray(rundy)) return;
  if(fazy() !== stanListy) return rysujRundy();
  const t = teraz();
  for(const el of tresc.querySelectorAll("[data-runda]")){
    const k = rundy.find(x => x.id === el.dataset.runda), s = k ? stanRundy(k, t) : "";
    if(el.textContent !== s) el.textContent = s;
  }
}

/* ─ ranking mojej ligi ─ */

async function wczytajTabele(){
  const u = ja, liga = u.liga;
  let t = false;
  try{ t = ranking((await getDocs(kartyLigiCol(liga))).docs); }
  catch(e){ console.error("Ranking:", e); }
  if(ja !== u || u.liga !== liga || !$("#lwRanking")) return;
  tabela = t;
  $("#lwRanking").innerHTML = rankingHTML();
  $("#lwMiejsce").textContent = miejsce();
}
function miejsce(){
  const x = Array.isArray(tabela) && tabela.find(x => x.id === ja.idK);
  return x && x.miejsce ? `${x.miejsce}/${tabela.length}` : "–";
}
function rankingHTML(){
  if(tabela === null) return pusto("Ładowanie…");
  if(tabela === false) return pusto("Nie udało się wczytać rankingu. Odśwież stronę.");
  const nr = tabela.findIndex(x => x.id === ja.idK), moj = !wszyscy && nr >= TOP ? [tabela[nr]] : [];
  const wiersz = x => `<li class="${x.id === ja.idK ? "ja" : ""}"><i>${x.miejsce || "–"}</i><b>${esc(x.nick)}</b><span>${x.rating}</span></li>`;
  return `<ol class="lw-tabela">${[...(wszyscy ? tabela : tabela.slice(0, TOP)), ...moj].map(wiersz).join("")}</ol>${!wszyscy && tabela.length > TOP ? `<button type="button" class="btn-ghost" data-wszyscy>Pokaż całą ligę (${tabela.length})</button>` : ""}`;
}

/* ═══ ZDARZENIA ═══ */

const bladNa = (f, t) => { f.querySelector("[data-blad]").textContent = t; };
const opisBledu = e => e.doOsoby ? e.message : "Nie udało się połączyć z bazą. Sprawdź internet i spróbuj ponownie.";
/** Loguje i rysuje stronę konta; false = nie ma takiego hasza. */
async function zaloguj(hash){
  const u = await wejdz(hash, zmiana);
  if(!u) return false;
  ja = u; nowyHasz = ""; tabela = null; wszyscy = false;
  if(dobreId(DALEJ)) location.assign(adresKonkursu(DALEJ));
  else{ history.replaceState(null, "", location.pathname); rysuj(); policz(); scrollTo(0, 0); sprawdzSzkopul(); }
  return true;
}
tresc.addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector("button:not([type=button])"), napis = b.textContent;
  if(zajete) return;
  bladNa(f, "");
  const h = f.id === "wejscie" ? parseHash(f.h.value) : "", liga = f.id === "nowe" && f.querySelector("[name=liga]:checked");
  if(f.id === "wejscie" && !h) return bladNa(f, "To nie wygląda na hasz. Ma 16 znaków: cyfry i litery a–f.");
  if(f.id === "nowe" && !liga) return bladNa(f, "Wybierz ligę, od której zaczynasz.");
  zajete = b.disabled = true;
  try{
    if(h){
      const pamietaj = f.pamietaj.checked;
      if(await zaloguj(h)) saveStudentHash(h, pamietaj);
      else bladNa(f, "Nie ma konta z takim haszem. Sprawdź, czy nie ma w nim literówki.");
    }else{
      await sprawdzNick(f.nick.value);              // najpierw nick, żeby nie czekać na Szkopuł na darmo
      b.textContent = "Łączę ze Szkopułem…";
      const { sesja, zadania } = await polaczSzkopul(f.szkLogin.value.trim(), f.szkHaslo.value);
      nowyHasz = await zalozKonto(f.nick.value, liga.value, f.imie.value, zadania);
      saveStudentHash(nowyHasz, true);
      zapamietajSesje(nowyHasz, sesja);
      rysuj(); scrollTo(0, 0);
    }
  }catch(err){ if(!err.doOsoby) console.error(err); bladNa(f, opisBledu(err)); }
  finally{ zajete = b.disabled = false; b.textContent = napis; }
});
tresc.addEventListener("change", e => {
  if(e.target.name !== "liga") return;
  wybrana = e.target.value;
  for(const b of tresc.querySelectorAll("[data-liga]")) b.setAttribute("aria-pressed", b.dataset.liga === wybrana);
});
tresc.addEventListener("click", async e => {
  const b = e.target.closest("button");
  if(!b || zajete) return;
  const d = b.dataset;
  if(d.liga && !ja){                     // gość: klawisz zaznacza ligę w formularzu
    const r = $(`#nowe [value="${d.liga}"]`);
    r.checked = true;
    r.dispatchEvent(new Event("change", { bubbles: true }));
    if(location.hash === "#konto") doMiejsca(); else location.hash = "konto";
  }
  else if(d.liga){
    if(d.liga === ja.liga) return;
    const ligi = [...tresc.querySelectorAll("[data-liga]")];
    zajete = true;
    ligi.forEach(x => { x.disabled = true; });
    try{
      await zmienLige(ja, d.liga);
      dymek("Jesteś w lidze " + ligaOf(d.liga).nazwa);
      scrollTo({ top: 0 });
      policz();
    }catch(err){ console.error("Liga:", err); dymek(opisBledu(err)); ligi.forEach(x => { x.disabled = false; }); }
    finally{ zajete = false; }
  }
  else if(d.kopiuj){
    try{ await navigator.clipboard.writeText(formatHash(d.kopiuj)); dymek("Hasz skopiowany"); }
    catch(err){ dymek("Nie udało się skopiować. Zaznacz hasz i skopiuj go ręcznie."); }
  }
  else if(d.pobierz){
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`T-Olimpians League\r\nTwój hasz: ${formatHash(d.pobierz)}\r\nLogowanie: ${location.origin}/liga/\r\nNikomu go nie pokazuj.\r\n`], { type: "text/plain" }));
    a.download = "t-olimpians-league-hasz.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  else if("dalej" in d){
    zajete = b.disabled = true;
    try{ await zaloguj(nowyHasz); }
    catch(err){ console.error(err); b.disabled = false; dymek(opisBledu(err)); }
    finally{ zajete = false; }
  }
  else if("pokazHasz" in d){ const el = $("#lwHasz"); el.hidden = !el.hidden; b.textContent = el.hidden ? "Pokaż hasz" : "Ukryj hasz"; }
  else if("wyloguj" in d){ forgetStudentHash(); zapomnijSzkopul(); location.href = location.pathname; }
  else if("szkopul" in d) polaczOkno();
  else if("wszyscy" in d){ wszyscy = true; $("#lwRanking").innerHTML = rankingHTML(); }
});
addEventListener("beforeunload", e => { if(nowyHasz) e.preventDefault(); });
