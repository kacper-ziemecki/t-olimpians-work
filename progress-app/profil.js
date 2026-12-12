/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — okno „Zdjęcie i baner” na liście postępów (kliknięcie w zdjęcie profilowe)

   Po lewej baner na żywo, po prawej cztery zakładki: zdjęcia i nick, ramka, odznaki, statystyki.
   Zmiany są w kopii (rob) i trafiają do bazy dopiero po „Zapisz” (zapiszProfil w liga.js).
   Zdjęcia kadrujemy i zmniejszamy tutaj, w przeglądarce — oryginał nigdzie nie jest wysyłany.
   Odznaki, statystyki i rysowanie banera: baner.js, ramki: ramki.js, wygląd: baner.css.
   ══════════════════════════════════════════════════════════════════ */

import { profil, fakty, zapiszProfil } from "/progress-app/liga.js";
import { ODZNAKI, STATY, KOLORY, MAX, odznakaOf, odznakaUrl, odblokowana, stopien, statOf, statWartosc, karta, banerHTML, nazwaHTML, pokazBanery, kolorRamki, esc } from "/progress-app/baner.js";
import { RAMKI, ramkaHTML } from "/progress-app/ramki.js";

const FOTO = {
  avatar: { nazwa: "Zdjęcie profilowe", opis: "Kwadrat. Widać je na Twojej liście postępów.", w: 256, h: 256, max: 60000 },
  baner:  { nazwa: "Zdjęcie na banerze", opis: "Pionowe. Lewą stronę zasłonią odznaki i statystyki, więc postać ustaw po prawej.", w: 480, h: 640, max: 200000 }
};
const ZOOM_MAX = 4;

let d = null;                // otwarte okno
let rob = null, start = "";  // edytowana kopia i jej stan po otwarciu (JSON)
let f = null;                // fakty() z chwili otwarcia
let zakladka = "foto";
let slot = { odznaki: 0, staty: 0 };
let kadr = {};               // { avatar, baner }: { src, x, y, k } — wgrane zdjęcie, środek kadru i powiększenie
let zajete = false;

const $ = s => d.querySelector(s);
const zmienione = () => JSON.stringify(rob) !== start;

export function zamknijProfil(){ if(d) d.close(); }
export function otworzProfil(naZakladce){
  if(d) return;
  rob = profil();
  if(!rob) return;
  start = JSON.stringify(rob);
  f = fakty();
  zakladka = naZakladce || "foto";
  slot = { odznaki: wolny(rob.odznaki), staty: wolny(rob.staty) };
  kadr = {}; zajete = false;
  d = document.createElement("dialog");
  d.className = "pf";
  d.setAttribute("aria-labelledby", "pfTytul");
  d.innerHTML = `
    <div class="pf-okno">
      <header class="pf-gora"><h2 id="pfTytul">Zdjęcie i baner</h2><button type="button" class="btn-ghost pf-x" data-pf="zamknij" aria-label="Zamknij">✕</button></header>
      <div class="pf-srodek">
        <aside class="pf-podglad"><div id="pfBaner"></div>
          <button type="button" class="btn-ghost" data-pf="pokaz">Zobacz na starcie rundy</button></aside>
        <div class="pf-opcje">
          <div class="pf-zakladki" role="tablist">${[["foto", "Zdjęcia<span> i nick</span>"], ["ramka", "Ramka"], ["odznaki", "Odznaki"], ["staty", "Statystyki"]]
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
  d.addEventListener("cancel", e => { if(e.target !== d) return; e.preventDefault(); sprobujZamknac(); });
  d.addEventListener("close", e => { if(e.target !== d) return; d.remove(); d = null; kadr = {}; });
  d.showModal();
  rysujZakladke(); rysujBaner(); guziki();
}
document.addEventListener("tol-edytuj-baner", () => otworzProfil());

const wolny = t => Math.max(0, t.indexOf(""));

/* ─ dół okna: Zapisz, a przy zamykaniu ze zmianami pytanie ─ */

function msg(t, zle){ const m = $("#pfMsg"); m.textContent = t || ""; m.classList.toggle("err", !!zle); }
function guziki(pytanie){
  $("#pfGuziki").innerHTML = pytanie
    ? `<button type="button" class="btn-ghost" data-pf="odrzuc">Nie zapisuj</button><button type="button" class="btn-primary" data-pf="zapisz">Zapisz</button>`
    : `<button type="button" class="btn-primary" data-pf="zapisz" ${zajete || !zmienione() ? "disabled" : ""}>${zajete ? "Zapisywanie…" : "Zapisz"}</button>`;
}
function sprobujZamknac(){
  if(zajete) return;
  if(!zmienione()){ d.close(); return; }
  msg("Masz niezapisane zmiany."); guziki(true);
  $('[data-pf="zapisz"]').focus();
}
async function zapisz(){
  const okno = d;
  Object.keys(kadr).forEach(eksport);        // kadr przesunięty przed chwilą też ma się zapisać
  zajete = true; msg(""); guziki();
  try{
    await zapiszProfil(rob);
    if(d === okno) d.close();
  }catch(e){
    console.error("Profil:", e);
    if(d !== okno) return;
    zajete = false; guziki();
    msg("Nie udało się zapisać — sprawdź internet i spróbuj ponownie.", true);
  }
}
function zmiana(){ rysujBaner(); msg(""); guziki(); }
function rysujBaner(){ $("#pfBaner").innerHTML = banerHTML(karta(rob, f), { puste: true }); }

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
    <label class="pf-pole"><span class="field-label">Nick na banerze</span><input type="text" data-wpis="nick" maxlength="${MAX.nick}" value="${esc(rob.nick)}" autocomplete="off" spellcheck="false"></label>
    <div class="pf-foty">${Object.entries(FOTO).map(([id, o]) => `<section class="pf-foto pf-foto-${id}">
      <h3>${o.nazwa}</h3><p>${o.opis}</p>
      <div class="pf-kadr" style="aspect-ratio:${o.w}/${o.h}">${kadr[id]
        ? `<canvas id="kadr-${id}" width="${o.w}" height="${o.h}" tabindex="0" aria-label="Kadr zdjęcia: przeciągnij albo użyj strzałek, + i −"></canvas>${id === "baner" ? `<i class="pf-zaslona" aria-hidden="true"></i>` : ""}`
        : rob[id] ? `<img src="${rob[id]}" alt="">` : `<span>${id === "avatar" ? esc(rob.nick.charAt(0)) : "Brak zdjęcia"}</span>`}</div>
      ${kadr[id] ? `<label class="pf-zoom"><span>Powiększenie</span><input type="range" min="1" max="${ZOOM_MAX}" step="0.01" value="${kadr[id].k}" data-zoom="${id}"></label>` : ""}
      <div class="pf-rzad"><label class="btn-ghost pf-wgraj">${rob[id] ? "Zmień" : "Wgraj zdjęcie"}<input type="file" accept="image/*" data-plik="${id}"></label>
        ${rob[id] ? `<button type="button" class="btn-ghost" data-usun="${id}">Usuń</button>` : ""}</div>
    </section>`).join("")}</div>`;
}

function ramkaZakladkaHTML(){
  return `<fieldset class="pf-kolory"><legend class="field-label">Kolor</legend>${KOLORY.map(k => `<label title="${k.nazwa}"><input type="radio" name="pfKolor" value="${k.id}" ${rob.kolor === k.id ? "checked" : ""}><i style="--a:${kolorRamki(k.id, rob.ramka, f.liga)}"></i><span>${k.nazwa}</span></label>`).join("")}</fieldset>`
    + RAMKI.map(g => `<section class="pf-grupa"><h3>${g.grupa}</h3><div class="pf-ramki">${g.lista.map(r => { const kolor = kolorRamki(rob.kolor, r.id, f.liga);
      return `<button type="button" class="pf-ramka" data-ramka="${r.id}" aria-pressed="${rob.ramka === r.id}">
        <span class="rm-prob${r.id ? "" : " cienka"}" style="--a:${kolor}"><i></i>${ramkaHTML(r.id, kolor, f.liga)}</span><b>${r.nazwa}</b></button>`;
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

/* trzy miejsca na banerze; kliknięte miejsce = tam trafi następna odznaka albo statystyka */
function slotyHTML(co, wnetrze){
  return `<div class="pf-sloty pf-sloty-${co}" role="group" aria-label="Miejsca na banerze">${rob[co].map((id, i) => `<div class="pf-slot">
    <button type="button" data-slot="${i}" aria-pressed="${slot[co] === i}" aria-label="Miejsce ${i + 1}${id ? "" : ", wolne"}">${id ? wnetrze(id) : `<span class="pf-wolne">Miejsce ${i + 1}</span>`}</button>
    ${id ? `<button type="button" class="pf-zdejmij" data-zdejmij="${i}" aria-label="Zdejmij" title="Zdejmij">✕</button>` : ""}</div>`).join("")}</div>`;
}
function odznakiHTML(){
  return slotyHTML("odznaki", id => { const s = stopien(odznakaOf(id), f); return `<img src="${odznakaUrl(s.id)}" alt="${esc(s.nazwa)}">`; })
    + ODZNAKI.map(g => `<section class="pf-grupa"><h3>${g.grupa}</h3>${g.auto ? "" : g === ODZNAKI[0] ? `<p>Wybieraj tylko te, które naprawdę masz. Zobaczą je inni uczestnicy i nauczyciel.</p>` : ""}
      <div class="pf-odznaki">${g.lista.map(o => {
        const ok = odblokowana(o, f), na = rob.odznaki.includes(o.id), ile = f[o.z], s = stopien(o, f);
        const st = o.ewolucje ? [o, ...o.ewolucje] : [], cel = st.find(e => !odblokowana(e, f));      // cel = następny stopień ewolucji
        return `<button type="button" class="pf-odznaka" data-odznaka="${o.id}" aria-pressed="${na}" ${ok ? "" : "disabled"}>
          <img src="${odznakaUrl(s.id)}" alt=""><b>${s.nazwa}</b>${na ? "<small>Na banerze</small>"
          : ok ? "" : `<small>${o.z === "szkopul" && ile === null ? "Połącz konto Szkopuł" : `${ile || 0} / ${o.ile}`}</small>`}${st.length ? `<span class="pf-ewolucje">${st.map(e => `<img src="${odznakaUrl(e.id)}" alt="" title="${e.nazwa}" class="${odblokowana(e, f) ? "" : "brak"}">`).join("")}</span>${ok ? `<small class="pf-cel">${cel ? `Ewolucja: ${ile} / ${cel.ile}` : "Najwyższy stopień"}</small>` : ""}` : ""}</button>`;
      }).join("")}</div></section>`).join("");
}
function statyHTML(){
  const w = s => esc(statWartosc(s, rob, f) || "–");
  return slotyHTML("staty", id => { const s = statOf(id); return `<small>${nazwaHTML(s.wlasna ? rob.wlasna.n || s.nazwa : s.nazwa)}</small><b>${w(s)}</b>`; })
    + `<ul class="pf-staty">${STATY.map(s => {
      const auto = s.auto && (f[s.auto] !== null || !s.reczna), na = rob.staty.includes(s.id), v = statWartosc(s, rob, f);
      const pole = auto ? `<output>${w(s)}</output>`
        : `<input type="text" data-wart="${s.id}" aria-label="${s.wlasna ? "Wartość własnej statystyki" : s.nazwa}" maxlength="${s.tekst ? MAX.tekst : MAX.wart}" ${s.tekst ? "" : 'inputmode="numeric"'} value="${esc(v)}" placeholder="${s.wlasna ? "wartość" : s.tekst ? "np. Dijkstra" : "0"}" autocomplete="off">`;
      return `<li class="${s.wlasna ? "wlasna" : ""}">${s.wlasna ? `<input type="text" data-wpis="wlasna" aria-label="Nazwa własnej statystyki" maxlength="${MAX.nazwa}" value="${esc(rob.wlasna.n)}" placeholder="Własna statystyka" autocomplete="off">`
        : `<span><b>${s.nazwa}</b>${auto ? "<small>liczy się samo</small>" : ""}</span>`}${pole}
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
  const klucz = a && d.contains(a) && ["odznaka", "stat", "slot", "zdejmij"].map(k => a.dataset[k] !== undefined ? `[data-${k}="${a.dataset[k]}"]` : "").find(Boolean);
  rysujZakladke();
  const n = klucz && ($(klucz) || $(klucz.replace("zdejmij", "slot")));
  if(n) n.focus({ preventScroll: true });
  box.scrollTop = y; $(".pf-srodek").scrollTop = y2;
  zmiana();
}

/* ─ zdarzenia ─ */

function klik(e){
  const b = e.target.closest("button");
  if(!b || zajete) return;
  const { pf, zakl, slot: s, zdejmij, odznaka, stat, usun, ramka } = b.dataset;
  const co = zakladka === "odznaki" ? "odznaki" : "staty";
  if(pf === "zamknij") sprobujZamknac();
  else if(pf === "odrzuc") d.close();
  else if(pf === "zapisz") zapisz();
  else if(pf === "pokaz"){
    const rywal = { nick: "Rywal", kolor: "kosc", baner: "", liga: "", rating: 0, odznaki: [], staty: [], miejsce: 0 };
    pokazBanery({ tytul: "Tak zobaczą Cię inni", opis: "Na starcie rundy banery pokazują się po trzy, od najwyższego ratingu.", ja: "ja", karty: [{ ...karta(rob, f), id: "ja", miejsce: 1 }, { ...rywal, id: "r1", miejsce: 2 }, { ...rywal, id: "r2", miejsce: 3 }] });
  }
  else if(zakl){ zakladka = zakl; $(".pf-opcje").scrollTop = 0; rysujZakladke(); }
  else if(s !== undefined){ slot[co] = +s; odswiez(); }
  else if(zdejmij !== undefined){ rob[co][+zdejmij] = ""; slot[co] = +zdejmij; odswiez(); }
  else if(ramka !== undefined){ rob.ramka = ramka; odswiezRamki(); zmiana(); }
  else if(odznaka) przelacz("odznaki", odznaka);
  else if(stat){
    const st = statOf(stat);
    if(!rob.staty.includes(stat) && !(statWartosc(st, rob, f) && (!st.wlasna || rob.wlasna.n))){
      msg(st.auto && !st.reczna ? "Ta statystyka jeszcze się wczytuje." : st.wlasna ? "Najpierw wpisz nazwę i wartość statystyki." : `Najpierw wpisz wartość: ${st.nazwa}.`, true);
      const pole = [...b.closest("li").querySelectorAll("input")].find(i => !i.value);
      if(pole) pole.focus();
      return;
    }
    przelacz("staty", stat);
  }
  else if(usun){ delete kadr[usun]; rob[usun] = ""; rysujZakladke(); zmiana(); }
}
function wpis(e){
  const t = e.target, v = t.value ? t.value.replace(/\s+/g, " ").trim() : "";
  if(t.dataset.zoom){ ustawKadr(t.dataset.zoom, { k: +t.value }); return; }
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

/* ─ zdjęcia: wczytanie, kadr, zapis do małego obrazka ─ */

async function plik(e){
  const id = e.target.dataset.plik, p = e.target.files && e.target.files[0], okno = d;
  if(!id || !p) return;
  e.target.value = "";
  msg("");
  let bmp;
  try{ bmp = await createImageBitmap(p); }
  catch(err){ if(d === okno) msg("Nie udało się otworzyć tego pliku. Wgraj zdjęcie JPG, PNG albo WebP.", true); return; }
  if(d !== okno) return;
  const m = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), src = document.createElement("canvas");
  src.width = Math.max(1, Math.round(bmp.width * m)); src.height = Math.max(1, Math.round(bmp.height * m));
  const c = src.getContext("2d");
  c.imageSmoothingQuality = "high";
  c.drawImage(bmp, 0, 0, src.width, src.height);
  bmp.close();
  kadr[id] = { src, x: src.width / 2, y: src.height / 2, k: 1 };
  if(zakladka === "foto") rysujZakladke();
  eksport(id);
}
/* wycinek źródła dla kadru; k = 1 → zdjęcie ledwo wypełnia ramkę */
function wycinek(id){
  const q = kadr[id], o = FOTO[id], s = Math.max(o.w / q.src.width, o.h / q.src.height) * q.k;
  return { w: o.w / s, h: o.h / s, s };
}
function ustawKadr(id, zm){
  const q = Object.assign(kadr[id], zm);
  q.k = Math.min(ZOOM_MAX, Math.max(1, q.k));
  const { w, h } = wycinek(id);
  q.x = Math.min(q.src.width - w / 2, Math.max(w / 2, q.x));
  q.y = Math.min(q.src.height - h / 2, Math.max(h / 2, q.y));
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
  let url = "";
  for(const j of [.86, .74, .6, .45]){
    url = c.toDataURL("image/webp", j);
    if(!url.startsWith("data:image/webp")) url = c.toDataURL("image/jpeg", j);      // Safari nie zapisuje WebP
    if(url.length < o.max) break;
  }
  const pierwsze = !rob[id];
  rob[id] = url;
  if(pierwsze && zakladka === "foto") rysujZakladke();                               // pojawia się „Usuń”
  zmiana();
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
