/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wyniki z innych serwisów: wspólne konto na Szkopule i Codeforces

   Zadania ze Szkopuła wysyła w trakcie rundy konto T-Olimpians, a nie uczestnik (netlify/functions/liga-szkopul.mjs, tam też dlaczego).
   Numery swoich zgłoszeń pamięta oddaj.js. Wynik zgłoszenia: { nr, t, w, p }, nr = stały numer, więc to samo nie policzy się dwa razy.
   ══════════════════════════════════════════════════════════════════ */

import { punkty } from "/progress-app/szkopul.js";

async function wspolne(co, dane){
  let r = null, d = null;
  try{ r = await fetch("/api/liga-szkopul/" + co, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dane) }); d = await r.json(); }catch(e){}
  if(!r) throw new Error("Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.");
  if(!r.ok || !d) throw new Error((d && d.error) || "Szkopuł chwilowo nie odpowiada. Spróbuj za chwilę.");
  return d;
}
/** Wysyła kod ze wspólnego konta: { id }. k = id konkursu, z = klucz zadania na Szkopule. */
export const wyslijWspolnie = (k, hash, z, kod) => wspolne("wyslij", { k, hash, z, kod });

/** lista = [{ nr: "s123", t }] zgłoszeń do jednego zadania → te, które Szkopuł już ocenił: [{ nr, t, w, p }]. */
export async function zeWspolnego(k, hash, z, lista){
  const { zgl } = await wspolne("wyniki", { k, hash, z, nr: lista.map(x => +x.nr.slice(1)) }), m = new Map((zgl || []).map(r => ["s" + r.nr, r]));
  return lista.map(({ nr, t }) => {
    const r = m.get(nr), pkt = punkty(r);
    if(pkt === null) return null;
    const p = Math.min(100, pkt);
    return { nr, t, p, w: p === 100 ? "OK" : ["CE", "TLE", "MLE", "RE"].includes(r.status) ? r.status : "WA" };
  }).filter(Boolean);
}
/** Wynik samych testów przykładowych zgłoszenia o numerze id: { w, test, testy: [{ nazwa, w, czas, uwaga }] } (test = nazwa pierwszego złego testu) albo null, gdy Szkopuł jeszcze ich nie sprawdził. */
export async function probneWspolnego(k, hash, z, id){
  const d = await wspolne("probne", { k, hash, z, nr: [id] });
  if(d.czekamy) return null;
  const testy = (Array.isArray(d.testy) ? d.testy : []).map(t => ({ nazwa: String(t.nazwa), w: String(t.w), czas: String(t.czas || ""), uwaga: String(t.uwaga || "") }));
  return { w: String(d.w || ""), test: (testy.find(t => t.w !== "OK") || {}).nazwa || "", testy };
}
/** Czy wspólne konto działa (dla panelu admina): { ok, powod }. */
export async function stanWspolnego(){
  try{ return await (await fetch("/api/liga-szkopul/stan", { cache: "no-store" })).json(); }
  catch(e){ return { ok: false, powod: "siec" }; }
}

const CF_W = { OK: "OK", TIME_LIMIT_EXCEEDED: "TLE", MEMORY_LIMIT_EXCEEDED: "MLE", RUNTIME_ERROR: "RE", COMPILATION_ERROR: "CE" };
/** id = "1520/A" → { zgl: ocenione zgłoszenia, czekamy: czy coś jeszcze się ocenia } */
export async function zCodeforces(login, id){
  let d = null;
  try{ d = await (await fetch("https://codeforces.com/api/user.status?handle=" + encodeURIComponent(login) + "&from=1&count=100")).json(); }catch(e){}
  if(!d || d.status !== "OK") throw new Error(d && /not found/i.test(d.comment || "") ? "Codeforces nie zna loginu " + login + "." : "Codeforces nie odpowiada. Spróbuj za chwilę.");
  const moje = d.result.filter(s => s.problem && s.problem.contestId + "/" + s.problem.index === id);
  const trwa = s => !s.verdict || s.verdict === "TESTING";
  return {
    czekamy: moje.some(trwa),
    zgl: moje.filter(s => !trwa(s)).map(s => { const w = CF_W[s.verdict] || "WA"; return { nr: "c" + s.id, t: s.creationTimeSeconds * 1000, w, p: w === "OK" ? 100 : 0 }; })
  };
}
