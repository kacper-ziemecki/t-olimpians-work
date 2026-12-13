/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — połączenie ucznia ze Szkopułem (przez szkopul-proxy/worker.js)

   Używają tego: liga.js, liga/szkopul-konto.js i zadania-oi-oij.html (lista zrobionych zadań), liga/strona.js (wysyłanie i wyniki w konkursie), konta.js (adres proxy).
   HASŁO nie jest nigdzie zapisywane. Wraca po nim sesja, która zostaje tylko w przeglądarce ucznia —
   tam, gdzie jego hasz („Zapamiętaj mnie” → localStorage, inaczej tylko ta karta).
   ══════════════════════════════════════════════════════════════════ */

export const PROXY = "https://szkopul-proxy.kacperziemecki.workers.dev";   // to samo co SZK_DEFAULT_PROXY w zadania-oi-oij.html
const SESJA_KEY = "tol_liga_szkopul";

function sklepy(){ try{ return [localStorage, sessionStorage]; }catch(e){ return []; } }
/** { hash, session, csrf, login } tego ucznia albo null. */
export function sesjaSzkopul(hash){
  for(const s of sklepy()){
    try{
      const o = JSON.parse(s.getItem(SESJA_KEY));
      if(o && hash && o.hash === hash && o.session) return o;
    }catch(e){}
  }
  return null;
}
export function zapomnijSzkopul(){
  for(const s of sklepy()) try{ s.removeItem(SESJA_KEY); }catch(e){}
}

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
/** Zapytanie w imieniu zalogowanego ucznia. Błąd z polem expired = trzeba zalogować się od nowa. */
export const szkopul = (s, path, opts = {}) => proxy(path, { ...opts, headers: { "X-Szkopul-Session": s.session, "X-Szkopul-Csrf": s.csrf || "" } });

export const AUTO_SYNC_MS = 6 * 60 * 60 * 1000;      // przy wejściu na stronę odświeżamy zadania najwyżej co 6 godzin

/** Loguje bez zapamiętywania: { session, csrf, login }. */
export async function wejdzSzkopul(login, haslo){
  const d = await proxy("/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ login, password: haslo })
  });
  return { session: d.session, csrf: d.csrf || "", login: d.username || login };
}
/** Zapamiętuje sesję tam, gdzie jest hasz, więc najpierw saveStudentHash. */
export function zapamietajSesje(hash, sesja){
  const s = { ...sesja, hash };
  zapomnijSzkopul();
  try{ (localStorage.getItem("tol_uczen_hasz") ? localStorage : sessionStorage).setItem(SESJA_KEY, JSON.stringify(s)); }catch(e){}
  return s;
}
/** Loguje i zapamiętuje sesję. */
export const zalogujSzkopul = async (hash, login, haslo) => zapamietajSesje(hash, await wejdzSzkopul(login, haslo));

/* ─ dokument „szkopul” (opis pól w liga.js) ─ */

const bezPowtorek = z => {
  const zrobione = [...new Set(z.zrobione)], jest = new Set(zrobione);
  return { ...z, zrobione, proby: [...new Set(z.proby)].filter(k => !jest.has(k)) };
};
/** Nowy dokument z listy publicznej. stare = poprzedni dokument albo null. */
export async function pobierzListe(s, stare){
  const { problems } = await szkopul(s, "/scores");
  const lista = (Array.isArray(problems) ? problems : []).filter(p => p && typeof p.key === "string" && p.key);
  const ok = p => p.status === "OK" || p.score >= 100, to = stare && stare.login === s.login ? stare : null;
  // pusta odpowiedź przy koncie, które miało zadania, to błąd po drodze — nie kasujemy nią listy
  if(!lista.length && to && to.zrobione.length + to.proby.length > 0)
    throw new Error("Szkopuł oddał pustą listę zadań — zostaje poprzednia. Spróbuj później.");
  // zadań spoza listy publicznej tu nie ma — zostają te, o których już wiemy
  const ukr = new Set(to ? await kluczeUkrytych() : []), zost = t => t.filter(k => ukr.has(k));
  return bezPowtorek({
    login: s.login, sync: Date.now(), ukryte: to && to.ukryte || 0,
    zrobione: [...lista.filter(ok).map(p => p.key), ...zost(to ? to.zrobione : [])],
    proby: [...lista.filter(p => !ok(p)).map(p => p.key), ...zost(to ? to.proby : [])]
  });
}
/** Dokument z dopisanymi wynikami zbadajUkryte(). */
export const zUkrytymi = (z, { wyniki, komplet }) => bezPowtorek({
  ...z, ukryte: komplet ? Date.now() : z.ukryte,
  zrobione: [...z.zrobione, ...wyniki.filter(w => w.score >= 100).map(w => w.key)],
  proby: [...z.proby, ...wyniki.filter(w => w.score < 100).map(w => w.key)]
});

/* ─ zadania spoza listy publicznej ─
   /scores czyta listę „rozwiązane” ze Szkopuła, a tam nie ma zadań ukrytych w bazie (np. OIJ VII–XI i XVII, OI XXIX), choć da się je
   rozwiązywać z linku. O każde takie zadanie pytamy osobno. Ich klucze: szkopul-ukryte.json (szkopul-proxy/ukryte.js). */

export const UKRYTE_CO_MS = 7 * 24 * 60 * 60 * 1000;      // przy zwykłym wejściu na stronę najwyżej raz w tygodniu: to ponad 200 zapytań
let ukryteKlucze = null;
export async function kluczeUkrytych(){
  if(!ukryteKlucze){
    const r = await fetch("/progress-app/szkopul-ukryte.json");
    if(!r.ok) throw new Error("Nie udało się wczytać listy zadań — spróbuj ponownie.");
    ukryteKlucze = await r.json();
  }
  return ukryteKlucze;
}
/** Najlepszy wynik z listy zgłoszeń: 0–100 albo null, gdy nie ma żadnego ocenionego. */
export function najlepszy(submissions){
  const p = (Array.isArray(submissions) ? submissions : []).filter(r => r && r.status && r.status !== "?" && r.status !== "SE")
    .map(r => typeof r.score === "number" ? r.score : r.status === "OK" ? 100 : 0);
  return p.length ? Math.min(100, Math.max(...p)) : null;
}
/** pytaj(ścieżka) = zapytanie do proxy, pomin = klucze już zrobione, postep(ile, z ilu), zyje() = false przerywa.
    Zwraca { wyniki: [{ key, score }], komplet }; komplet = false, gdy o część zadań nie udało się zapytać. */
export async function zbadajUkryte({ pytaj, pomin = new Set(), postep = () => {}, zyje = () => true }){
  const lista = (await kluczeUkrytych()).filter(k => !pomin.has(k)), wyniki = [];
  let zrobione = 0, bledy = 0;
  let kolejka = [...lista], nieudane = [];
  const robotnik = async () => {
    while(kolejka.length && zyje() && bledy < 12){
      const key = kolejka.shift();
      try{
        const score = najlepszy((await pytaj("/submissions/" + encodeURIComponent(key))).submissions);
        if(score !== null) wyniki.push({ key, score });
        bledy = 0;
        postep(++zrobione, lista.length);
      }catch(e){
        if(e && e.expired) throw e;
        bledy++; nieudane.push(key);
      }
    }
  };
  if(lista.length) postep(0, lista.length);
  await Promise.all(Array.from({ length: 6 }, robotnik));
  if(nieudane.length && zyje() && bledy < 12){            // pojedyncze potknięcia sieci: druga próba
    kolejka = nieudane; nieudane = [];
    await Promise.all(Array.from({ length: 3 }, robotnik));
  }
  return { wyniki, komplet: !nieudane.length && !kolejka.length };
}
