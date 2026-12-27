/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — kody zgłoszeń do zadań T-Olimpians trafiają do panelu admina

   Te zadania ocenia przeglądarka uczestnika (sedzia.js), więc ich kod zna tylko ona. Bazę może czytać każdy, dlatego kod zapisuje serwer
   (netlify/functions/liga-szkopul.mjs, „zachowaj”), w kolekcji, której nazwy strona nie zna. Kody zadań ze Szkopuła leżą na wspólnym koncie.
   Kod czeka w pamięci przeglądarki, tol_kody_<id konkursu>_<id karty> = { <nr zgłoszenia>: { z: id zadania, kod } }, aż serwer go przyjmie.
   ══════════════════════════════════════════════════════════════════ */

const PRZERWA_MS = 60000;
const klucz = (id, idK) => `tol_kody_${id}_${idK}`;
const czytaj = n => { try{ const o = JSON.parse(localStorage.getItem(n)); return o && typeof o === "object" ? o : {}; }catch(e){ return {}; } };
const zapisz = (n, v) => { try{ if(Object.keys(v).length) localStorage.setItem(n, JSON.stringify(v)); else localStorage.removeItem(n); }catch(e){ console.warn(e); } };

let trwa = false, potem = 0;
/** Wysyła na serwer kody, które jeszcze czekają. u = { hash, idK }. Po nieudanej próbie następna jest najwcześniej za minutę. */
export async function doslijKody(id, u){
  const n = klucz(id, u.idK);
  if(trwa || Date.now() < potem) return;
  trwa = true;
  try{
    for(const [nr, { z, kod }] of Object.entries(czytaj(n))){
      const r = await fetch("/api/liga-szkopul/zachowaj", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ k: id, hash: u.hash, z, nr, kod }) });
      if(r.status >= 500) throw new Error("HTTP " + r.status);
      if(!r.ok) console.warn("Kod zgłoszenia odrzucony:", r.status);              // druga próba dałaby to samo
      const { [nr]: _, ...reszta } = czytaj(n);
      zapisz(n, reszta);
    }
  }catch(e){ console.warn("Kod zgłoszenia:", e); potem = Date.now() + PRZERWA_MS; }
  finally{ trwa = false; }
}
export function zachowajKod(id, u, nr, z, kod){
  const n = klucz(id, u.idK);
  zapisz(n, { ...czytaj(n), [nr]: { z, kod } });
  doslijKody(id, u);
}
