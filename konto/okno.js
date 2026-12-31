/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — guzik i okno konta (materialy.html, zadania-oi-oij.html)

   Logowanie haszem albo nowe konto; potem okno pokazuje hasz, stan zapisu i wylogowanie. Konto zostaje na komputerze,
   dopóki ktoś nie kliknie „Wyloguj się”. Nowe konto to konto otwarte z liga/konto.js, na razie bez ligi.
   Zakłada się je w dwóch krokach: nick i imię, a po „Dalej” loginy w innych serwisach (progress-app/konta.js), wszystkie nieobowiązkowe.
   Login sprawdzamy od razu po wyjściu z pola. Złego nie przyjmujemy, a gdy serwis nie odpowiada, zapisujemy sam login i dane dojdą później.
   Okno otwiera skrypt strony (klik w [data-konto]), tu jest jego treść; data-konto="hasz" albo "nowe" wybiera zakładkę.
   Adres …/materialy#konto otwiera je od razu.
   „Zapomniałem haszu” rozwija pod polem numer telefonu; style .zh-* i .ks-* są w materialy.html i konto/postepy.css.
   ══════════════════════════════════════════════════════════════════ */

import { haszKomputera, konto, wyloguj, ileCudzych, wezCudze, ileDoDopisania, ileZrobionych } from "./pamiec.js";
import { synchronizuj } from "./konto.js";

const $ = s => document.querySelector(s), okno = $("#kontoOkno"), box = $("#kontoTresc"), tytul = $("#kontoTytul");
const ile = n => n + " " + (n === 1 ? "zadanie" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "zadania" : "zadań");
const grupy = h => h.match(/.{4}/g), kreski = h => grupy(h).join("-");

let karta = "hasz";          // „hasz” | „nowe”
let nowyHasz = "";           // świeżo założone konto: najpierw trzeba zapisać hasz
let widacHasz = false, zajete = false;

/* nowe konto: to, co ktoś już wpisał, zostaje po „Wstecz”, zmianie zakładki i zamknięciu okna */
const SERWISY = [
  { id: "cf", nazwa: "Codeforces", logo: "codeforces" }, { id: "cc", nazwa: "CodeChef", logo: "codechef-dark" },
  { id: "lc", nazwa: "LeetCode", logo: "leetcode" }, { id: "ac", nazwa: "AtCoder", logo: "atcoder" }
];
const CZEKAJ_MS = 12000;     // tyle po kliknięciu „Stwórz konto” czekamy na serwisy; potem zapisujemy sam login
/* serwis: wpis = tekst w polu, dla = wpis, którego dotyczy reszta, stan: "" | "trwa" | "ok" | "potem", dok = dokument do zapisania */
const pusty = () => ({ krok: 1, nick: "", imie: "", serwisy: Object.fromEntries(SERWISY.map(s => [s.id, { wpis: "", dla: "", stan: "", blad: "", dok: null, praca: null }])) });
let szkic = pusty();

/* ─ guzik pod „Zacznij od Setup” ─ */
function stan(){
  const k = konto(), jest = !!haszKomputera(), czeka = k ? Object.keys(k.czeka).length : 0;
  document.documentElement.classList.toggle("konto-jest", jest);
  if(!jest) return;
  const imie = k && k.imie || "Twoje konto";
  $("#kontoImie").textContent = imie;
  $("#kontoAv").textContent = imie.charAt(0);
  $("#kontoStan").textContent = !k ? "Przeglądarka nie pozwala zapisać zadań" : !k.sync ? "Łączenie z kontem…" : czeka ? ile(czeka) + " do wysłania" : ile(ileZrobionych()) + " na koncie";
}

/* ─ okno ─ */
const haszHTML = h => `<div class="konto-hasz" aria-label="Twój hasz">${grupy(h).map(x => `<b>${x}</b>`).join("")}</div>`;
const BLAD = `<p class="blad" role="alert"></p>`;
const esc = t => String(t).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]);
const TEL = "+48 720 854 368", telHTML = `<a href="tel:${TEL.replace(/ /g, "")}" style="white-space:nowrap">${TEL}</a>`;
// zwinięty numer jest niewidoczny (visibility), więc nie łapie fokusu
const numerHTML = `<div class="zh-rozwin" id="kontoNumer"><div><div class="zh-numer">
        <span class="zh-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 3.6h2.9l1.6 4.3-2.1 1.4a11.4 11.4 0 0 0 6.1 6.1l1.4-2.1 4.3 1.6v2.9a2.4 2.4 0 0 1-2.6 2.4A15 15 0 0 1 3.8 6.2a2.4 2.4 0 0 1 2.4-2.6z"/></svg></span>
        <div class="zh-dane">Zadzwoń na numer ${telHTML} Kacper Ziemecki, CEO <span style="white-space:nowrap">T-Olimpians</span></div>
        <button type="button" class="btn" data-kopiuj-numer>Kopiuj</button></div></div></div>`;

const krokHTML = () => `<div><div class="ks-kroki" aria-hidden="true"><i class="jest"></i><i${szkic.krok === 2 ? ' class="jest"' : ""}></i></div><p class="ks-krok">Krok ${szkic.krok} z 2</p></div>`;
const STAN = {
  trwa: `<i class="ks-trwa" role="img" aria-label="Sprawdzam login"></i>`,
  ok: `<svg class="ks-ok" role="img" aria-label="Login się zgadza" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`
};
function serwisHTML(s){
  const x = szkic.serwisy[s.id];
  return `<div class="ks-komorka" data-komorka="${s.id}"><label for="konto-${s.id}"><img class="ks-logo" src="/img/logos/${s.logo}.png" alt="" width="28" height="28">${s.nazwa}</label>
      <div class="ks-pole"><input type="text" id="konto-${s.id}" data-serwis="${s.id}" value="${esc(x.wpis)}" placeholder="Twój login" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="konto-${s.id}-info"><span class="ks-stan"></span></div>
      <p class="ks-info" id="konto-${s.id}-info" role="status"></p></div>`;
}
const serwisyHTML = () => `${krokHTML()}<form data-f="serwisy" novalidate><p>Podaj loginy, a zadania z tych serwisów policzą się w Twojej aktywności. Hasła nie potrzebujemy. Możesz zostawić puste pola.</p>
      <div class="ks-siatka">${SERWISY.map(serwisHTML).join("")}</div>${BLAD}
      <div class="konto-guziki"><button type="button" class="btn" data-wstecz>Wstecz</button><button class="btn btn-main">Stwórz konto</button></div></form>`;
const ZOSTANIE = `<p>Konto zostanie na tym komputerze, dopóki nie klikniesz „Wyloguj się”.</p>`;
function wejscieHTML(){
  const n = ileDoDopisania(), hasz = karta === "hasz";
  if(!hasz && szkic.krok === 2) return `${serwisyHTML()}${ZOSTANIE}`;
  return `<div class="konto-karty" role="tablist" aria-label="Logowanie albo nowe konto">
      <button type="button" role="tab" data-karta="hasz" aria-selected="${hasz}">Mam hasz</button><button type="button" role="tab" data-karta="nowe" aria-selected="${!hasz}">Nowe konto</button></div>
    ${n ? `<p class="konto-uwaga">Na tym komputerze masz zadania zrobione bez logowania (<b>${n}</b>). Dopiszemy je do konta, a tutaj też zostaną.</p>` : ""}
    ${hasz ? `<form data-f="hasz" novalidate><div class="zh-wiersz"><label for="kontoHasz">Twój hasz</label><button type="button" class="zh-link" data-zapomnialem aria-expanded="false" aria-controls="kontoNumer">Zapomniałem haszu</button></div>
      <input type="text" id="kontoHasz" name="hasz" placeholder="xxxx-xxxx-xxxx-xxxx" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false">
      <p>Ten sam, którym wchodzisz na listę postępów i do ligi.</p>${BLAD}
      ${numerHTML}
      <button class="btn btn-main">Zaloguj się</button></form>`
    : `${krokHTML()}<form data-f="nowe" novalidate><label for="kontoNick">Nick</label>
      <input type="text" id="kontoNick" name="nick" value="${esc(szkic.nick)}" maxlength="20" autocomplete="off" spellcheck="false">
      <p>Zobaczą go inni, jeśli wystartujesz w lidze, więc nie wpisuj imienia i nazwiska. Jeśli uczysz się w T-Olimpians, masz już konto: hasz dostaniesz od nauczyciela.</p>
      <label for="kontoImieNazwisko">Imię i nazwisko (nieobowiązkowe)</label>
      <input type="text" id="kontoImieNazwisko" name="imie" value="${esc(szkic.imie)}" maxlength="60" autocomplete="name" spellcheck="false">
      <p>Po nim znajdziemy Twoje wyniki z olimpiad i odblokujemy odznaki. Innym go nie pokazujemy.</p>${BLAD}
      <button class="btn btn-main">Dalej</button></form>`}
    ${ZOSTANIE}`;
}
const nowyHTML = () => `<p>To Twój hasz. Nim logujesz się na innym urządzeniu, także na liście postępów i w lidze. <b>Zapisz go i nikomu nie pokazuj.</b> Gdy go zapomnisz, zadzwoń: ${telHTML}.</p>
  ${haszHTML(nowyHasz)}
  <div class="konto-guziki"><button type="button" class="btn" data-kopiuj>Kopiuj</button><button type="button" class="btn" data-pobierz>Pobierz plik</button></div>
  <button type="button" class="btn btn-main" data-zapisany>Mam go zapisanego</button>`;
function kontoHTML(){
  const k = konto(), czeka = k ? Object.keys(k.czeka).length : 0, cudze = ileCudzych();
  return `<p>Na koncie: <b>${ile(ileZrobionych())}</b>. ${czeka ? `Do wysłania: <b>${ile(czeka)}</b>. Wyślemy je, gdy wróci połączenie.` : "Każde zaliczone zadanie zapisuje się samo i widać je na liście postępów."}</p>
    ${cudze ? `<div class="konto-uwaga"><p>Na tym komputerze są zadania dopisane wcześniej do innego konta (<b>${cudze}</b>). Jeśli to Twoje zadania, możesz je dodać także tutaj.</p>
      <button type="button" class="btn konto-btn" data-cudze>To moje zadania, dodaj</button></div>` : ""}
    ${widacHasz ? haszHTML(haszKomputera()) : ""}
    <div class="konto-guziki"><button type="button" class="btn" data-pokaz>${widacHasz ? "Ukryj hasz" : "Pokaż hasz"}</button>${widacHasz ? `<button type="button" class="btn" data-kopiuj>Kopiuj hasz</button>` : ""}<a class="btn btn-main" href="/progress-app/">Moje postępy</a></div>
    <button type="button" class="btn" data-konto-wyloguj>Wyloguj się</button>`;
}
function rysuj(){
  const k = konto();
  const serwisy = !nowyHasz && !haszKomputera() && karta === "nowe" && szkic.krok === 2;
  tytul.textContent = nowyHasz ? "Konto gotowe" : haszKomputera() ? (k && k.imie || "Twoje konto") : serwisy ? "Konta w innych serwisach" : "Konto olimpijczyka";
  box.innerHTML = nowyHasz ? nowyHTML() : haszKomputera() ? kontoHTML() : wejscieHTML();
  if(serwisy) for(const s of SERWISY) pokazSerwis(s.id);
}
function naKrok(n){ szkic.krok = n; rysuj(); box.scrollTop = 0; fokus(); }

/* ─ loginy w innych serwisach ─ */
/* zmienia tylko jedną komórkę, żeby nie przerysować okna komuś, kto już pisze w następnym polu */
function pokazSerwis(id){
  const k = box.querySelector(`[data-komorka="${id}"]`), x = szkic.serwisy[id];
  if(!k) return;
  const pole = k.querySelector("input"), info = k.querySelector(".ks-info");
  if(pole.value !== x.wpis) pole.value = x.wpis;
  pole.toggleAttribute("aria-invalid", !!x.blad);
  k.querySelector(".ks-stan").innerHTML = STAN[x.stan] || "";
  info.classList.toggle("blad", !!x.blad);
  info.textContent = x.blad || (x.stan === "potem" ? SERWISY.find(s => s.id === id).nazwa + " nie odpowiada. Login zapiszemy, a zadania dojdą później." : "");
}
/** Sprawdza login w serwisie i od razu pobiera dane konta. Ten sam wpis sprawdza się raz; w x.praca jest trwające sprawdzanie. */
async function sprawdzSerwis(id){
  const x = szkic.serwisy[id], wpis = x.wpis.trim();
  if(wpis && wpis === x.dla && x.stan !== "potem") return x.praca;
  Object.assign(x, { wpis, dla: wpis, stan: "", blad: "", dok: null, praca: null });
  if(wpis){ x.stan = "trwa"; x.praca = pobierz(id, x, wpis); }
  pokazSerwis(id);
  return x.praca;
}
async function pobierz(id, x, wpis){
  const aktualne = () => x.dla === wpis && x.wpis === wpis;      // w międzyczasie ktoś mógł wpisać inny login
  let login = "";
  try{
    const k = await import("/progress-app/konta.js");
    if(!aktualne()) return;
    login = k.loginZ(id, wpis);
    if(!login) Object.assign(x, { stan: "", blad: `Wpisz sam login z ${k.kontoOf(id).z}.` });
    else{
      const dok = await k.pobierzKonto(id, login, null);
      if(aktualne()) Object.assign(x, { stan: "ok", dok, wpis: dok.login, dla: dok.login });
    }
  }catch(e){
    if(!aktualne()) return;
    if(e.zlyLogin) Object.assign(x, { stan: "", blad: e.message });
    else{ console.warn("Konto w innym serwisie:", e); Object.assign(x, { stan: "potem", ...(login ? { dok: { login }, wpis: login, dla: login } : {}) }); }
  }
  pokazSerwis(id);
}
/** Czeka na sprawdzenie wszystkich loginów. Zwraca dokumenty do zapisania albo null, gdy któryś login trzeba poprawić. */
async function zbierzSerwisy(){
  const znajdzZly = () => SERWISY.find(s => szkic.serwisy[s.id].blad), prace = SERWISY.map(s => sprawdzSerwis(s.id));
  // pierwszy zły login kończy czekanie, bo i tak trzeba go poprawić
  await Promise.race([Promise.all(prace), new Promise(r => { setTimeout(r, CZEKAJ_MS); for(const p of prace) p.then(() => znajdzZly() && r()); })]);
  const zly = znajdzZly();
  if(zly){ const p = $("#konto-" + zly.id); if(p) p.focus(); return null; }
  const { loginZ } = await import("/progress-app/konta.js"), dokumenty = {};
  for(const { id } of SERWISY){
    const x = szkic.serwisy[id], login = x.dok ? "" : loginZ(id, x.wpis);
    if(x.dok || login) dokumenty[id] = x.dok || { login };      // serwis nie zdążył odpowiedzieć: sam login
  }
  return dokumenty;
}
const fokus = () => { const p = box.querySelector("input"); if(p && matchMedia("(hover:hover)").matches) p.focus(); };
const otwarte = () => okno.classList.contains("active");

async function naKopiuj(b){
  const h = nowyHasz || haszKomputera();
  let t = "Skopiowano";
  try{ await navigator.clipboard.writeText(kreski(h)); }catch(e){ t = "Zaznacz i skopiuj ręcznie"; }
  b.textContent = t;
}
async function naKopiujNumer(b){
  let t = "Skopiowano";
  try{ await navigator.clipboard.writeText(TEL); }catch(e){ t = "Nie udało się"; }
  b.textContent = t;
  setTimeout(() => { b.textContent = "Kopiuj"; }, 2000);
}
async function naWyloguj(b){
  if(zajete) return;
  zajete = b.disabled = true;
  const k = konto();
  // niewysłane zadania próbujemy jeszcze zapisać; jeśli się nie uda, poczekają na następne logowanie
  if(k && Object.keys(k.czeka).length) await Promise.race([synchronizuj(), new Promise(r => setTimeout(r, 5000))]);
  wyloguj();
  zajete = b.disabled = false;
  nowyHasz = ""; widacHasz = false; karta = "hasz";
  const x = otwarte() && okno.querySelector("[data-zamknij]");
  if(x) x.click();
  $(".konto-wejdz").focus({ preventScroll: true });
}

box.addEventListener("submit", async e => {
  e.preventDefault();
  if(zajete) return;
  const f = e.target, co = f.dataset.f, b = f.querySelector(".btn-main"), p = f.querySelector(".blad:not(.ks-info)"), napis = b.textContent;
  const zle = t => { p.textContent = t; };
  zle("");
  zajete = b.disabled = true;
  b.textContent = "Sprawdzam…";
  try{
    const u = await import("/progress-app/uczniowie.js");
    if(co === "nowe"){
      const { sprawdzDane } = await import("/liga/konto.js");
      await sprawdzDane(szkic.nick, szkic.imie);      // zajęty nick wychodzi tu, a nie dopiero po wpisaniu loginów
      return naKrok(2);
    }
    if(co === "serwisy"){
      const serwisy = await zbierzSerwisy();
      if(!serwisy) return;
      b.textContent = "Tworzę konto…";
      const { zalozKonto } = await import("/liga/konto.js");
      nowyHasz = await zalozKonto(szkic.nick, "", szkic.imie, null, serwisy);
      szkic = pusty();
      u.saveStudentHash(nowyHasz, true);
      box.scrollTop = 0;
    }else{
      const h = u.parseHash(f.hasz.value);
      if(!h) return zle("To nie wygląda na hasz. Ma 16 znaków: cyfry i litery a–f.");
      if(!await u.fetchProfile(h)) return zle("Nie ma konta z takim haszem. Sprawdź, czy nie ma w nim literówki.");
      u.saveStudentHash(h, true);
      szkic = pusty();
    }
    rysuj();
  }catch(err){
    if(!err.doOsoby) console.error("Konto:", err);
    if(co === "serwisy" && err.doOsoby){ naKrok(1); box.querySelector(".blad").textContent = err.message; }      // ktoś w tym czasie zajął nick
    else zle(err.doOsoby ? err.message : "Nie udało się połączyć z bazą. Sprawdź internet i spróbuj ponownie.");
  }finally{ zajete = b.disabled = false; b.textContent = napis; }
});
box.addEventListener("input", e => {
  const t = e.target, id = t.dataset.serwis;
  if(t.name === "nick" || t.name === "imie") szkic[t.name] = t.value;
  else if(id){
    const x = szkic.serwisy[id];
    x.wpis = t.value;
    if(x.stan || x.blad){ Object.assign(x, { dla: "", stan: "", blad: "", dok: null, praca: null }); pokazSerwis(id); }
  }
});
box.addEventListener("change", e => { if(e.target.dataset.serwis) sprawdzSerwis(e.target.dataset.serwis); });
box.addEventListener("click", e => {
  const b = e.target.closest("button");
  if(!b) return;
  const d = b.dataset;
  if(d.karta){ if(zajete) return; karta = d.karta; rysuj(); fokus(); }
  else if("wstecz" in d){ if(!zajete) naKrok(1); }
  else if("zapomnialem" in d) b.setAttribute("aria-expanded", $("#kontoNumer").classList.toggle("jest"));
  else if("kopiujNumer" in d) naKopiujNumer(b);
  else if("kopiuj" in d) naKopiuj(b);
  else if("pokaz" in d){ widacHasz = !widacHasz; rysuj(); box.querySelector("[data-pokaz]").focus(); }
  else if("cudze" in d){ wezCudze(); synchronizuj(); rysuj(); }
  else if("zapisany" in d){ nowyHasz = ""; rysuj(); }
  else if("pobierz" in d){
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`T-Olimpians\r\nTwój hasz: ${kreski(nowyHasz)}\r\nLogowanie: ${location.origin}/materialy\r\nNikomu go nie pokazuj.\r\n`], { type: "text/plain" }));
    a.download = "t-olimpians-hasz.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
});
document.addEventListener("click", e => {
  const w = e.target.closest("[data-konto-wyloguj]");
  if(w) return void naWyloguj(w);
  const k = e.target.closest("[data-konto]");
  if(k){ karta = k.dataset.konto || karta; widacHasz = false; rysuj(); fokus(); }
});
addEventListener("tol:konto", () => { stan(); if(otwarte() && !zajete && !nowyHasz && haszKomputera()) rysuj(); });
addEventListener("tol:widok", stan);

stan();
const zAdresu = () => { if(location.hash === "#konto") $(haszKomputera() ? ".konto-kto" : ".konto-wejdz").click(); };
addEventListener("hashchange", zAdresu);
zAdresu();
