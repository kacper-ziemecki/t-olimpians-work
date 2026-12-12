/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — sekcja „Liga i zawody” na liście postępów (progress-app/index.html)

   Kolejne ekrany:
     1. logowanie do Szkopuła  →  2. „Synchronizowanie danych”  →  3. wybór ligi
     →  4. wykres ratingu (po lewej) i nadchodzące zawody tej ligi (po prawej)

   Na zawody trzeba się zapisać („Zapisz się”). Wtedy baner ucznia (baner.js) trafia do karty, którą widzą
   pozostali uczestnicy, a na starcie rundy wszyscy zapisani oglądają banery po trzy, od najwyższego ratingu.

   HASŁO DO SZKOPUŁA nie jest nigdzie zapisywane. Leci raz przez nasze proxy (szkopul-proxy/worker.js)
   prosto do Szkopuła, a wraca sesja, która zostaje tylko w przeglądarce ucznia (patrz sesja niżej).

   DANE — Firestore, kolekcja training_items_<hasz>_liga (ligaCollection w uczniowie.js):
     szkopul  { login, zrobione: [klucz…], proby: [klucz…], sync }
                klucz = kawałek adresu https://szkopul.edu.pl/problemset/problem/<klucz>/site/,
                ten sam co w zadania-oi.json i zadania-oij.json.
                zrobione = 100 pkt, proby = wysłane, ale bez kompletu punktów.
                Zadania na zawody dobieramy spoza zrobionych (i prób) wszystkich uczestników.
     liga     { liga: "zloto", wybrano, historia: [{ t, nazwa, po, miejsce }] }
                historia = zawody ucznia od najstarszych, po = rating po zawodach. Pusta → rating 0.
                zapisy = { <id zawodów>: koniec w ms } — gdzie leży karta ucznia. Dobę po końcu karta znika.
     profil   zdjęcie profilowe i baner (opis w baner.js, okno edycji w profil.js)

   ZAWODY — progress-app/zawody.json, lista:
     { "id": "runda-1", "nazwa": "Runda 1", "ligi": ["braz", "srebro"], "start": "2026-12-20T17:00:00+01:00",
       "minuty": 120, "opis": "3 zadania", "url": "https://…" }
     „id” jest dowolne, ale bez niego zmiana nazwy albo terminu gubi zapisy. Bez „ligi” zawody są dla wszystkich. Zakończone znikają z listy same.
   ══════════════════════════════════════════════════════════════════ */

import { collection, doc, setDoc, getDocs, onSnapshot, writeBatch, deleteField } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, ligaCollection } from "/progress-app/uczniowie.js";
import { LIGI, ligaOf, esc, czystyProfil, karta, idZawodow, idKarty, kartaRef, kartyRef, ranking, pokazBanery, pokazTrwa } from "/progress-app/baner.js";

const PROXY = "https://szkopul-proxy.kacperziemecki.workers.dev";   // to samo co SZK_DEFAULT_PROXY w zadania-oi-oij.html
const ZAWODY_URL = "/progress-app/zawody.json";
const AUTO_SYNC_MS = 6 * 60 * 60 * 1000;      // przy wejściu na stronę odświeżamy zadania najwyżej co 6 godzin

const RATING_MAX = 3000;
const POKAZ_SAM_MS = 15 * 60 * 1000;           // banery wyskakują same najwyżej kwadrans po starcie
const DOBA = 24 * 60 * 60 * 1000;

const box = document.getElementById("ligaBody");
const meta = document.getElementById("ligaMeta");

let ucz = null;              // { hash, preview, imie(), aktywnosc(), zmiana() } — otwarty uczeń
let dane = null;             // { szkopul, liga, zapisy, profil } z bazy; null = jeszcze się wczytuje
let blad = "";               // komunikat pod formularzem / przy statusie
let zajete = "";             // "login" | "sync" | "liga" — trwająca operacja
let wybor = false;           // „Zmień ligę”
let ponownie = false;        // formularz logowania mimo zapisanych danych (sesja wygasła)
let unsub = null;
let zawody = null;           // null = wczytuje się, false = błąd
let wykres = null;
let zegar = null, stanListy = "";   // co sekundę: start rundy i odświeżenie listy zawodów
let zajeteZawody = "";              // id zawodów, dla których trwa zapis albo wczytywanie banerów
let bladZawodow = "";

function plural(n, one, few, many){
  if(n === 1) return one;
  const d = n % 10, s = n % 100;
  return (d >= 2 && d <= 4 && (s < 12 || s > 14)) ? few : many;
}

/* ─ sesja Szkopuła: tam, gdzie hasz ucznia („Zapamiętaj mnie” → localStorage, inaczej tylko ta karta) ─ */

const SESJA_KEY = "tol_liga_szkopul";
function sklepy(){ try{ return [localStorage, sessionStorage]; }catch(e){ return []; } }
function sesja(){
  for(const s of sklepy()){
    try{
      const o = JSON.parse(s.getItem(SESJA_KEY));
      if(o && ucz && o.hash === ucz.hash && o.session) return o;
    }catch(e){}
  }
  return null;
}
function zapiszSesje(o){
  zapomnijSzkopul();
  try{ (localStorage.getItem("tol_uczen_hasz") ? localStorage : sessionStorage).setItem(SESJA_KEY, JSON.stringify(o)); }catch(e){}
}
export function zapomnijSzkopul(){
  for(const s of sklepy()) try{ s.removeItem(SESJA_KEY); }catch(e){}
}

/* ─ rozmowa z proxy ─ */

async function proxy(path, opts){
  let res, data = null;
  try{ res = await fetch(PROXY + path, opts); }
  catch(e){ throw new Error("Nie udało się połączyć ze Szkopułem — sprawdź internet i spróbuj ponownie."); }
  try{ data = await res.json(); }catch(e){}
  if(!res.ok || !data){
    const err = new Error((data && data.error) || "Szkopuł chwilowo nie odpowiada — spróbuj za kilka minut.");
    err.expired = !!(data && data.expired);
    throw err;
  }
  return data;
}

/* pobiera ruszone zadania i zapisuje je uczniowi */
async function pobierzZadania(u, s){
  const { problems } = await proxy("/scores", { headers: { "X-Szkopul-Session": s.session, "X-Szkopul-Csrf": s.csrf || "" } });
  if(ucz !== u) return;
  const lista = (Array.isArray(problems) ? problems : []).filter(p => p && typeof p.key === "string" && p.key);
  const ok = p => p.status === "OK" || p.score >= 100;
  const stare = dane && dane.szkopul;
  // pusta odpowiedź przy koncie, które miało zadania, to błąd po drodze — nie kasujemy nią listy
  if(!lista.length && stare && stare.login === s.login && stare.zrobione.length + stare.proby.length > 0)
    throw new Error("Szkopuł oddał pustą listę zadań — zostaje poprzednia. Spróbuj później.");
  await setDoc(doc(db, ligaCollection(u.hash), "szkopul"), {
    login: s.login,
    zrobione: lista.filter(ok).map(p => p.key),
    proby: lista.filter(p => !ok(p)).map(p => p.key),
    sync: Date.now()
  });
}

async function zaloguj(login, haslo){
  const u = ucz;
  blad = ""; zajete = "login"; rysuj();
  try{
    const d = await proxy("/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ login, password: haslo })
    });
    if(ucz !== u) return;
    const s = { hash: u.hash, session: d.session, csrf: d.csrf || "", login: d.username || login };
    zapiszSesje(s);
    await pobierzZadania(u, s);
    if(ucz === u) ponownie = false;
  }catch(e){
    if(ucz !== u) return;
    console.error("Szkopuł:", e);
    blad = komunikat(e);
  }finally{
    if(ucz === u){ zajete = ""; rysuj(); }
  }
}

async function synchronizuj(cicho){
  const u = ucz, s = sesja();
  if(zajete || u.preview) return;
  if(!s){ ponownie = true; blad = ""; rysuj(); return; }
  blad = ""; zajete = "sync"; rysujMeta();
  try{ await pobierzZadania(u, s); }
  catch(e){
    if(ucz !== u) return;
    console.error("Szkopuł:", e);
    if(e.expired){
      zapomnijSzkopul();
      if(!cicho){ ponownie = true; blad = "Sesja Szkopuła wygasła — zaloguj się ponownie."; }
    }else if(!cicho) blad = komunikat(e);
  }finally{
    if(ucz === u){ zajete = ""; rysuj(); }
  }
}

/* błędy Firestore są po angielsku — uczeń dostaje zdanie po polsku */
const komunikat = e => e && e.code ? "Nie udało się zapisać danych — spróbuj ponownie." : (e && e.message) || "Coś poszło nie tak — spróbuj ponownie.";

async function wybierzLige(id){
  const u = ucz;
  if(zajete) return;
  blad = ""; zajete = "liga"; rysuj();
  try{
    await setDoc(doc(db, ligaCollection(u.hash), "liga"), { liga: id, wybrano: Date.now() }, { merge: true });
    if(ucz === u){
      wybor = false;
      if(dane && dane.liga) dane.liga.liga = id;
      odswiezKarty().catch(e => console.error("Karta:", e));
    }
  }catch(e){
    if(ucz !== u) return;
    console.error("Liga:", e);
    blad = komunikat(e);
  }finally{
    if(ucz === u){ zajete = ""; rysuj(); }
  }
}

/* ─ otwarcie i zamknięcie (index.html: signIn / signOut) ─ */

/* imie() = imię z profilu, aktywnosc() = { zadania, tematy, seria } z listy (null = lista się wczytuje), zmiana() = przyszły nowe dane */
export function openLiga({ hash, preview, imie, aktywnosc, zmiana }){
  closeLiga();
  const u = ucz = { hash, preview: !!preview, imie, aktywnosc, zmiana };
  rysuj();
  zegar = setInterval(tik, 1000);
  if(zawody === null || zawody === false) wczytajZawody();
  let pierwsze = true;
  unsub = onSnapshot(collection(db, ligaCollection(hash)), snap => {
    if(ucz !== u) return;
    const d = Object.fromEntries(snap.docs.map(x => [x.id, x.data()]));
    const s = d.szkopul, l = d.liga;
    const tab = v => Array.isArray(v) ? v : [];
    dane = {
      szkopul: s && s.login ? { login: String(s.login), zrobione: tab(s.zrobione), proby: tab(s.proby), sync: Number(s.sync) || 0 } : null,
      liga: l && ligaOf(l.liga) ? { liga: l.liga, historia: tab(l.historia).filter(h => h && Number.isFinite(h.po)) } : null,
      zapisy: l && l.zapisy && typeof l.zapisy === "object" ? { ...l.zapisy } : {},
      profil: d.profil || null
    };
    if(!zajete) rysuj();
    u.zmiana();
    if(pierwsze){
      pierwsze = false;
      if(!u.preview) posprzatajKarty(u).catch(e => console.error("Karty:", e));
      if(!u.preview && dane.szkopul && sesja() && Date.now() - dane.szkopul.sync > AUTO_SYNC_MS) synchronizuj(true);
    }
  }, err => {
    if(ucz !== u) return;
    console.error("Liga:", err);
    dane = null;
    zniszczWykres();
    meta.innerHTML = "";
    box.innerHTML = `<div class="empty">⚠ Nie udało się wczytać ligi — odśwież stronę albo spróbuj później.</div>`;
  });
}
export function closeLiga(){
  if(unsub) unsub();
  clearInterval(zegar);
  zegar = null; stanListy = ""; zajeteZawody = ""; bladZawodow = "";
  unsub = null; ucz = null; dane = null; blad = ""; zajete = ""; wybor = false; ponownie = false;
  zniszczWykres();
  box.innerHTML = ""; meta.innerHTML = "";
}

async function wczytajZawody(){
  zawody = null;
  try{
    const r = await fetch(ZAWODY_URL);
    if(!r.ok) throw new Error("HTTP " + r.status);
    const d = await r.json();
    zawody = (Array.isArray(d) ? d : [])
      .filter(z => z && typeof z === "object")
      .map(z => ({ ...z, kto: idZawodow(z), t: Date.parse(z.start), koniec: Date.parse(z.start) + (Number(z.minuty) || 0) * 60000 }))
      .filter(z => z.kto && Number.isFinite(z.t));
  }catch(e){ console.error("Zawody:", e); zawody = false; }
  rysujZawody();
}
function rysujZawody(){
  const el = document.getElementById("lgZawody");
  if(el && dane && dane.liga) el.innerHTML = zawodyHTML(dane.liga.liga);
}

/* ─ baner ucznia i zapisy na zawody ─ */

/** Liczby, z których korzystają odznaki i statystyki na banerze. null = jeszcze się wczytuje albo brak konta Szkopuł. */
export function fakty(){
  const l = dane && dane.liga, h = l ? l.historia : [], a = ucz && ucz.aktywnosc ? ucz.aktywnosc() : null;
  return {
    liga: l ? l.liga : "", rating: h.length ? h[h.length - 1].po : 0,
    szkopul: dane && dane.szkopul ? dane.szkopul.zrobione.length : null,
    zadania: a ? a.zadania : null, tematy: a ? a.tematy : null, seria: a ? a.seria : null,
    zawody: dane ? h.length : null, wygrane: h.filter(x => x.miejsce === 1).length,
    passa: h.reduce((p, x) => { const n = x.miejsce === 1 ? p.n + 1 : 0; return { n, max: Math.max(p.max, n) }; }, { n: 0, max: 0 }).max      // najwięcej wygranych pod rząd
  };
}
/** Ustawienia banera z bazy albo null, póki się nie wczytają (wtedy nie wolno ich nadpisywać). */
export const profil = () => dane && ucz ? czystyProfil(dane.profil, ucz.imie()) : null;

export async function zapiszProfil(p){
  const u = ucz;
  if(!u || !dane) throw new Error("Dane jeszcze się wczytują — spróbuj za chwilę.");
  await setDoc(doc(db, ligaCollection(u.hash), "profil"), { ...p, t: Date.now() });
  if(ucz !== u) return;
  dane.profil = p;
  await odswiezKarty();
}
/* nowy baner albo liga → karty w zawodach, które jeszcze trwają */
async function odswiezKarty(){
  const u = ucz;
  if(!u || !dane) return;
  const ids = Object.keys(dane.zapisy).filter(id => dane.zapisy[id] > Date.now());
  if(!ids.length) return;
  const k = karta(profil(), fakty()), idK = await idKarty(u.hash), b = writeBatch(db);
  ids.forEach(id => b.set(kartaRef(id, idK), k, { merge: true }));      // merge: zostaje t (kolejność zapisów)
  await b.commit();
}
async function posprzatajKarty(u){
  const stare = Object.keys(dane.zapisy).filter(id => !(dane.zapisy[id] + DOBA > Date.now()));
  if(stare.length) await wypisz(u, stare);
}
async function wypisz(u, ids){
  const idK = await idKarty(u.hash), b = writeBatch(db);
  ids.forEach(id => b.delete(kartaRef(id, idK)));
  b.set(doc(db, ligaCollection(u.hash), "liga"), { zapisy: Object.fromEntries(ids.map(id => [id, deleteField()])) }, { merge: true });
  await b.commit();
}
async function zmienZapis(z, zapisz){
  const u = ucz;
  if(zajeteZawody || u.preview) return;
  zajeteZawody = z.kto; bladZawodow = ""; rysujZawody();
  try{
    if(zapisz){
      const idK = await idKarty(u.hash), b = writeBatch(db);
      b.set(kartaRef(z.kto, idK), { ...karta(profil(), fakty()), t: Date.now() });
      b.set(doc(db, ligaCollection(u.hash), "liga"), { zapisy: { [z.kto]: z.koniec } }, { merge: true });
      await b.commit();
    }else await wypisz(u, [z.kto]);
  }catch(e){
    console.error("Zapisy:", e);
    if(ucz === u) bladZawodow = zapisz ? "Nie udało się zapisać na zawody — spróbuj ponownie." : "Nie udało się wypisać — spróbuj ponownie.";
  }finally{
    if(ucz === u){ zajeteZawody = ""; rysujZawody(); }
  }
}

/* pokaz banerów; doZadan = po pokazie przejdź do adresu zawodów, sam = wyskoczył bez kliknięcia */
const widzianeKey = z => "tol_pokaz_" + z.kto;
const widziane = z => { try{ return !!localStorage.getItem(widzianeKey(z)); }catch(e){ return false; } };
async function pokaz(z, doZadan, sam){
  const u = ucz;
  if(zajeteZawody || pokazTrwa()) return;
  zajeteZawody = z.kto; bladZawodow = ""; rysujZawody();
  try{
    const [snap, ja] = await Promise.all([getDocs(kartyRef(z.kto)), idKarty(u.hash)]);
    if(ucz !== u) return;
    const k = ranking(snap.docs);
    pokazBanery({ tytul: String(z.nazwa || "Zawody"), opis: k.length + " " + plural(k.length, "uczestnik", "uczestników", "uczestników"), karty: k, ja, url: doZadan ? adres(z) : "" });
    if(z.t <= Date.now()) try{ localStorage.setItem(widzianeKey(z), "1"); }catch(e){}
  }catch(e){
    console.error("Banery:", e);
    if(ucz !== u) return;
    if(doZadan && !sam && adres(z)) location.href = adres(z);    // brak banerów nie może zablokować startu
    else if(!sam) bladZawodow = "Nie udało się wczytać banerów — spróbuj ponownie.";
  }finally{
    if(ucz === u){ zajeteZawody = ""; rysujZawody(); }
  }
}
const adres = z => /^(https?:\/\/|\/)/.test(z.url || "") ? z.url : "";
const probowane = new Set();        // pokaz sam próbuje wyskoczyć tylko raz
function tik(){
  if(!dane || !dane.liga || !Array.isArray(zawody)) return;
  const teraz = Date.now(), stan = zawody.map(z => (teraz >= z.t) + "" + (teraz >= z.koniec)).join();
  if(stan !== stanListy){ stanListy = stan; rysujZawody(); }
  if(ucz.preview || document.hidden || zajeteZawody || document.querySelector("dialog[open]")) return;
  const z = zawody.find(z => dane.zapisy[z.kto] && teraz >= z.t && teraz < Math.min(z.koniec, z.t + POKAZ_SAM_MS) && !widziane(z) && !probowane.has(z.kto));
  if(z){ probowane.add(z.kto); pokaz(z, true, true); }
}

/* ─ rysowanie ─ */

function rysuj(){
  rysujMeta();
  zniszczWykres();
  if(!dane) box.innerHTML = `<div class="empty">Ładowanie…</div>`;
  else if(zajete === "login") box.innerHTML = `
    <div class="lg-sync" role="status"><span class="lg-spin" aria-hidden="true"><i></i><i></i><i></i></span>
      <b>Synchronizowanie danych</b>
      <span>Pobieramy ze Szkopuła listę Twoich zadań. Przy dużej liczbie może to potrwać do minuty — nie zamykaj strony.</span></div>`;
  else if(!dane.szkopul || ponownie) box.innerHTML = logowanieHTML();
  else if(!dane.liga || wybor) box.innerHTML = wyborHTML();
  else{
    box.innerHTML = panelHTML();
    rysujWykres();
  }
}

function rysujMeta(){
  const s = dane && dane.szkopul;
  if(!s || ponownie || zajete === "login"){ meta.innerHTML = ""; return; }
  const n = s.zrobione.length;
  const kiedy = s.sync ? new Date(s.sync).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  meta.innerHTML = `<span>Szkopuł: <b>${esc(s.login)}</b> · <b>${n}</b> ${plural(n, "zrobione zadanie", "zrobione zadania", "zrobionych zadań")}${kiedy ? " · " + esc(kiedy) : ""}</span>`
    + (ucz.preview ? "" : `<button type="button" class="btn-ghost" data-lg="sync" ${zajete ? "disabled" : ""}>${zajete === "sync" ? "Synchronizowanie…" : "Synchronizuj"}</button>`);
}

const bladHTML = () => `<div class="lg-msg" role="alert">${esc(blad)}</div>`;

function logowanieHTML(){
  if(ucz.preview) return `<div class="empty">Uczeń nie połączył jeszcze konta Szkopuł. Musi to zrobić sam, po zalogowaniu na swoją listę.</div>`;
  return `
    <div class="lg-login">
      <div class="lg-login-t">
        <b>${ponownie ? "Zaloguj się ponownie do Szkopuła, żeby odświeżyć listę zadań." : "Aby wziąć udział w lidze T-Olimpians oraz zawodach, proszę zalogować się do konta Szkopuł."}</b>
        <p>Dzięki temu wiemy, które zadania masz już zrobione, i na zawody wybieramy takie, których nikt z uczestników jeszcze nie robił.</p>
        <p>Hasła nie zapisujemy. Służy tylko do jednorazowego zalogowania na Szkopule. Zapisujemy Twój login i listę zadań.</p>
      </div>
      <form id="lgForm">
        <label><span class="field-label">Login na Szkopule</span><input type="text" name="login" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" required value="${esc(ponownie && dane.szkopul ? dane.szkopul.login : "")}"></label>
        <label><span class="field-label">Hasło do Szkopuła</span><input type="password" name="haslo" autocomplete="current-password" required></label>
        ${blad ? bladHTML() : ""}
        <div class="lg-btns">
          <button type="submit" class="btn-primary">Zaloguj i synchronizuj</button>
          ${ponownie ? `<button type="button" class="btn-ghost" data-lg="anuluj">Anuluj</button>` : ""}
        </div>
      </form>
    </div>`;
}

/* odznaka ligi: klawisz z img/rangi (sześć diod dookoła zapala się z rangą) */
const odznakaHTML = l => `<span class="lg-odznaka" aria-hidden="true"><img src="/img/rangi/klawisz-${l.id}.svg" width="240" height="240" alt=""></span>`;

function wyborHTML(){
  const teraz = dane.liga && dane.liga.liga;
  return `
    <p class="lg-lead">${wybor ? "Wybierz nową ligę albo kliknij swoją, żeby wrócić. Twój rating i historia zawodów zostają." : "Dane zsynchronizowane. Wybierz ligę, w której chcesz startować."}</p>
    <div class="lg-ligi" role="group" aria-label="Wybór ligi">
      ${LIGI.map(l => `<button type="button" class="lg-liga" data-liga="${l.id}" style="--lk:${l.kolor}" ${zajete ? "disabled" : ""} ${teraz === l.id ? 'aria-current="true"' : ""}>
        ${odznakaHTML(l)}<b>${l.nazwa}</b><small>${teraz === l.id ? "Twoja liga" : l.opis}</small></button>`).join("")}
    </div>
    ${blad ? bladHTML() : ""}`;
}

function panelHTML(){
  const l = ligaOf(dane.liga.liga), h = dane.liga.historia;
  const rating = h.length ? h[h.length - 1].po : 0;
  return `
    ${blad ? bladHTML() : ""}
    <div class="lg-panel">
      <div class="st-panel lg-rating">
        <div class="lg-kto" style="--lk:${l.kolor}">
          ${odznakaHTML(l)}
          <div><small>Liga</small><b>${l.nazwa}</b></div>
          <div class="lg-pkt"><small>Rating</small><b>${rating}</b></div>
          <button type="button" class="btn-ghost" data-lg="zmien">Zmień ligę</button>
        </div>
        <p class="lg-zakres">Zakres: ${l.url ? `<a href="${l.url}" target="_blank" rel="noopener">${l.opis}</a>` : l.opis}</p>
        <div class="lg-wykres"><canvas id="lgWykres" role="img" aria-label="Wykres ratingu, teraz ${rating}"></canvas></div>
        <p class="lg-nota">${h.length ? h.length + " " + plural(h.length, "zawody", "zawody", "zawodów") + " za Tobą." : "Startujesz od zera. Rating zmieni się po pierwszych zawodach."}</p>
      </div>
      <div class="st-panel">
        <div class="st-panel-h"><span>Nadchodzące zawody</span><small>liga ${l.nazwa}</small></div>
        <div id="lgZawody">${zawodyHTML(l.id)}</div>
      </div>
    </div>`;
}

function zawodyHTML(id){
  if(zawody === null) return `<div class="lg-pusto">Ładowanie…</div>`;
  if(zawody === false) return `<div class="lg-pusto">⚠ Nie udało się wczytać zawodów — odśwież stronę.</div>`;
  const teraz = Date.now();
  const lista = zawody
    .filter(z => z.koniec > teraz && (dane.zapisy[z.kto] || !Array.isArray(z.ligi) || !z.ligi.length || z.ligi.includes(id)))
    .sort((a, b) => a.t - b.t);
  if(!lista.length) return `<div class="lg-pusto"><span aria-hidden="true">🏁</span><b>Brak zaplanowanych zawodów</b>Gdy ogłosimy zawody dla ligi ${ligaOf(id).nazwa}, pojawią się tutaj.</div>`;
  return `<ul class="lg-zawody">${lista.map(z => {
    const d = new Date(z.t), url = adres(z), jest = !!dane.zapisy[z.kto], trwa = teraz >= z.t, dis = zajeteZawody ? "disabled" : "";
    const b = (co, napis, kl) => `<button type="button" class="${kl}" data-zaw="${co}" data-id="${esc(z.kto)}" ${dis}>${napis}</button>`;
    const akcje = (ucz.preview ? (jest ? `<span class="lg-zapisany">Zapisany</span>` : "")
      : !jest ? b("zapisz", zajeteZawody === z.kto ? "Zapisywanie…" : "Zapisz się", "btn-primary")
      : trwa ? (url ? b("start", "Przejdź do zadań", "btn-primary") : "")
      : `<span class="lg-zapisany">Jesteś na liście</span>` + b("wypisz", "Wypisz się", "btn-ghost")) + (trwa ? b("banery", "Banery", "btn-ghost") : "");
    const opis = [d.toLocaleString("pl-PL", { weekday: "long", hour: "2-digit", minute: "2-digit" }), z.minuty ? z.minuty + " min" : "", z.opis].filter(Boolean).join(" · ");
    return `<li><span class="lg-data"><b>${d.getDate()}</b>${esc(d.toLocaleString("pl-PL", { month: "short" }))}</span>
      <div><b>${url ? `<a href="${esc(url)}">${esc(z.nazwa)}</a>` : esc(z.nazwa)}</b><small>${trwa ? "Trwa · " : ""}${esc(opis)}</small>${akcje ? `<div class="lg-akcje">${akcje}</div>` : ""}</div></li>`;
  }).join("")}</ul>${bladZawodow ? `<div class="lg-msg" role="alert">${esc(bladZawodow)}</div>` : ""}
  <p class="lg-nota">Gdy się zapiszesz, inni uczestnicy zobaczą Twój baner na starcie rundy. <button type="button" class="lg-link" data-lg="baner">Edytuj baner</button></p>`;
}

/* ─ wykres ratingu: pasy lig w tle jak na Codeforces, start zawsze od zera ─ */

function zniszczWykres(){
  if(wykres) wykres.destroy();
  wykres = null;
}
const pasy = {
  id: "pasyLig",
  beforeDatasetsDraw(c){
    const { ctx, chartArea: a, scales: { y } } = c;
    ctx.save();
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = "700 12px Syne, sans-serif";
    LIGI.forEach((l, i) => {
      const g = y.getPixelForValue(i + 1 < LIGI.length ? LIGI[i + 1].od : y.max), d = y.getPixelForValue(l.od);
      ctx.globalAlpha = .3;
      ctx.fillStyle = l.kolor;
      ctx.fillRect(a.left, g, a.right - a.left, d - g - 2);      // 2 px przerwy między ligami
      ctx.globalAlpha = 1;
      ctx.fillText(l.nazwa, a.right - 10, (g + d) / 2);
    });
    ctx.restore();
  }
};
function rysujWykres(){
  const canvas = document.getElementById("lgWykres");
  if(!canvas || typeof Chart === "undefined") return;
  const punkty = [{ x: 0, y: 0, nazwa: "Start" }, ...dane.liga.historia.map((h, i) => ({ x: i + 1, y: h.po, nazwa: h.nazwa || "Zawody " + (i + 1), t: h.t, miejsce: h.miejsce }))];
  const mono = { family: "JetBrains Mono", size: 11 };
  wykres = new Chart(canvas, {
    type: "line",
    data: { datasets: [{ data: punkty, borderColor: "#e9e5db", borderWidth: 2.5, pointRadius: 6, pointHoverRadius: 8,
      pointBackgroundColor: "#e9e5db", pointBorderColor: "#1d1e20", pointBorderWidth: 2, tension: 0, clip: false }] },
    plugins: [pasy],
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      layout: { padding: { top: 8, right: 4, bottom: 4 } },
      interaction: { mode: "nearest", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          displayColors: false, backgroundColor: "#141517", padding: 12, cornerRadius: 10,
          titleColor: "#e9e5db", bodyColor: "#d4d2ce", titleFont: { family: "DM Sans", size: 13, weight: "700" }, bodyFont: { family: "JetBrains Mono", size: 12 },
          callbacks: {
            title: it => it[0].raw.nazwa,
            label: it => "rating " + it.raw.y + (it.raw.miejsce ? " · miejsce " + it.raw.miejsce : ""),
            footer: it => it[0].raw.t ? new Date(it[0].raw.t).toLocaleDateString("pl-PL") : ""
          }
        }
      },
      scales: {
        x: { type: "linear", min: 0, max: Math.max(6, punkty.length), offset: false, display: false },
        y: { min: 0, max: Math.max(RATING_MAX, ...punkty.map(p => Math.ceil(p.y / 500) * 500)), border: { display: false }, grid: { display: false },
             ticks: { color: "#a6a298", font: mono, padding: 8 }, afterBuildTicks: s => { s.ticks = LIGI.map(l => ({ value: l.od })); } }
      }
    }
  });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => wykres && wykres.update());
}

/* ─ zdarzenia ─ */

box.addEventListener("submit", e => {
  if(e.target.id !== "lgForm") return;
  e.preventDefault();
  const login = e.target.login.value.trim(), haslo = e.target.haslo.value;
  if(!login || !haslo || zajete || !ucz || ucz.preview) return;
  zaloguj(login, haslo);                       // przerysowanie od razu usuwa pole z hasłem ze strony
});
document.getElementById("liga").addEventListener("click", e => {
  const b = e.target.closest("[data-lg],[data-liga],[data-zaw]");
  if(!b || !ucz || !dane) return;
  if(b.dataset.zaw){
    const z = zawody.find(x => x.kto === b.dataset.id), co = b.dataset.zaw;
    if(!z) return;
    if(co === "zapisz" || co === "wypisz") zmienZapis(z, co === "zapisz");
    else if(co === "banery") pokaz(z, false);
    else if(widziane(z)) location.href = adres(z);
    else pokaz(z, true);
    return;
  }
  if(b.dataset.liga){
    if(dane.liga && dane.liga.liga === b.dataset.liga){ wybor = false; rysuj(); }
    else wybierzLige(b.dataset.liga);
  }
  else if(b.dataset.lg === "sync") synchronizuj(false);
  else if(b.dataset.lg === "zmien"){ wybor = true; blad = ""; rysuj(); }
  else if(b.dataset.lg === "anuluj"){ ponownie = false; blad = ""; rysuj(); }
  else if(b.dataset.lg === "baner") document.dispatchEvent(new Event("tol-edytuj-baner"));   // okno otwiera profil.js
});
