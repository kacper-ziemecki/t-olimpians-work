/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — zrobione zadania na koncie olimpijczyka

   Wpięcie na stronie, która zalicza zadania:  <script type="module" src="/konto/konto.js"></script>
   Strona zapisuje zadanie w localStorage tak jak bez konta i mówi o tym:
       window.dispatchEvent(new CustomEvent("tol:zrobione", { detail: { id, typ: "zad" | "oij", on: true } }))
   Reszta dzieje się sama: zapamiętujemy datę, a gdy na komputerze jest zalogowane konto, zadanie leci do bazy
   i widać je w progress-app (seria, mapa aktywności, kursy). Bez konta nic nie jest nigdzie wysyłane.

   DANE — Firestore, dokument training_items_<hasz>_liga/strona (stronaRef w uczniowie.js):
       { zad: { <id>: ms }, oij: { <id>: ms }, t }
       ms ujemne = zrobione, zanim zapisywaliśmy daty; |ms| to chwila dopisania do konta i pod tym dniem są w aktywności.
       true = to samo w zapisach z pierwszego dnia kont (grudzień 2026); przy wejściu na stronę zamieniamy je na ms ujemne.
   Jak z tego powstają odhaczenia w kursach i statystyki: dolaczStrone() w progress-app/postep.js.
   ══════════════════════════════════════════════════════════════════ */

import { KLUCZE, haszKomputera, konto, uzgodnij, zmiana, potwierdz } from "./pamiec.js";

const CZEKAJ_MS = 20000, ODSWIEZ_MS = 60000;
let trwa = null, jeszczeRaz = false, imieHasza = "";

const zCzasem = p => Promise.race([p, new Promise((_, zle) => setTimeout(() => zle(new Error("Baza nie odpowiada.")), CZEKAJ_MS))]);

/* dokument z bazy → { klucz: ms | 0 } */
function splaszcz(d){
  const z = {};
  for(const [pole, p] of [["zad", "cz|"], ["oij", "oij|"]])
    for(const [id, t] of Object.entries(d && d[pole] && typeof d[pole] === "object" ? d[pole] : {})) if(t) z[p + id] = typeof t === "number" && t > 0 ? t : 0;
  return z;
}

async function wymien(){
  uzgodnij();
  const hash = haszKomputera(), k = konto();
  if(!hash || !k) return;
  const [u, fs] = await Promise.all([
    import("/progress-app/uczniowie.js"), import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
  ]);
  let imie = "";
  if(imieHasza !== hash || !k.imie){       // raz na wejście na stronę: imię i czy konto nadal istnieje
    const p = await zCzasem(u.fetchProfile(hash));
    if(haszKomputera() !== hash) return;
    if(!p){ u.forgetStudentHash(); return; }
    imie = typeof p.name === "string" && p.name.trim() || "Olimpijczyk";
    imieHasza = hash;
  }
  const ref = u.stronaRef(hash), dok = (await zCzasem(fs.getDoc(ref))).data(), zdalne = splaszcz(dok);
  const teraz = konto();
  if(haszKomputera() !== hash || !teraz || teraz.tag !== k.tag) return;      // w międzyczasie ktoś się wylogował
  const czeka = teraz.czeka, zmiany = { zad: {}, oij: {} };
  let ile = 0;
  for(const pole of ["zad", "oij"]) for(const [id, t] of Object.entries(dok && dok[pole] || {})) if(t === true){ zmiany[pole][id] = -(dok.t || Date.now()); ile++; }
  for(const [klucz, t] of Object.entries(czeka)){
    const jest = klucz in zdalne;
    if(t === null ? !jest : jest && (zdalne[klucz] || !t)) continue;         // baza już to wie; data z bazy jest ważniejsza
    const [pole, id] = klucz.startsWith("cz|") ? ["zad", klucz.slice(3)] : ["oij", klucz.slice(4)];
    zmiany[pole][id] = t === null ? fs.deleteField() : t || -Date.now();
    if(t === null) delete zdalne[klucz]; else zdalne[klucz] = t;
    ile++;
  }
  if(ile){
    const dane = { t: Date.now() };
    for(const pole of ["zad", "oij"]) if(Object.keys(zmiany[pole]).length) dane[pole] = zmiany[pole];
    await zCzasem(fs.setDoc(ref, dane, { merge: true }));
  }
  potwierdz(k.tag, zdalne, czeka, imie);
}

/** Wysyła nowe zadania i pobiera te zrobione na innych urządzeniach. Zwraca true, gdy się udało. */
export function synchronizuj(){
  if(trwa){ jeszczeRaz = true; return trwa; }
  return trwa = (async () => {
    let ok = false;
    try{
      do{ jeszczeRaz = false; await wymien(); }while(jeszczeRaz);
      ok = true;
    }catch(e){ console.warn("Konto: zadania wyślemy później.", e); dispatchEvent(new CustomEvent("tol:konto")); }
    trwa = null;
    return ok;
  })();
}

addEventListener("tol:zrobione", e => {
  const d = e.detail || {};
  if(typeof d.id !== "string" || !d.id) return;
  zmiana((d.typ === "oij" ? "oij|" : "cz|") + d.id, d.on !== false);
  if(haszKomputera()) synchronizuj();
});
/* zalogowanie na tej stronie */
let ostatni = haszKomputera();
addEventListener("tol:konto", () => {
  const h = haszKomputera();
  if(h !== ostatni){ ostatni = h; if(h) synchronizuj(); }
});
/* zalogowanie albo wylogowanie w innej karcie */
addEventListener("storage", e => {
  if(e.key === KLUCZE.hasz || e.key === null) uzgodnij();
  if(e.key === KLUCZE.konto || e.key === null) dispatchEvent(new CustomEvent("tol:konto"));
});
addEventListener("online", () => { if(konto()) synchronizuj(); });
document.addEventListener("visibilitychange", () => {
  const k = !document.hidden && konto();
  if(k && (Object.keys(k.czeka).length || Date.now() - k.sync > ODSWIEZ_MS)) synchronizuj();
});

uzgodnij();
if(haszKomputera()) synchronizuj();
