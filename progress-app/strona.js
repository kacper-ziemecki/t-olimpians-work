/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — karta „Zadania ze strony” na liście postępów (progress-app/index.html)

   Wszystkie zadania zaliczone w sprawdzarce i odhaczone zadania z OIJ, pogrupowane: lekcje C++, kompendium, sprawdziany OIJ.
   Dane: element „strona” z dolaczStrone (postep.js); zapisuje je konto/konto.js z każdego zalogowanego urządzenia.
   ══════════════════════════════════════════════════════════════════ */

import { cpTasks, cpKey, markTime, opisZadania, ileDopisanych } from "/progress-app/postep.js";
import { esc } from "/progress-app/baner.js";

const odmien = n => n === 1 ? "zadanie" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "zadania" : "zadań";
const kiedy = t => new Date(t).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });

/* → [{ id, nazwa, all, klucze }] w kolejności kursu */
function grupy(kp, cpp, oij){
  const zostalo = new Set(Object.keys(kp)), out = [];
  const wez = (id, nazwa, all, klucze) => {
    const moje = klucze.filter(k => zostalo.delete(k));
    if(moje.length) out.push({ id, nazwa, all, klucze: moje });
  };
  for(const l of (cpp && cpp.kursy) || []){
    const wszystkie = [...new Set((l.czesci || []).flatMap(c => cpTasks(c).map(z => cpKey.task(z.id))))];
    wez("l-" + l.id, `${l.nr} · ${l.tytul}`, wszystkie.length, wszystkie);
  }
  const spr = new Map();
  for(const [id, z] of oij || []) spr.set(z.spr, [...(spr.get(z.spr) || []), "oij|" + id]);
  for(const [nr, k] of [...spr].sort((a, b) => a[0] - b[0])) wez("s-" + nr, `Sprawdzian wiedzy ${nr}.0 · zadania z OIJ`, k.length, k);
  wez("oij", "Zadania z OIJ", 0, [...zostalo].filter(k => k.startsWith("oij|")));
  wez("reszta", "Kompendium i inne zadania", 0, [...zostalo]);
  return out;
}

/** el = null albo element „strona”; otwarte = Set rozwiniętych grup (pamięta je index.html) */
export function rysujStrone(box, el, { komp, cpp, otwarte }){
  if(!el){ box.innerHTML = `<div class="empty">Ładowanie…</div>`; return; }
  const n = Object.keys(el.kp).length;
  if(!n){
    box.innerHTML = `<p class="zs-lead">Nie ma tu jeszcze zadań. Zaloguj się na stronie <a href="/materialy.html#konto">Materiały</a>, a każde zaliczone zadanie pojawi się tutaj samo.</p>`;
    return;
  }
  if(cpp === null){ box.innerHTML = `<div class="empty">Ładowanie…</div>`; return; }
  const bez = ileDopisanych(el);
  box.innerHTML = `<p class="zs-lead"><b>${n}</b> ${odmien(n)} ze sprawdzarki i ze sprawdzianów OIJ. Są też odhaczone w Twoich kursach z listy.</p>
    ${bez ? `<p class="zs-nota">${bez} ${odmien(bez)} z czasu, gdy strona nie zapisywała jeszcze dat. W aktywności i na wykresach liczą się w dniu dopisania do konta.</p>` : ""}
    <div class="zs-grupy">${grupy(el.kp, cpp, el.oij).map(g => `<details data-g="${esc(g.id)}" ${otwarte.has(g.id) ? "open" : ""}>
      <summary><b>${esc(g.nazwa)}</b><span>${g.klucze.length}${g.all ? "/" + g.all : ""}</span>${g.all ? `<i class="komp-bar"><i class="komp-bar-fill" style="width:${Math.round(g.klucze.length / g.all * 100)}%"></i></i>` : ""}</summary>
      <ul>${g.klucze.sort((a, b) => (markTime(el.kp[b]) || 0) - (markTime(el.kp[a]) || 0)).map(k => {
        const o = opisZadania(k, komp, cpp, el.oij), t = markTime(el.kp[k]);
        return `<li><a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.title)}</a><span>${el.dopisane.has(k) ? "dopisane " : ""}${kiedy(t)}</span></li>`;
      }).join("")}</ul></details>`).join("")}</div>`;
  for(const d of box.querySelectorAll("details")) d.addEventListener("toggle", () => { if(d.open) otwarte.add(d.dataset.g); else otwarte.delete(d.dataset.g); });
}
