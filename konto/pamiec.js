/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — zrobione zadania w pamięci przeglądarki (bez sieci)

   Strony czytają zrobione zadania z localStorage. To jest WIDOK:
     tolimpians:solved   [id]   zadania zaliczone w sprawdzarce   (klucz „cz|<id>”)
     tolimpians:oij      [id]   odhaczone zadania z OIJ           (klucz „oij|<id>”)
     tolimpians:czasy    { klucz: ms }   kiedy zrobione; 0 = nie wiadomo (zanim zaczęliśmy zapisywać daty)

   Bez konta widok to po prostu zadania zrobione na tym komputerze. Po zalogowaniu odkładamy je na bok (konto.dev),
   a widok pokazuje zadania konta. Wylogowanie przywraca widok sprzed logowania, więc nic z komputera nie ginie,
   a następna osoba przy tym samym komputerze nie dostaje cudzych zadań.
     tolimpians:konto    { tag, imie, sync, zdalne: {klucz: ms|0}, czeka: {klucz: ms|0|null}, dev: {solved, oij, czasy} }
                         czeka = jeszcze niewysłane do bazy (null = odznaczone)
     tolimpians:czekaja  { tag: czeka }   niewysłane zadania kont, które się wylogowały; idą po ponownym zalogowaniu
     tolimpians:dopisane { klucz: tag }   do którego konta dopisaliśmy już zadanie zrobione bez logowania
   tag = skrót hasza: rozpoznaje konto, ale nie da się nim zalogować.

   Zdarzenia na window: „tol:widok” (zmieniły się zrobione zadania), „tol:konto” (zalogowanie, wylogowanie, stan konta).
   Wysyłaniem do bazy zajmuje się konto.js. uczniowie.js woła uzgodnij() przy każdym zalogowaniu i wylogowaniu.
   ══════════════════════════════════════════════════════════════════ */

const K = {
  hasz: "tol_uczen_hasz", szkopul: "tol_liga_szkopul", zad: "tolimpians:solved", oij: "tolimpians:oij", czasy: "tolimpians:czasy",
  konto: "tolimpians:konto", czekaja: "tolimpians:czekaja", dopisane: "tolimpians:dopisane"
};
export const KLUCZE = K;

const czytaj = (k, d) => { try{ return JSON.parse(localStorage.getItem(k)) ?? d; }catch(e){ return d; } };
/* false = przeglądarka nie zapisała (pełna pamięć albo tryb prywatny) */
const zapisz = (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ console.warn("Pamięć przeglądarki:", e); return false; } };
const usun = k => { try{ localStorage.removeItem(k); }catch(e){} };
const obiekt = x => x && typeof x === "object" && !Array.isArray(x) ? x : {};
const lista = k => { const a = czytaj(k, []); return Array.isArray(a) ? a.filter(x => typeof x === "string" && x) : []; };
const powiedz = co => dispatchEvent(new CustomEvent(co));

/* cyrb53: krótki skrót, synchroniczny (crypto.subtle jest asynchroniczne) */
function znacznik(t){
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for(const c of "t-olimpians/konto/" + t){ const n = c.charCodeAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** Hasz zapamiętany na tym komputerze albo null (logowanie „tylko w tej karcie” się nie liczy). */
export function haszKomputera(){
  let h = null;
  try{ h = localStorage.getItem(K.hasz); }catch(e){}
  return /^[0-9a-f]{16}$/.test(h || "") ? h : null;
}
/** Wylogowanie (konto i sesja Szkopuła) bez sieci (strony, które i tak wczytują uczniowie.js, używają forgetStudentHash). */
export function wyloguj(){
  for(const s of ["localStorage", "sessionStorage"]) try{ window[s].removeItem(K.hasz); window[s].removeItem(K.szkopul); }catch(e){}
  uzgodnij();
}
/** Stan zalogowanego konta albo null. */
export function konto(){
  const k = czytaj(K.konto, null);
  return k && typeof k.tag === "string" && k.dev ? { ...k, zdalne: obiekt(k.zdalne), czeka: obiekt(k.czeka), dev: obiekt(k.dev) } : null;
}

/* ─ widok ─ */

const kluczeWidoku = () => [...lista(K.zad).map(id => "cz|" + id), ...lista(K.oij).map(id => "oij|" + id)];
/** Zrobione zadania konta: potwierdzone przez bazę i czekające na wysłanie. */
function zadaniaKonta(k){
  const z = { ...k.zdalne };
  for(const [klucz, t] of Object.entries(k.czeka)) if(t === null) delete z[klucz]; else if(!z[klucz]) z[klucz] = t;
  return z;
}
function ustawWidok(zad, oij, czasy){
  const przed = JSON.stringify([lista(K.zad), lista(K.oij)]), ok = zapisz(K.zad, zad) & zapisz(K.oij, oij) & zapisz(K.czasy, czasy);
  if(JSON.stringify([zad, oij]) !== przed) powiedz("tol:widok");
  return !!ok;
}
function pokazKonto(k){
  const z = zadaniaKonta(k), ids = p => Object.keys(z).filter(x => x.startsWith(p)).map(x => x.slice(p.length));
  return ustawWidok(ids("cz|"), ids("oij|"), z);
}

/** Zapamiętuje zadania, które doszły do widoku. `teraz` = klucze zrobione przed chwilą; pozostałe nowe nie mają daty. */
function skanuj(teraz = []){
  const czasy = obiekt(czytaj(K.czasy, {})), w = kluczeWidoku(), jest = new Set(w), k = konto(), moje = k && zadaniaKonta(k);
  let nowe = false, nowyCzas = false;
  for(const klucz of Object.keys(czasy)) if(!jest.has(klucz)){ delete czasy[klucz]; nowyCzas = true; }
  for(const klucz of w){
    if(!(klucz in czasy)){ czasy[klucz] = teraz.includes(klucz) ? Date.now() : 0; nowyCzas = true; }
    if(moje && !(klucz in moje)){ k.czeka[klucz] = czasy[klucz]; nowe = true; }
  }
  if(nowyCzas) zapisz(K.czasy, czasy);
  if(nowe) zapisz(K.konto, k);
}

/** Uczeń właśnie zrobił (on) albo odznaczył zadanie, a strona zapisała je już w widoku. */
export function zmiana(klucz, on = true){
  const k = konto();
  if(!on && k && klucz in zadaniaKonta(k)){ k.czeka[klucz] = null; zapisz(K.konto, k); }
  // ponownie zrobione, zanim odznaczenie dotarło do bazy
  if(on && k && k.czeka[klucz] === null){ delete k.czeka[klucz]; if(!(klucz in k.zdalne)) k.czeka[klucz] = Date.now(); zapisz(K.konto, k); }
  skanuj([klucz]);
}

/* ─ logowanie i wylogowanie ─ */

function zaloz(tag){
  skanuj();
  const czekaja = obiekt(czytaj(K.czekaja, {})), dopisane = obiekt(czytaj(K.dopisane, {}));
  const dev = { solved: lista(K.zad), oij: lista(K.oij), czasy: obiekt(czytaj(K.czasy, {})) };
  const k = { tag, imie: "", sync: 0, zdalne: {}, czeka: obiekt(czekaja[tag]), dev };
  for(const klucz of kluczeWidoku()){
    if(dopisane[klucz] === tag) k.zdalne[klucz] = dev.czasy[klucz] || 0;       // wysłane przy poprzednim logowaniu
    else if(!dopisane[klucz]){ dopisane[klucz] = tag; if(!(klucz in k.czeka)) k.czeka[klucz] = dev.czasy[klucz] || 0; }
  }
  // najpierw kopia zadań z komputera, dopiero potem zmiana widoku
  if(!zapisz(K.konto, k)) return false;
  delete czekaja[tag];
  zapisz(K.dopisane, dopisane);
  zapisz(K.czekaja, czekaja);
  return pokazKonto(k);
}
function zdejmij(k){
  if(Object.keys(k.czeka).length) zapisz(K.czekaja, { ...obiekt(czytaj(K.czekaja, {})), [k.tag]: k.czeka });
  const tab = x => Array.isArray(x) ? x : [];
  ustawWidok(tab(k.dev.solved), tab(k.dev.oij), obiekt(k.dev.czasy));
  usun(K.konto);
}
/** Dopasowuje widok do tego, kto jest teraz zalogowany. Można wołać, ile się chce. */
export function uzgodnij(){
  const h = haszKomputera(), tag = h && znacznik(h), k = konto();
  if((k ? k.tag : null) === tag) return skanuj();
  if(k) zdejmij(k);
  if(tag) zaloz(tag);
  powiedz("tol:konto");
}

/* ─ zadania z komputera, które dopisaliśmy już innemu kontu ─ */

const cudzeKlucze = k => {
  const dopisane = obiekt(czytaj(K.dopisane, {})), moje = zadaniaKonta(k);
  return [...(k.dev.solved || []).map(id => "cz|" + id), ...(k.dev.oij || []).map(id => "oij|" + id)].filter(x => dopisane[x] !== k.tag && !(x in moje));
};
export const ileCudzych = () => { const k = konto(); return k ? cudzeKlucze(k).length : 0; };
/** „To też moje zadania”: dopisuje je do zalogowanego konta. */
export function wezCudze(){
  const k = konto();
  if(!k) return;
  for(const x of cudzeKlucze(k)) k.czeka[x] = (k.dev.czasy || {})[x] || 0;
  zapisz(K.konto, k);
  pokazKonto(k);
}
/** Ile zadań zrobionych bez logowania dopisze się do konta, które się teraz zaloguje. */
export function ileDoDopisania(){
  if(konto()) return 0;
  const dopisane = obiekt(czytaj(K.dopisane, {}));
  return kluczeWidoku().filter(x => !dopisane[x]).length;
}
export const ileZrobionych = () => kluczeWidoku().length;

/* ─ wymiana z bazą (konto.js) ─ */

/** Baza odpowiedziała: zdalne = wszystko, co w niej jest, wyslane = co z „czeka” właśnie do niej trafiło. */
export function potwierdz(tag, zdalne, wyslane = {}, imie){
  const k = konto();
  if(!k || k.tag !== tag) return;
  k.zdalne = zdalne;
  for(const [klucz, t] of Object.entries(wyslane)) if(k.czeka[klucz] === t) delete k.czeka[klucz];
  k.sync = Date.now();
  if(imie) k.imie = imie;
  zapisz(K.konto, k);
  pokazKonto(k);
  powiedz("tol:konto");
}
