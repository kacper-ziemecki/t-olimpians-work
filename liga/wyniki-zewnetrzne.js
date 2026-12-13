/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wyniki z innych serwisów: zgłoszenia ucznia ze Szkopuła i z Codeforces

   zeSzkopula i zCodeforces zwracają { zgl: [{ nr, t, w, p }], czekamy }: ocenione zgłoszenia do jednego zadania
   (nr = stały numer, więc to samo zgłoszenie nie policzy się dwa razy) i to, czy coś jeszcze się ocenia.
   ══════════════════════════════════════════════════════════════════ */

import { szkopul, czasPolski } from "/progress-app/szkopul.js";

/** Wynik samych testów przykładowych zgłoszenia o numerze id: { w, test } (test = nazwa pierwszego złego testu) albo null, gdy Szkopuł jeszcze ich nie sprawdził.
    Pobiera go funkcja netlify/functions/szkopul-probne.mjs, bo lista zgłoszeń pokazuje tylko wynik końcowy. */
export async function probneSzkopula(sesja, id){
  const r = await fetch("/api/szkopul-probne/" + encodeURIComponent(id), { headers: { "X-Szkopul-Session": sesja.session } });
  if(!r.ok) throw new Error("Testy przykładowe: " + r.status);
  const d = await r.json();
  return d.czekamy ? null : { w: String(d.w || ""), test: ((d.testy || []).find(t => t.w !== "OK") || {}).nazwa || "" };
}

/** nr = zgłoszenie wysłane przed chwilą z naszej strony: liczy się nawet wtedy, gdy Szkopuł zapisał datę w nieznany sposób. */
export async function zeSzkopula(sesja, klucz, { nr = null, kiedyWyslane = NaN } = {}){
  const { submissions } = await szkopul(sesja, "/submissions/" + encodeURIComponent(klucz));
  const zgl = [];
  let czekamy = false;
  for(const r of Array.isArray(submissions) ? submissions : []){
    let t = czasPolski(r.date);
    if(!Number.isFinite(t) && nr && r.id === nr) t = kiedyWyslane;
    if(!Number.isFinite(t)) continue;
    if(!r.status || r.status === "?" || r.status === "SE"){ czekamy = czekamy || t > Date.now() - 3 * 3600000; continue; }
    const p = Math.min(100, typeof r.score === "number" ? r.score : r.status === "OK" ? 100 : 0);
    zgl.push({ nr: "s" + r.id, t, p, w: p === 100 ? "OK" : ["CE", "TLE", "MLE", "RE"].includes(r.status) ? r.status : "WA" });
  }
  return { zgl, czekamy };
}

const CF_W = { OK: "OK", TIME_LIMIT_EXCEEDED: "TLE", MEMORY_LIMIT_EXCEEDED: "MLE", RUNTIME_ERROR: "RE", COMPILATION_ERROR: "CE" };
/** id = "1520/A" */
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
