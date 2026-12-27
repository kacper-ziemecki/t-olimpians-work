/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — treść zadania ze Szkopuła (funkcja Netlify, wdraża się razem ze stroną)

     GET /api/szkopul-tresc/<id zadania>   → application/pdf albo { html }

   Szkopuł nie pozwala wyświetlać swoich stron na innych (brak CORS, X-Frame-Options), więc treść pobiera serwer.
   Niczego nie przechowujemy: Netlify trzyma odpowiedź dzień w pamięci podręcznej, żeby nie męczyć Szkopuła.
   W treści HTML każdy wzór (także limity typu n ≤ 100) to osobny obrazek. Wklejamy je od razu w treść (data:), żeby przeglądarka
   ucznia nie musiała prosić o nie Szkopuła: gdy to się nie udawało, w treści zostawały puste miejsca.
   HTML wraca jako JSON, a nie jako strona, żeby nic z niego nie mogło uruchomić się pod naszym adresem. Czyści go liga/tresc.js.
   ══════════════════════════════════════════════════════════════════ */

const ADRES = "https://szkopul.edu.pl/problemset/problem/";
const json = (d, status, cache) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", ...cache } });
const CACHE = { "Cache-Control": "public, max-age=3600", "Netlify-CDN-Cache-Control": "public, durable, s-maxage=86400, stale-while-revalidate=604800" };
const BEZ = { "Cache-Control": "no-store" };

/* Obrazki: ile pobieramy naraz, ile bajtów na całą treść (odpowiedź funkcji Netlify może mieć najwyżej 6 MB) i ile ms od początku zapytania */
const NARAZ = 8, MAX_BAJTOW = 3e6, CZAS_MS = 8800;
/** Obrazek jako data:, "" gdy go nie ma, null gdy Szkopuł nie odpowiedział do chwili `koniec`. */
async function obrazek(url, koniec){
  for(let proba = 0, ms; proba < 3 && (ms = koniec - Date.now()) > 0; proba++){
    try{
      const r = await fetch(url, { signal: AbortSignal.timeout(Math.min(ms, 3000)) }), typ = (r.headers.get("Content-Type") || "").split(";")[0];
      if(r.ok && /^image\/(png|gif|jpeg)$/.test(typ)) return `data:${typ};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
      if(r.status === 404) return "";
    }catch(e){ /* następna próba */ }
    await new Promise(r => setTimeout(r, 300));
  }
  return null;
}
/** Zamienia adresy obrazków na ich zawartość. Czego nie udało się wkleić, zostaje adresem; calosc = false, gdy następnym razem może się udać. */
async function zObrazkami(html, id, koniec){
  const RE = /(<img\b[^>]*?\ssrc\s*=\s*)(["'])(.*?)\2/gi, dane = new Map([...html.matchAll(RE)].map(m => [m[3], ""])), kolejka = [...dane.keys()], baza = ADRES + id + "/site/";
  let bajty = 0;
  await Promise.all(Array.from({ length: NARAZ }, async () => {
    while(kolejka.length){
      const src = kolejka.shift(), adres = src.replaceAll("&amp;", "&");
      if(!URL.canParse(adres, baza) || new URL(adres, baza).origin !== new URL(ADRES).origin) continue;
      const o = await obrazek(new URL(adres, baza), koniec);
      dane.set(src, o && (bajty += o.length) > MAX_BAJTOW ? "" : o);
    }
  }));
  return { html: html.replace(RE, (znacznik, przed, c, src) => dane.get(src) ? przed + c + dane.get(src) + c : znacznik), calosc: ![...dane.values()].includes(null) };
}

export default async req => {
  const id = decodeURIComponent(new URL(req.url).pathname.split("/").pop());
  if(!/^[0-9a-zA-Z_=-]{4,80}$/.test(id)) return json({ error: "Zły identyfikator zadania." }, 400, BEZ);
  const koniec = Date.now() + CZAS_MS;
  try{
    const limit = { signal: AbortSignal.timeout(8000), headers: { "Accept-Language": "pl" } };
    const pdf = await fetch(ADRES + id + "/statement/", limit);
    if(pdf.ok && (pdf.headers.get("Content-Type") || "").startsWith("application/pdf"))
      return new Response(await pdf.arrayBuffer(), { headers: { "Content-Type": "application/pdf", "X-Content-Type-Options": "nosniff", ...CACHE } });
    // starsze zadania mają treść w HTML: bez pliku, za to wklejoną w stronę zadania
    const strona = await fetch(ADRES + id + "/site/?key=statement", limit);
    if(strona.status === 404) return json({ error: "Nie ma takiego zadania." }, 404, BEZ);
    const t = strona.ok ? await strona.text() : "", a = t.indexOf('class="nav-content"'), b = t.indexOf('class="footer-content"', a);
    const html = a < 0 ? "" : t.slice(t.lastIndexOf("<", a), b < 0 ? undefined : t.lastIndexOf("<", b));
    if(!/<h[12]/i.test(html)) return json({ error: "Nie ma treści." }, 502, BEZ);
    const tresc = await zObrazkami(html, id, koniec);
    return json({ html: tresc.html }, 200, tresc.calosc ? CACHE : BEZ);      // niepełnej treści nie zapamiętujemy, następna osoba dostanie całą
  }catch(e){ return json({ error: "Szkopuł nie odpowiada." }, 502, BEZ); }
};

export const config = { path: "/api/szkopul-tresc/:id", method: "GET" };
