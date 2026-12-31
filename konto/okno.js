/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — guzik i okno konta (materialy.html, zadania-oi-oij.html)

   Logowanie haszem albo nowe konto; potem okno pokazuje hasz, stan zapisu i wylogowanie. Konto zostaje na komputerze,
   dopóki ktoś nie kliknie „Wyloguj się”. Nowe konto to konto otwarte z liga/konto.js, na razie bez ligi.
   Okno otwiera skrypt strony (klik w [data-konto]), tu jest jego treść; data-konto="hasz" albo "nowe" wybiera zakładkę.
   Adres …/materialy#konto otwiera je od razu.
   „Zapomniałem haszu” rozwija pod polem numer telefonu; style .zh-* są w materialy.html i konto/postepy.css.
   ══════════════════════════════════════════════════════════════════ */

import { haszKomputera, konto, wyloguj, ileCudzych, wezCudze, ileDoDopisania, ileZrobionych } from "./pamiec.js";
import { synchronizuj } from "./konto.js";

const $ = s => document.querySelector(s), okno = $("#kontoOkno"), box = $("#kontoTresc"), tytul = $("#kontoTytul");
const ile = n => n + " " + (n === 1 ? "zadanie" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "zadania" : "zadań");
const grupy = h => h.match(/.{4}/g), kreski = h => grupy(h).join("-");

let karta = "hasz";          // „hasz” | „nowe”
let nowyHasz = "";           // świeżo założone konto: najpierw trzeba zapisać hasz
let widacHasz = false, zajete = false;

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
const TEL = "+48 720 854 368", telHTML = `<a href="tel:${TEL.replace(/ /g, "")}" style="white-space:nowrap">${TEL}</a>`;
// zwinięty numer jest niewidoczny (visibility), więc nie łapie fokusu
const numerHTML = `<div class="zh-rozwin" id="kontoNumer"><div><div class="zh-numer">
        <span class="zh-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 3.6h2.9l1.6 4.3-2.1 1.4a11.4 11.4 0 0 0 6.1 6.1l1.4-2.1 4.3 1.6v2.9a2.4 2.4 0 0 1-2.6 2.4A15 15 0 0 1 3.8 6.2a2.4 2.4 0 0 1 2.4-2.6z"/></svg></span>
        <div class="zh-dane">Zadzwoń na numer ${telHTML} Kacper Ziemecki, CEO <span style="white-space:nowrap">T-Olimpians</span></div>
        <button type="button" class="btn" data-kopiuj-numer>Kopiuj</button></div></div></div>`;

function wejscieHTML(){
  const n = ileDoDopisania(), hasz = karta === "hasz";
  return `<div class="konto-karty" role="tablist" aria-label="Logowanie albo nowe konto">
      <button type="button" role="tab" data-karta="hasz" aria-selected="${hasz}">Mam hasz</button><button type="button" role="tab" data-karta="nowe" aria-selected="${!hasz}">Nowe konto</button></div>
    ${n ? `<p class="konto-uwaga">Na tym komputerze masz zadania zrobione bez logowania (<b>${n}</b>). Dopiszemy je do konta, a tutaj też zostaną.</p>` : ""}
    ${hasz ? `<form data-f="hasz" novalidate><div class="zh-wiersz"><label for="kontoHasz">Twój hasz</label><button type="button" class="zh-link" data-zapomnialem aria-expanded="false" aria-controls="kontoNumer">Zapomniałem haszu</button></div>
      <input type="text" id="kontoHasz" name="hasz" placeholder="xxxx-xxxx-xxxx-xxxx" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false">
      <p>Ten sam, którym wchodzisz na listę postępów i do ligi.</p>${BLAD}
      ${numerHTML}
      <button class="btn btn-main">Zaloguj się</button></form>`
    : `<form data-f="nowe" novalidate><label for="kontoNick">Nick</label>
      <input type="text" id="kontoNick" name="nick" maxlength="20" autocomplete="off" spellcheck="false">
      <p>Zobaczą go inni, jeśli wystartujesz w lidze, więc nie wpisuj imienia i nazwiska. Jeśli uczysz się w T-Olimpians, masz już konto: hasz dostaniesz od nauczyciela.</p>
      <label for="kontoImieNazwisko">Imię i nazwisko (nieobowiązkowe)</label>
      <input type="text" id="kontoImieNazwisko" name="imie" maxlength="60" autocomplete="name" spellcheck="false">
      <p>Po nim znajdziemy Twoje wyniki z olimpiad i odblokujemy odznaki. Innym go nie pokazujemy.</p>${BLAD}
      <button class="btn btn-main">Stwórz konto</button></form>`}
    <p>Konto zostanie na tym komputerze, dopóki nie klikniesz „Wyloguj się”.</p>`;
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
  tytul.textContent = nowyHasz ? "Konto gotowe" : haszKomputera() ? (k && k.imie || "Twoje konto") : "Konto olimpijczyka";
  box.innerHTML = nowyHasz ? nowyHTML() : haszKomputera() ? kontoHTML() : wejscieHTML();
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
  const f = e.target, b = f.querySelector(".btn-main"), p = f.querySelector(".blad"), napis = b.textContent;
  const zle = t => { p.textContent = t; };
  zle("");
  zajete = b.disabled = true;
  b.textContent = f.dataset.f === "nowe" ? "Tworzę konto…" : "Sprawdzam…";
  try{
    const u = await import("/progress-app/uczniowie.js");
    if(f.dataset.f === "nowe"){
      const { zalozKonto } = await import("/liga/konto.js");
      nowyHasz = await zalozKonto(f.nick.value, "", f.imie.value);
      u.saveStudentHash(nowyHasz, true);
    }else{
      const h = u.parseHash(f.hasz.value);
      if(!h) return zle("To nie wygląda na hasz. Ma 16 znaków: cyfry i litery a–f.");
      if(!await u.fetchProfile(h)) return zle("Nie ma konta z takim haszem. Sprawdź, czy nie ma w nim literówki.");
      u.saveStudentHash(h, true);
    }
    rysuj();
  }catch(err){
    if(!err.doOsoby) console.error("Konto:", err);
    zle(err.doOsoby ? err.message : "Nie udało się połączyć z bazą. Sprawdź internet i spróbuj ponownie.");
  }finally{ zajete = b.disabled = false; b.textContent = napis; }
});
box.addEventListener("click", e => {
  const b = e.target.closest("button");
  if(!b) return;
  const d = b.dataset;
  if(d.karta){ if(zajete) return; karta = d.karta; rysuj(); fokus(); }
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
