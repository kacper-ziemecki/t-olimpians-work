/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wspólne konto na Szkopule dla rund ligi i kody zgłoszeń dla admina (funkcja Netlify, wdraża się razem ze stroną)

   W trakcie rundy zadania ze Szkopuła wysyła konto T-Olimpians, a nie konto uczestnika: inaczej Szkopuł powiadomiłby go o punktach
   i pokazał mu je na swojej stronie, także w rundzie z ukrytymi punktami. Po rundzie najlepsze rozwiązania wysyła na konto
   uczestnika jego własna przeglądarka (liga/oddaj.js).

   USTAWIENIE (raz): Netlify → Project configuration → Environment variables:
     SZKOPUL_LOGIN, SZKOPUL_HASLO   login i hasło wspólnego konta; bez logowania dwuskładnikowego. Zmiana działa od następnego wdrożenia.
     KLUCZ_ADMINA                   klucz panelu admina (ten sam co w liga-konto.mjs); bez niego admin nie zobaczy kodów zgłoszeń.
   Hasło i sesja tego konta nigdy nie trafiają do przeglądarki. Sesja żyje w pamięci funkcji, a gdy zniknie albo wygaśnie, logujemy się od nowa.

     GET  /api/liga-szkopul/stan      → { ok: true } | { ok: false, powod: "brak" | "haslo" | "siec" }   (dla panelu admina)
     POST /api/liga-szkopul/wyslij    { k, hash, z, kod } → { id }                               id = numer zgłoszenia
     POST /api/liga-szkopul/wyniki    { k, hash, z, nr: [id…] } → { zgl: [{ nr, status, score }] }    tak jak na Szkopule; czego nie ma na liście, tego nie znamy
     POST /api/liga-szkopul/probne    { k, hash, z, nr: [id] } → { w, testy: [{ nazwa, w, czas, uwaga }] } | { czekamy: true }   same testy przykładowe;
                                                                    czas = „0.01 s / 1.00 s”, uwaga = komentarz sprawdzaczki (po angielsku) albo ""
     POST /api/liga-szkopul/zachowaj  { k, hash, z, nr, kod } → { ok: true }    kod zgłoszenia „t…” do zadania T-Olimpians (liga/kody.js); raz zapisanego nie zmienia
     POST /api/liga-szkopul/kod       { panel, nr: [id] } → { kod }              kod zgłoszenia ze wspólnego konta, tylko dla admina (panel = skrót jego klucza)
       k = id konkursu, z = klucz zadania na Szkopule (przy „zachowaj” id zadania T-Olimpians), hash = hasz uczestnika

   Kody zadań T-Olimpians leżą w training_items_admin_<id panelu>_kody_<id konkursu>/<nr> { kto, z, kod, t }: bazę może czytać każdy, ale tej nazwy nie da się zgadnąć.

   Wpuszczamy tylko uczestnika tego konkursu, tylko z zadaniem z tego konkursu, a z wysyłaniem tylko w trakcie. Konkurs czytamy z tej samej
   bazy co strona (opis pól w liga/konkursy.js). Ze Szkopułem rozmawiamy przez szkopul-proxy/worker.js, tak jak konta uczniów.
   ══════════════════════════════════════════════════════════════════ */

const PROXY = "https://szkopul-proxy.kacperziemecki.workers.dev";      // to samo co w progress-app/szkopul.js
const BAZA = "https://firestore.googleapis.com/v1/projects/progress-app-2d372/databases/(default)/documents/training_items_";
const ZADANIE = "_L_ofixOfziXC4izFJBsVtQs";                             // dowolne publiczne: na nim sprawdzamy, czy sesja działa (jak w progress-app/szkopul.js)
const LIMIT_MS = 9000, MAX_KOD = 200000, MAX_NR = 40;
const NIE_DZIALA = "Konto T-Olimpians na Szkopule nie działa. Napisz do prowadzącego.";

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" } });
const blad = (status, tekst, reszta = {}) => Object.assign(new Error(tekst), { status, ...reszta });
const tekst = h => h.replace(/<(script|style|button|small)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/* ─ wspólne konto ─ */

let sesja = null, zleHaslo = 0;                // zleHaslo = kiedy Szkopuł odrzucił hasło; przez 20 s nie próbujemy znowu

async function proxy(sciezka, opcje){
  let r, d;
  try{ r = await fetch(PROXY + sciezka, { ...opcje, signal: AbortSignal.timeout(LIMIT_MS) }); d = await r.json(); }
  catch(e){ throw blad(502, "Szkopuł nie odpowiada. Spróbuj za chwilę.", { powod: "siec" }); }
  if(!r.ok) throw blad(r.status, d.error || "Szkopuł nie odpowiada.", { wygasla: !!d.expired });
  return d;
}
async function zaloguj(){
  const login = process.env.SZKOPUL_LOGIN, password = process.env.SZKOPUL_HASLO;
  if(!login || !password) throw blad(503, NIE_DZIALA, { powod: "brak" });
  if(Date.now() - zleHaslo < 20000) throw blad(503, NIE_DZIALA, { powod: "haslo" });
  try{
    const d = await proxy("/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ login, password }) });
    const s = { session: d.session, csrf: d.csrf || "" };
    await proxy("/submissions/" + ZADANIE, { headers: { "X-Szkopul-Session": s.session, "X-Szkopul-Csrf": s.csrf } });      // po złym haśle też jest sesja, tylko niczyja
    zleHaslo = 0;
    return sesja = s;
  }catch(e){
    if(e.status !== 401) throw blad(502, "Szkopuł nie odpowiada. Spróbuj za chwilę.", { powod: "siec" });
    console.error("Wspólne konto: Szkopuł nie przyjął loginu albo hasła.");
    zleHaslo = Date.now();
    throw blad(503, NIE_DZIALA, { powod: "haslo" });
  }
}
/** Robi coś sesją wspólnego konta; gdy wygasła, loguje się od nowa i próbuje jeszcze raz. */
async function zSesja(f){
  const s = sesja || await zaloguj();
  try{ return await f(s); }
  catch(e){
    if(!e.wygasla) throw e;
    if(sesja === s) sesja = null;
    return f(sesja || await zaloguj());
  }
}
const szkopul = (sciezka, opcje = {}) => zSesja(s => proxy(sciezka, { ...opcje, headers: { "X-Szkopul-Session": s.session, "X-Szkopul-Csrf": s.csrf } }));
/** Strona jednego zgłoszenia albo (co = "download/") plik z jego kodem. lang=en: po angielsku nagłówki raportów są takie same bez względu na ustawienia konta. */
const strona = (nr, co = "") => zSesja(async s => {
  let r, t;
  try{ r = await fetch("https://szkopul.edu.pl/s/" + nr + "/" + co, { signal: AbortSignal.timeout(LIMIT_MS), headers: { Cookie: "sessionid=" + s.session + "; lang=en" } }); t = await r.text(); }
  catch(e){ throw blad(502, "Szkopuł nie odpowiada. Spróbuj za chwilę."); }
  const html = !co || /text\/html/.test(r.headers.get("Content-Type") || "");
  if(html && t.includes('id="navbar-login"')) throw blad(502, "Szkopuł nie pokazał tego zgłoszenia.", { wygasla: true });
  if(!r.ok || co && html) throw blad(502, "Szkopuł nie pokazał tego zgłoszenia.");
  return t;
});

/** Strona zgłoszenia → { w, testy } z raportu wstępnego (same testy przykładowe) albo null, gdy go jeszcze nie ma. O raporcie końcowym nie wspominamy. */
export function raportWstepny(html){
  const r = html.split(/<article[^>]*class="[^"]*submission-report/).slice(1).map(x => x.split("</article>")[0])
    .find(x => /initial|wstępn/i.test(tekst((/<h4[^>]*>([\s\S]*?)<\/h4>/.exec(x) || [])[1] || "")));
  if(!r) return null;
  if(!/table-report/.test(r)) return { w: "CE", testy: [] };                          // zamiast tabeli jest komunikat kompilatora
  const testy = r.split(/(?=<tr[^>]*class="[^"]*test-row)/).slice(1).map(kawalek => {       // wiersz testu, a za nim czasem drugi, z komentarzem sprawdzaczki
    const wiersz = kawalek.split("</tr>")[0], pola = [...wiersz.matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/g)], stan = pola.map(p => /submission--([A-Z]+)/.exec(p[1])).filter(Boolean).pop();
    const czas = pola.map(p => /^(-\.--|\d+\.\d+)\s*s\s*\/\s*(\d+\.\d+)\s*s/.exec(tekst(p[2]))).find(Boolean), uwaga = /class="test-feedback [^>]*>([\s\S]*?)<\/div>/.exec(kawalek);
    return { nazwa: tekst((pola[1] || [])[2] || "").split(" ")[0].slice(0, 20), w: stan ? stan[1] : "", czas: czas ? czas[1] + " s / " + czas[2] + " s" : "", uwaga: uwaga ? tekst(uwaga[1]).slice(0, 300) : "" };
  }).filter(t => t.w);
  const zly = testy.find(t => t.w !== "OK");
  return { w: zly ? zly.w : testy.length ? "OK" : "", testy };
}
/** Strona zgłoszenia → { status, score } z tabelki na górze albo null. */
export function zNaglowka(html){
  const t = /id="submission-status-table"[\s\S]*?<\/table>/.exec(html), w = t && /class="submission submission--([A-Za-z_?]+)[^>]*>[\s\S]*<td[^>]*>([\s\S]*?)<\/td>/.exec(t[0]);
  if(!w) return null;
  const p = /^\d+/.exec(tekst(w[2]));
  return { status: w[1], score: p ? +p[0] : null };
}

/* ─ kto i do czego ─ */

async function baza(sciezka, ...pola){
  let r;
  try{ r = await fetch(BAZA + sciezka + (pola.length ? "?" + pola.map(p => "mask.fieldPaths=" + p).join("&") : ""), { signal: AbortSignal.timeout(LIMIT_MS) }); }
  catch(e){ throw blad(502, "Baza nie odpowiada. Spróbuj za chwilę."); }
  if(r.status === 404) return null;
  if(!r.ok) throw blad(502, "Baza nie odpowiada. Spróbuj za chwilę.");
  return (await r.json()).fields || {};
}
const liczba = v => Number(v && (v.integerValue ?? v.doubleValue)) || 0;
const lista = v => ((v && v.arrayValue && v.arrayValue.values) || []).map(x => (x.mapValue && x.mapValue.fields) || {});
const napis = v => (v && v.stringValue) || "";
/** To samo co idKarty() w progress-app/baner.js. */
async function idKarty(hash){
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("t-olimpians/karta/" + hash));
  return Array.from(new Uint8Array(d).slice(0, 12), b => b.toString(16).padStart(2, "0")).join("");
}
/** Tak jak przy logowaniu do panelu (progress-app/admin.html); "" = klucz nie jest ustawiony. */
async function idPanelu(){
  const k = (process.env.KLUCZ_ADMINA || "").trim();
  if(!k || /^[0-9a-f]{64}$/i.test(k)) return k.toLowerCase();
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("t-olimpians/panel/" + k));
  return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, "0")).join("");
}
async function sprawdzAdmina({ panel }){
  const id = await idPanelu();
  if(!id) throw blad(503, "W Netlify nie ma zmiennej KLUCZ_ADMINA, więc serwer nie wie, kto jest adminem.");
  if(panel !== id) throw blad(403, "Klucz tego panelu jest inny niż KLUCZ_ADMINA w Netlify.");
}
/** Zwraca id karty uczestnika albo rzuca błąd. zrodlo = skąd jest zadanie: "szkopul" | "tol". */
async function sprawdzProsbe({ k, hash, z }, wysyla, zrodlo){
  if(!/^[a-z0-9-]{3,80}$/.test(k || "") || !/^[0-9a-f]{16}$/.test(hash || "") || !/^[0-9a-zA-Z_=-]{1,120}$/.test(z || "")) throw blad(400, "Zła prośba.");
  const [konkurs, zadania] = await Promise.all([baza("konkursy/" + k), baza("konkurs_" + k + "_zadania/lista", "lista", "dodatkowe")]);
  if(!konkurs) throw blad(404, "Nie ma takiego konkursu.");
  // czy dodatkowe są już odsłonięte, pilnuje strona: komplet punktów zna najpierw przeglądarka uczestnika
  if(![...lista(zadania && zadania.lista), ...lista(zadania && zadania.dodatkowe)].some(x => napis(x.z) === zrodlo && napis(x.id) === z)) throw blad(400, "Tego zadania nie ma w konkursie.");
  // parę sekund zapasu na drogę do serwera; dokładnej godziny pilnuje strona
  const t = Date.now(), prez = liczba(konkurs.prez), od = liczba(konkurs.start) + prez, koniec = od + liczba(konkurs.minuty) * 60000;
  if(!prez || t < od - 5000) throw blad(403, "Konkurs jeszcze się nie zaczął.");
  if(wysyla && t > koniec + 10000) throw blad(403, "Konkurs już się skończył.");
  const liga = napis(konkurs.liga), startuje = async idK => {
    if(/^[a-z]{2,20}$/.test(liga) && await baza("liga_" + liga + "/" + idK, "liga")) return true;
    const sklad = await baza("konkurs_" + k + "/_sklad", "karty");       // ktoś mógł zmienić ligę w trakcie rundy
    return lista(sklad && sklad.karty).some(x => napis(x.id) === idK);
  };
  const idK = await idKarty(hash);
  if(await startuje(idK)) return idK;
  const nowy = napis((await baza(hash + "/_profil", "idK") || {}).idK);       // konto, któremu admin nadał nowy hasz (nadajHasz w liga/konto.js)
  if(!/^[0-9a-f]{24}$/.test(nowy) || !await startuje(nowy)) throw blad(403, "Nie startujesz w tym konkursie.");
  return nowy;
}

/* ─ zapytania ─ */

function sprawdzKod(kod){
  if(typeof kod !== "string" || !kod.trim()) throw blad(400, "Najpierw wklej kod.");
  if(kod.length > MAX_KOD) throw blad(400, "Ten kod jest za długi.");
}
const CO = {
  async wyslij({ z, kod }){
    sprawdzKod(kod);
    // Szkopuł odrzuca ten sam plik wysłany dwa razy pod rząd z jednego konta, a tu wysyła je wiele osób: dopisek na końcu czyni każdy innym
    const dopisek = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, "0")).join(""), f = new FormData();
    f.append("file", new Blob([kod + "\n// " + dopisek + "\n"], { type: "text/x-c++src" }), "rozwiazanie.cpp");
    const { id } = await szkopul("/submit/" + z, { method: "POST", body: f });
    if(!Number.isInteger(id)) throw blad(502, "Szkopuł nie potwierdził zgłoszenia. Wyślij jeszcze raz.");
    return { id };
  },
  async wyniki({ z, nr }){
    const { submissions } = await szkopul("/submissions/" + z), m = new Map((Array.isArray(submissions) ? submissions : []).map(s => [s.id, s]));
    // lista ma najnowsze zgłoszenia wszystkich uczestników; o starsze pytamy osobno, po parę naraz
    const starsze = nr.filter(n => !m.has(n)).slice(0, 4);
    await Promise.all(starsze.map(async n => { const s = zNaglowka(await strona(n).catch(() => "")); if(s) m.set(n, s); }));
    return { zgl: nr.filter(n => m.has(n)).map(n => ({ nr: n, status: m.get(n).status, score: m.get(n).score })) };
  },
  async probne({ nr }){ return raportWstepny(await strona(nr[0])) || { czekamy: true }; },
  async zachowaj({ k, z, nr, kod, kto }){
    if(!/^t[0-9a-f]{16}$/.test(nr || "")) throw blad(400, "Zły numer zgłoszenia.");
    sprawdzKod(kod);
    const panel = await idPanelu();
    if(!panel) throw blad(503, "Zapisywanie kodów nie jest włączone.");
    let r, d;
    try{
      r = await fetch(BAZA + "admin_" + panel + "_kody_" + k + "/" + nr + "?currentDocument.exists=false", {
        method: "PATCH", signal: AbortSignal.timeout(LIMIT_MS), headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: { kto: { stringValue: kto }, z: { stringValue: z }, kod: { stringValue: kod }, t: { integerValue: String(Date.now()) } } })
      });
      d = await r.json().catch(() => ({}));
    }catch(e){ throw blad(502, "Baza nie odpowiada. Spróbuj za chwilę."); }
    if(!r.ok && !["ALREADY_EXISTS", "FAILED_PRECONDITION"].includes((d.error || {}).status)) throw blad(502, "Baza nie przyjęła kodu.");
    return { ok: true };
  },
  async kod({ nr }){ return { kod: (await strona(nr[0], "download/")).replace(/\r\n/g, "\n").replace(/\n\/\/ [0-9a-f]{12}\s*$/, "") }; }      // bez dopisku z wyslij()
};

export default async req => {
  const co = new URL(req.url).pathname.split("/").pop();
  try{
    if(co === "stan"){
      try{ if(!sesja) await zaloguj(); return json({ ok: true }); }
      catch(e){ return json({ ok: false, powod: e.powod || "siec" }); }
    }
    if(!Object.hasOwn(CO, co) || req.method !== "POST") return json({ error: "Nie ma takiego adresu." }, 404);
    const d = await req.json().catch(() => null) || {};
    if(co !== "wyslij" && co !== "zachowaj"){
      d.nr = (Array.isArray(d.nr) ? d.nr : []).filter(n => Number.isInteger(n) && n > 0).slice(0, MAX_NR);
      if(!d.nr.length) return json({ error: "Zły numer zgłoszenia." }, 400);
    }
    if(co === "kod") await sprawdzAdmina(d);
    else d.kto = await sprawdzProsbe(d, co === "wyslij", co === "zachowaj" ? "tol" : "szkopul");
    return json(await CO[co](d));
  }catch(e){
    if(!e.status) console.error(e);
    // 401 znaczyłoby dla strony, że wygasło konto ucznia
    return json({ error: e.status ? e.message : "Coś poszło nie tak. Spróbuj za chwilę." }, !e.status || e.status === 401 ? 502 : e.status);
  }
};

export const config = { path: "/api/liga-szkopul/:co", method: ["GET", "POST"] };
