/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wyniki z innych serwisów: zgłoszenia ucznia ze Szkopuła i z Codeforces

   Obie funkcje zwracają { zgl: [{ nr, t, w, p }], czekamy }: ocenione zgłoszenia do jednego zadania
   (nr = stały numer, więc to samo zgłoszenie nie policzy się dwa razy) i to, czy coś jeszcze się ocenia.
   ══════════════════════════════════════════════════════════════════ */

import { szkopul } from "/progress-app/szkopul.js";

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
