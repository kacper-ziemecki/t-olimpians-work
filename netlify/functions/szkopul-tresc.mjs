/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — treść zadania ze Szkopuła (funkcja Netlify, wdraża się razem ze stroną)

     GET /api/szkopul-tresc/<id zadania>   → application/pdf albo { html }

   Szkopuł nie pozwala wyświetlać swoich stron na innych (brak CORS, X-Frame-Options), więc treść pobiera serwer.
   Niczego nie przechowujemy: Netlify trzyma odpowiedź dzień w pamięci podręcznej, żeby nie męczyć Szkopuła.
   HTML wraca jako JSON, a nie jako strona, żeby nic z niego nie mogło uruchomić się pod naszym adresem. Czyści go liga/tresc.js.
   ══════════════════════════════════════════════════════════════════ */

const ADRES = "https://szkopul.edu.pl/problemset/problem/";
const json = (d, status, cache) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", ...cache } });
const CACHE = { "Cache-Control": "public, max-age=3600", "Netlify-CDN-Cache-Control": "public, durable, s-maxage=86400, stale-while-revalidate=604800" };
const BEZ = { "Cache-Control": "no-store" };

export default async req => {
  const id = decodeURIComponent(new URL(req.url).pathname.split("/").pop());
  if(!/^[0-9a-zA-Z_=-]{4,80}$/.test(id)) return json({ error: "Zły identyfikator zadania." }, 400, BEZ);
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
    return json({ html }, 200, CACHE);
  }catch(e){ return json({ error: "Szkopuł nie odpowiada." }, 502, BEZ); }
};

export const config = { path: "/api/szkopul-tresc/:id", method: "GET" };
