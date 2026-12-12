/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — filmik na banerze ucznia

   Używają tego: baner.js (rysowanie), profil.js (wgrywanie), liga.js (zapis), admin.html (usuwanie), liga/prezentacja.js.

   DANE
     training_items_filmy/<id karty>    { typ: "video/mp4" | "video/webm", dane: Bytes, v, t }
       Jeden filmik na ucznia, najwyżej MAX_B (dokument w bazie mieści 1 MiB). Leży osobno, żeby lista kart ligi była lekka:
       w profilu i na karcie jest tylko odsyłacz film = "<id karty>-<v>" (v = skrót pliku) i obrazek (baner) z pierwszej klatki.

   Filmik kadrujemy, skracamy i kompresujemy w przeglądarce ucznia (nagraj). Wychodzi z tego nowy plik bez dźwięku
   i bez danych z oryginału (miejsce, data, telefon). Oryginał nigdzie nie jest wysyłany.
   Pobrane filmiki zostają w pamięci przeglądarki (Cache API), więc na kolejnych konkursach nie pobierają się od nowa.
   ══════════════════════════════════════════════════════════════════ */

import { doc, getDoc, Bytes } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, PREFIX } from "/progress-app/uczniowie.js";

export const FILM_S = 6;                 // najdłuższy filmik w sekundach
const MAX_B = 900000;
const BITRATE = 1000000;
const TYPY = ["video/mp4", "video/webm"];
const PAMIEC = "tol-filmy", PAMIEC_MAX = 80;

const FILM = /^[0-9a-f]{24}-[0-9a-f]{8}$/;
export const film = v => typeof v === "string" && FILM.test(v) ? v : "";
export const filmRef = idK => doc(db, PREFIX + "filmy", idK);

/* ─ odczyt ─ */

const adresy = new Map();                // film → Promise<adres blob:>

async function wczytaj(id){
  const klucz = "/__filmy/" + id;
  const pamiec = await (window.caches ? caches.open(PAMIEC) : Promise.reject()).catch(() => null);      // prywatne okno może jej nie mieć
  const stary = pamiec && await pamiec.match(klucz).catch(() => null);
  if(stary) return URL.createObjectURL(await stary.blob());
  const [idK, v] = id.split("-"), d = (await getDoc(filmRef(idK))).data();
  if(!d || !TYPY.includes(d.typ) || !d.dane || typeof d.dane.toUint8Array !== "function") throw new Error("Nie ma filmiku " + id);
  const plik = new Blob([d.dane.toUint8Array()], { type: d.typ });
  if(pamiec && d.v === v){
    pamiec.put(klucz, new Response(plik)).then(() => pamiec.keys())
      .then(k => Promise.all(k.slice(0, Math.max(0, k.length - PAMIEC_MAX)).map(x => pamiec.delete(x)))).catch(() => {});
  }
  return URL.createObjectURL(plik);
}
function adres(id){
  if(!adresy.has(id)){
    const p = wczytaj(id);
    p.catch(() => adresy.delete(id));    // następna próba pobierze od nowa
    adresy.set(id, p);
  }
  return adresy.get(id);
}

/** Bez filmików (zostaje obrazek): ograniczony ruch w systemie albo oszczędzanie danych w telefonie. */
const bezFilmow = () => matchMedia("(prefers-reduced-motion:reduce)").matches || !!(navigator.connection && navigator.connection.saveData);

/** Pobiera filmiki z kart z wyprzedzeniem, żeby ruszyły od razu po pokazaniu banera. */
export function przygotujFilmy(karty){
  if(!bezFilmow()) for(const k of karty) if(k.film) adres(k.film).catch(() => {});
}

/** <tol-film film="<id>"> — leży na obrazku banera i pojawia się, gdy filmik naprawdę gra. */
class TolFilm extends HTMLElement {
  async connectedCallback(){
    if(bezFilmow()) return;
    if(!this.v){
      let url;
      try{ url = await adres(film(this.getAttribute("film"))); }
      catch(e){ console.warn("Filmik:", e); return; }
      if(this.v) return;
      const v = this.v = document.createElement("video");
      v.muted = v.loop = v.playsInline = true;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.disablePictureInPicture = true;
      v.addEventListener("playing", () => v.classList.add("gra"), { once: true });
      v.src = url;
      this.append(v);
    }
    if(this.isConnected) this.v.play().catch(() => {});      // np. tryb oszczędzania baterii — zostaje obrazek
  }
  disconnectedCallback(){ if(this.v && !this.isConnected) this.v.pause(); }
}
customElements.define("tol-film", TolFilm);
export const filmHTML = id => film(id) ? `<tol-film class="bn-foto" film="${id}" aria-hidden="true"></tol-film>` : "";

/* ─ wgrywanie ─ */

const czekaj = (el, co, ms = 15000) => new Promise((ok, zle) => {
  const t = setTimeout(() => koniec(zle), ms), tak = () => koniec(ok), nie = () => koniec(zle);
  function koniec(f){ clearTimeout(t); el.removeEventListener(co, tak); el.removeEventListener("error", nie); f === ok ? ok() : zle(new Error("Filmik: " + co)); }
  el.addEventListener(co, tak); el.addEventListener("error", nie);
});
const typNagrania = () => window.MediaRecorder && HTMLCanvasElement.prototype.captureStream
  ? ["video/mp4;codecs=avc1.42E01F", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp8", "video/webm"].find(t => MediaRecorder.isTypeSupported(t)) || "" : "";
export const umieNagrac = () => !!typNagrania();
/** Pierwsze nagranie w przeglądarce rusza z opóźnieniem nawet sekundy, więc koder uruchamiamy już przy wgraniu pliku. */
export function rozgrzej(){
  try{
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = 480; c.height = 640;
    const r = new MediaRecorder(c.captureStream(30), { mimeType: typNagrania() }), z = setInterval(() => x.fillRect(0, 0, Math.random() * 480, 640), 33);
    r.onstart = () => setTimeout(() => { clearInterval(z); r.stop(); r.stream.getTracks().forEach(t => t.stop()); }, 300);
    r.start();
  }catch(e){ console.warn("Filmik:", e); }
}

/** Otwiera plik z filmikiem. Zwraca <video> z pierwszą klatką; miejsce = element, w którym ma leżeć (Safari nie rysuje odłączonych). */
export async function otworzFilm(plik, miejsce){
  const v = document.createElement("video");
  v.className = "tol-film-zrodlo";
  v.muted = v.playsInline = true;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
  v.preload = "auto";
  miejsce.append(v);
  try{
    v.src = URL.createObjectURL(plik);
    await czekaj(v, "loadeddata");
    if(!Number.isFinite(v.duration)){    // nagrania z przeglądarki nie mają zapisanej długości; skok na koniec ją wylicza
      v.currentTime = 1e7;
      await czekaj(v, "seeked");
      v.currentTime = 0;
      await czekaj(v, "seeked");
    }
    if(!v.videoWidth || !Number.isFinite(v.duration)) throw new Error("Filmik bez obrazu");
    return v;
  }catch(e){ zamknijFilm(v); throw e; }
}
export function zamknijFilm(v){
  v.pause();
  URL.revokeObjectURL(v.src);
  v.removeAttribute("src"); v.load(); v.remove();
}
/** Wywołuje f() przy każdej nowej klatce filmu. Zwraca funkcję, która to kończy. */
export function naKlatke(v, f){
  let zyje = true;
  const nast = v.requestVideoFrameCallback ? () => v.requestVideoFrameCallback(krok) : () => requestAnimationFrame(krok);
  function krok(){ if(zyje){ f(); if(zyje) nast(); } }
  nast();
  return () => { zyje = false; };
}

/** Nagrywa fragment [od, doo] filmu w na płótno o wymiarach w × h; rysuj(canvas) rysuje bieżącą klatkę w kadrze.
    Trwa tyle, co fragment (dłużej, gdy trzeba powtórzyć z mniejszą jakością). Zwraca { plik: Blob, klatka: canvas z pierwszą klatką }. */
export async function nagraj({ v, od, doo, w, h, rysuj, postep, przerwane }){
  // gdy plik wyjdzie za duży (bardzo ruchliwy, drobny obraz), kolejne próby mają mniej szczegółów
  for(const [jakosc, ostrosc, fps] of [[1, 1, 30], [.6, .5, 30], [.3, .2, 15]]){
    const maly = document.createElement("canvas");
    maly.width = Math.round(w * ostrosc); maly.height = Math.round(h * ostrosc);
    const n = await jednoNagranie({ v, od, doo, w, h, postep, przerwane, fps, bps: BITRATE * jakosc, rysuj: ostrosc === 1 ? rysuj : c => {
      rysuj(maly);
      const x = c.getContext("2d");
      x.imageSmoothingQuality = "high";
      x.drawImage(maly, 0, 0, w, h);
    } });
    if(!n.plik.size) throw new Error("Nagranie jest puste");
    if(n.plik.size <= MAX_B) return n;
  }
  throw Object.assign(new Error("Filmik jest za duży"), { zaDuzy: true });
}
async function jednoNagranie({ v, od, doo, w, h, rysuj, postep, przerwane, bps, fps }){
  const c = document.createElement("canvas"), klatka = document.createElement("canvas"), typ = typNagrania(), czesci = [];
  let ile = 0, ruszylo = false, ostatnia = 0;
  c.width = klatka.width = w; c.height = klatka.height = h;
  c.getContext("2d");
  v.pause();
  v.currentTime = od;
  await czekaj(v, "seeked");
  rysuj(c);
  const strumien = c.captureStream(fps), r = new MediaRecorder(strumien, { mimeType: typ, videoBitsPerSecond: bps });
  let stop = () => {}, straznik = 0, widac = null;
  try{
    await new Promise((ok, zle) => {
      const pilnuj = () => { clearTimeout(straznik); straznik = setTimeout(() => zle(new Error("Nagrywanie stanęło")), 12000); };
      const koniec = () => { if(r.state !== "inactive") r.stop(); };
      r.ondataavailable = e => {
        if(e.data.size) czesci.push(e.data);
        ile += e.data.size;
        if(ile > MAX_B) koniec();        // i tak się nie zmieści — od razu następna próba
      };
      r.onstop = ok;
      r.onerror = e => zle(e.error || new Error("Błąd nagrywania"));
      // w schowanej karcie film stoi — wtedy nagranie też czeka
      widac = () => {
        if(document.hidden){ clearTimeout(straznik); v.pause(); if(r.state === "recording") r.pause(); }
        else{ pilnuj(); if(r.state === "paused") r.resume(); v.play().catch(e => { if(e.name !== "AbortError") zle(e); }); }
      };
      document.addEventListener("visibilitychange", widac);
      v.addEventListener("ended", koniec, { once: true });
      const klatkaTeraz = () => {
        if(przerwane()) return zle(new Error("Przerwane"));
        if(ruszylo && r.state === "inactive") return;
        if(ruszylo && v.currentTime >= doo - .02) return koniec();
        pilnuj();
        rysuj(c);
        if(!ruszylo){ ruszylo = true; klatka.getContext("2d").drawImage(c, 0, 0); r.start(500); }
        postep(Math.min(1, Math.max(0, (v.currentTime - od) / (doo - od))));
      };
      const naKlatkach = naKlatke(v, () => { ostatnia = performance.now(); klatkaTeraz(); });
      // zasłonięte okno dostaje klatki raz na sekundę, zegar chodzi tam normalnie
      const zegar = setInterval(() => { if(!v.paused && performance.now() - ostatnia > 120) klatkaTeraz(); }, 33);
      stop = () => { naKlatkach(); clearInterval(zegar); };
      widac();
    });
  }finally{
    stop(); clearTimeout(straznik);
    document.removeEventListener("visibilitychange", widac);
    v.pause();
    if(r.state !== "inactive") r.stop();
    strumien.getTracks().forEach(t => t.stop());
  }
  return { plik: new Blob(czesci, { type: typ.split(";")[0] }), klatka };
}

/** Dokument do bazy z nagranego pliku: { id, dane } — id trafia do profilu i karty. */
export async function dokumentFilmu(plik, idK){
  const b = new Uint8Array(await plik.arrayBuffer()), s = new Uint8Array(await crypto.subtle.digest("SHA-256", b));
  const v = Array.from(s.slice(0, 4), x => x.toString(16).padStart(2, "0")).join(""), id = idK + "-" + v;
  adresy.set(id, Promise.resolve(URL.createObjectURL(plik)));      // autor nie pobiera swojego filmiku z bazy
  return { id, dane: { typ: plik.type, dane: Bytes.fromUint8Array(b), v, t: Date.now() } };
}
