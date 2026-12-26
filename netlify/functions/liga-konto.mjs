/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — hasze kont otwartych dla panelu admina (funkcja Netlify, wdraża się razem ze stroną)

   Konto otwarte (liga/konto.js) zakłada się samo, więc hasz zna tylko jego przeglądarka, a bazę może czytać każdy. Żeby dało się
   przypomnieć hasz przez telefon, przeglądarka podaje go tej funkcji, a ona wpisuje go do kolekcji panelu admina:

     training_items_admin_<id panelu>_liga/<id karty>   { hasz, t }      (pokazuje to sekcja „Konta z ligi” w progress-app/admin.html)

   Nazwy tej kolekcji nie da się zgadnąć, a strona jej nie zna, bo ID panelu to skrót klucza admina.

   USTAWIENIE (raz): Netlify → Project configuration → Environment variables:
     KLUCZ_ADMINA   klucz, którym otwiera się panel admina. Zmiana działa od następnego wdrożenia.

     POST /api/liga-konto/zapisz  { hash } → { ok: true }      tylko dla istniejącego konta otwartego; wpisu, który już jest, nie zmienia
     POST /api/liga-konto/stan    { panel } → { ok: true } | { ok: false, powod: "brak" | "inny" }   (dla panelu admina)
   ══════════════════════════════════════════════════════════════════ */

const BAZA = "https://firestore.googleapis.com/v1/projects/progress-app-2d372/databases/(default)/documents/training_items_";
const LIMIT_MS = 9000, ID_KARTY = /^[0-9a-f]{24}$/;

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" } });
async function skrot(tekst){
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tekst));
  return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, "0")).join("");
}
/** To samo co przy logowaniu do panelu (progress-app/admin.html); "" = klucz nie jest ustawiony. */
async function idPanelu(){
  const k = (process.env.KLUCZ_ADMINA || "").trim();
  return !k ? "" : /^[0-9a-f]{64}$/i.test(k) ? k.toLowerCase() : skrot("t-olimpians/panel/" + k);
}
const napis = v => (v && v.stringValue) || "";

async function zapisz({ hash }, panel){
  if(!/^[0-9a-f]{16}$/.test(hash || "")) return json({ error: "Zły hasz." }, 400);
  const r = await fetch(BAZA + hash + "/_profil?mask.fieldPaths=zrodlo&mask.fieldPaths=idK", { signal: AbortSignal.timeout(LIMIT_MS) });
  if(r.status === 404) return json({ error: "Nie ma takiego konta." }, 404);
  if(!r.ok) throw new Error("Baza, profil: " + r.status);
  const p = (await r.json()).fields || {};
  if(napis(p.zrodlo) !== "liga") return json({ error: "To nie jest konto otwarte." }, 403);       // hasze uczniów panel już zna
  const idK = ID_KARTY.test(napis(p.idK)) ? napis(p.idK) : (await skrot("t-olimpians/karta/" + hash)).slice(0, 24);      // jak wejdz() w liga/konto.js
  const z = await fetch(BAZA + "admin_" + panel + "_liga/" + idK + "?currentDocument.exists=false", {
    method: "PATCH", signal: AbortSignal.timeout(LIMIT_MS), headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { hasz: { stringValue: hash }, t: { integerValue: String(Date.now()) } } })
  });
  if(z.ok) return json({ ok: true });
  const kod = ((await z.json().catch(() => ({}))).error || {}).status;
  if(kod === "ALREADY_EXISTS" || kod === "FAILED_PRECONDITION") return json({ ok: true });
  throw new Error("Baza, zapis: " + z.status + " " + kod);
}

export default async req => {
  const co = new URL(req.url).pathname.split("/").pop();
  try{
    const d = await req.json().catch(() => null) || {}, panel = await idPanelu();
    if(co === "stan") return json(!panel ? { ok: false, powod: "brak" } : d.panel === panel ? { ok: true } : { ok: false, powod: "inny" });
    if(co !== "zapisz") return json({ error: "Nie ma takiego adresu." }, 404);
    return panel ? await zapisz(d, panel) : json({ error: "Zapisywanie haszy nie jest włączone." }, 503);
  }catch(e){
    console.error(e);
    return json({ error: "Coś poszło nie tak. Spróbuj za chwilę." }, 502);
  }
};

export const config = { path: "/api/liga-konto/:co", method: "POST" };
