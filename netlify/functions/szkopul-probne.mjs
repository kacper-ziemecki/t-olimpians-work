/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wynik testów przykładowych jednego zgłoszenia na Szkopule (funkcja Netlify, wdraża się razem ze stroną)

     GET /api/szkopul-probne/<nr zgłoszenia>   nagłówek X-Szkopul-Session: sesja ucznia
       → { w, testy: [{ nazwa, w }] }   w = OK, WA, TLE…, CE albo "" (zadanie nie ma testów przykładowych)
       → { czekamy: true }              Szkopuł jeszcze nie sprawdził testów przykładowych

   Dla konkursów, w których uczestnik nie widzi punktów (liga/konkursy.js, ukryjPunkty). Strona zgłoszenia ma dwa raporty:
   wstępny (same testy przykładowe) i końcowy. Oddajemy tylko wstępny, a o końcowym nie wspominamy.
   Szkopuł nie pozwala czytać swoich stron z innych (brak CORS), dlatego pobiera je serwer. Sesji ani wyników nigdzie nie zapisujemy.
   ══════════════════════════════════════════════════════════════════ */

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" } });
const tekst = h => h.replace(/<(script|style|button|small)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** Strona zgłoszenia → { w, testy } z raportu wstępnego albo null, gdy go jeszcze nie ma. */
export function raportWstepny(html){
  const r = html.split(/<article[^>]*class="[^"]*submission-report/).slice(1).map(x => x.split("</article>")[0])
    .find(x => /initial|wstępn/i.test(tekst((/<h4[^>]*>([\s\S]*?)<\/h4>/.exec(x) || [])[1] || "")));
  if(!r) return null;
  if(!/table-report/.test(r)) return { w: "CE", testy: [] };                          // zamiast tabeli jest komunikat kompilatora
  const testy = [...r.matchAll(/<tr[^>]*class="[^"]*test-row[\s\S]*?<\/tr>/g)].map(([wiersz]) => {
    const pola = [...wiersz.matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/g)], stan = pola.map(p => /submission--([A-Z]+)/.exec(p[1])).filter(Boolean).pop();
    return { nazwa: tekst((pola[1] || [])[2] || "").split(" ")[0].slice(0, 20), w: stan ? stan[1] : "" };
  }).filter(t => t.w);
  const zly = testy.find(t => t.w !== "OK");
  return { w: zly ? zly.w : testy.length ? "OK" : "", testy };
}

export default async req => {
  const id = new URL(req.url).pathname.split("/").pop(), sesja = req.headers.get("X-Szkopul-Session") || "";
  if(!/^\d{1,12}$/.test(id)) return json({ error: "Zły numer zgłoszenia." }, 400);
  if(!/^[\w.:=-]{8,4000}$/.test(sesja)) return json({ error: "Brak sesji." }, 401);
  try{
    // lang=en: po angielsku nagłówki raportów są takie same bez względu na ustawienia ucznia
    const r = await fetch("https://szkopul.edu.pl/s/" + id + "/", { signal: AbortSignal.timeout(8000), headers: { Cookie: "sessionid=" + sesja + "; lang=en" } }), html = await r.text();
    if(html.includes('id="navbar-login"')) return json({ error: "Sesja Szkopuła wygasła. Zaloguj się ponownie.", expired: true }, 401);
    if(!r.ok) return json({ error: "Szkopuł nie pokazał tego zgłoszenia." }, 502);
    return json(raportWstepny(html) || { czekamy: true });
  }catch(e){ return json({ error: "Szkopuł nie odpowiada." }, 502); }
};

export const config = { path: "/api/szkopul-probne/:id", method: "GET" };
