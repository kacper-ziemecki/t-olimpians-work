/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — połączenie ucznia ze Szkopułem (przez szkopul-proxy/worker.js)

   Używają tego: liga.js, liga/szkopul-konto.js i zadania-oi-oij.html (lista zrobionych zadań), liga/strona.js (wysyłanie i wyniki w konkursie), konta.js (adres proxy).
   HASŁO nie jest nigdzie zapisywane. Wraca po nim sesja, która zostaje tylko w przeglądarce ucznia —
   tam, gdzie jego hasz („Zapamiętaj mnie” → localStorage, inaczej tylko ta karta).
   Dlatego nowe zadania dochodzą, gdy uczeń otworzy stronę albo wróci do jej karty, a nie same w tle.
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

export const AUTO_SYNC_MS = 3 * 60 * 1000;      // przy wejściu na stronę i powrocie do karty odświeżamy zadania najwyżej co 3 minuty

const ZADANIE = "_L_ofixOfziXC4izFJBsVtQs";      // dowolne publiczne, do sprawdzenia sesji
/** Loguje bez zapamiętywania: { session, csrf, login }. */
export async function wejdzSzkopul(login, haslo){
  const d = await proxy("/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ login, password: haslo })
  });
  const s = { session: d.session, csrf: d.csrf || "", login: d.username || login };
  // po złym haśle Szkopuł też zakłada sesję, tylko niczyją, a proxy jej nie rozpoznaje; inny błąd niż wygasła sesja nic o haśle nie mówi
  try{ await szkopul(s, "/submissions/" + ZADANIE); }
  catch(e){ if(e.expired) throw new Error("Zły login lub hasło."); }
  return s;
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
  return { ...z, zrobione, proby: [...new Set(z.proby)].filter(k => !jest.has(k)), daty: Object.fromEntries(Object.entries(z.daty).filter(([k]) => jest.has(k))) };
};
/** Dokument z bazy z kompletem pól albo null, gdy konto nie jest połączone. */
export function czystyDok(d){
  const tab = v => Array.isArray(v) ? v : [];
  return d && d.login ? { login: String(d.login), zrobione: tab(d.zrobione), proby: tab(d.proby), sync: Number(d.sync) || 0, ukryte: Number(d.ukryte) || 0,
    daty: d.daty && typeof d.daty === "object" ? d.daty : {} } : null;
}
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
  const zrobione = lista.filter(ok).map(p => p.key), daty = { ...(to && to.daty) }, teraz = Date.now();
  // zadanie, którego przy poprzednim sprawdzeniu nie było, padło niedawno: dokładny czas dopisze dopiszDaty()
  if(to && to.sync){ const bylo = new Set(to.zrobione); for(const k of zrobione) if(!bylo.has(k) && !(k in daty)) daty[k] = -teraz; }
  return bezPowtorek({
    login: s.login, sync: teraz, ukryte: to && to.ukryte || 0, daty,
    zrobione: [...zrobione, ...zost(to ? to.zrobione : [])],
    proby: [...lista.filter(p => !ok(p)).map(p => p.key), ...zost(to ? to.proby : [])]
  });
}
/** Dokument z dopisanymi wynikami zbadajUkryte(). */
export const zUkrytymi = (z, { wyniki, komplet }) => bezPowtorek({
  ...z, ukryte: komplet ? Date.now() : z.ukryte,
  daty: { ...z.daty, ...Object.fromEntries(wyniki.filter(w => w.score >= 100).map(w => [w.key, w.kiedy])) },
  zrobione: [...z.zrobione, ...wyniki.filter(w => w.score >= 100).map(w => w.key)],
  proby: [...z.proby, ...wyniki.filter(w => w.score < 100).map(w => w.key)]
});

/* ─ kiedy zadanie zostało zrobione ─
   Lista zadań ze Szkopuła nie ma dat, więc o każde zrobione zadanie pytamy raz osobno i bierzemy pierwsze zgłoszenie na 100 pkt.
   Pole daty w dokumencie: { klucz: ms }. ms ujemne = chwila, gdy zauważyliśmy zadanie, a dokładny czas jest jeszcze do sprawdzenia;
   0 = Szkopuł nie oddał daty (takie zadanie nie trafia do aktywności); brak klucza = jeszcze nie pytaliśmy.
   Do statystyk i mapy aktywności zamienia to elementSzkopul() w postep.js. */

/** Data ze Szkopuła („2026-12-12 14:46:11”, „12.12.2026 14:46”, „12 gru 2026 14:46”) to czas polski. Nieznany zapis → NaN. */
export function czasPolski(txt){
  const s = String(txt || ""), g = /(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(s);
  let d, r, m, dz;
  if((d = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) [, r, m, dz] = d;
  else if((d = /(\d{1,2})[.\-\/](\d{1,2})[.\-\/](\d{4})/.exec(s))) [, dz, m, r] = d;
  else if((d = /(\d{1,2})\s+([^\s\d,.]{3,})\.?,?\s+(\d{4})/.exec(s))){
    [, dz, , r] = d;
    m = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"].indexOf(d[2].slice(0, 3).toLowerCase()) + 1;
  }
  if(!g || !m) return NaN;
  const utc = Date.UTC(r, m - 1, dz, g[1], g[2], g[3] || 0);
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric"
  }).formatToParts(utc).map(x => [x.type, +x.value]));
  return utc - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - utc);
}
/** Punkty ocenionego zgłoszenia albo null, gdy Szkopuł jeszcze je ocenia.
    INI_OK i INI_ERR = gotowe są tylko testy wstępne; dopóki nie ma przy nich punktów, wynik końcowy dopiero powstaje (to nie jest 0 pkt!). */
export const punkty = r => !r || !r.status || r.status === "?" || r.status === "SE" ? null
  : typeof r.score === "number" ? r.score : r.status === "OK" ? 100 : /^INI/.test(r.status) ? null : 0;
/** Czas pierwszego zgłoszenia na 100 pkt (ms) albo 0. */
export function kiedyZrobione(submissions){
  const t = (Array.isArray(submissions) ? submissions : []).filter(r => punkty(r) >= 100).map(r => czasPolski(r.date)).filter(Number.isFinite);
  return t.length ? Math.min(Date.now(), ...t) : 0;
}
/** Zadania, o których datę trzeba jeszcze zapytać; najpierw te zrobione ostatnio. */
export const bezDaty = z => z.zrobione.filter(k => !(z.daty[k] >= 0)).sort((a, b) => (b in z.daty) - (a in z.daty));
/** Dopisuje brakujące daty, zapisując co kilkadziesiąt zadań, więc przerwane pobieranie ruszy dalej następnym razem.
    wez() = aktualny dokument, zapisz(dokument), pytaj(ścieżka) = zapytanie do proxy, postep(ile, z ilu), zyje() = false przerywa. */
export async function dopiszDaty({ wez, zapisz, pytaj, postep = () => {}, zyje = () => true }){
  const lista = bezDaty(wez());
  let ile = 0, bledy = 0;
  for(let i = 0; i < lista.length && zyje() && bledy < 12; i += 60){
    const kolejka = lista.slice(i, i + 60), nowe = {};
    await Promise.all(Array.from({ length: 6 }, async () => {
      while(kolejka.length && zyje() && bledy < 12){
        const key = kolejka.shift();
        try{
          nowe[key] = kiedyZrobione((await pytaj("/submissions/" + encodeURIComponent(key))).submissions);
          bledy = 0;
          postep(++ile, lista.length);
        }catch(e){
          if(e && e.expired) throw e;
          bledy++;               // zostaje bez daty: zapytamy przy następnej synchronizacji
        }
      }
    }));
    const z = zyje() && wez();
    if(!z || !Object.keys(nowe).length) continue;
    for(const k in nowe) if(!nowe[k] && z.daty[k] < 0) nowe[k] = -z.daty[k];
    await zapisz({ ...z, daty: { ...z.daty, ...nowe } });
  }
}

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
  const p = (Array.isArray(submissions) ? submissions : []).map(punkty).filter(x => x !== null);
  return p.length ? Math.min(100, Math.max(...p)) : null;
}
/** pytaj(ścieżka) = zapytanie do proxy, pomin = klucze już zrobione, postep(ile, z ilu), zyje() = false przerywa.
    Zwraca { wyniki: [{ key, score, kiedy }], komplet }; kiedy = jak w kiedyZrobione(), komplet = false, gdy o część zadań nie udało się zapytać. */
export async function zbadajUkryte({ pytaj, pomin = new Set(), postep = () => {}, zyje = () => true }){
  const lista = (await kluczeUkrytych()).filter(k => !pomin.has(k)), wyniki = [];
  let zrobione = 0, bledy = 0;
  let kolejka = [...lista], nieudane = [];
  const robotnik = async () => {
    while(kolejka.length && zyje() && bledy < 12){
      const key = kolejka.shift();
      try{
        const { submissions } = await pytaj("/submissions/" + encodeURIComponent(key)), score = najlepszy(submissions);
        if(score !== null) wyniki.push({ key, score, kiedy: kiedyZrobione(submissions) });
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

/* ─ całość po cichu ─ */

let ciche = false;
/** Synchronizacja bez komunikatów: strona ligi i konta otwarte na liście postępów (uczniowie mają swoją w liga.js, z licznikiem i przyciskiem).
    dok = dokument z bazy albo null, zapisz(dokument) → Promise, zyje() = false przerywa. */
export async function odswiezCicho(hash, dok, zapisz, zyje = () => true){
  const s = sesjaSzkopul(hash);
  if(!s || ciche) return;
  ciche = true;
  let z = czystyDok(dok);
  const zapis = async nowy => { await zapisz(nowy); z = nowy; }, pytaj = sciezka => szkopul(s, sciezka);
  try{
    if(!z || Date.now() - z.sync > AUTO_SYNC_MS){
      const nowy = await pobierzListe(s, z);
      if(!zyje()) return;
      await zapis(nowy);
    }
    await dopiszDaty({ wez: () => z, zapisz: zapis, pytaj, zyje });
    if(zyje() && Date.now() - z.ukryte > UKRYTE_CO_MS){
      const w = await zbadajUkryte({ pytaj, pomin: new Set(z.zrobione), zyje });
      if(zyje()) await zapis(zUkrytymi(z, w));
    }
  }catch(e){
    console.error("Szkopuł:", e);
    if(e.expired && zyje()) zapomnijSzkopul();
  }finally{ ciche = false; }
}

/* ─ nazwy zadań ─ */

let nazwy = null;
/** Map(klucz zadania → nazwa) z list OI, OIJ i sprawdzianów. Szkopuł oddaje przez proxy same klucze, więc innych zadań nie umiemy nazwać. */
export const nazwySzkopula = () => nazwy ||= Promise.all(["/zadania-oi.json", "/zadania-oij.json", "/zadania-oij/sprawdziany.json"].map(u =>
  fetch(u).then(r => { if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).catch(e => { console.error(u, e); return []; })
)).then(([oi, oij, spr]) => {
  const m = new Map();
  for(const z of [...oi, ...oij, ...(spr.sprawdziany || []).flatMap(x => x.zadania || [])]){
    const k = /\/problemset\/problem\/([\w=-]+)/.exec(z.url || z.szkopul || "");
    if(k && !m.has(k[1])) m.set(k[1], String(z.name || z.nazwa || "").replace(/^Zadanie /, ""));
  }
  return m;
});
