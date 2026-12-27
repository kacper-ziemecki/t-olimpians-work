/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — runda łączona w panelu admina: wiersz na liście, plan startów i zaproszenie

   Runda łączona to kilka zwykłych konkursów (po jednym na ligę) z tym samym polem „grupa” i wspólnym końcem; opis danych jest w konkursy.js.
   Edytor, zapis i okna są w admin.js, tu jest tylko to, co liczy się i rysuje z gotowych danych.
   ══════════════════════════════════════════════════════════════════ */

import { ligaOf, esc } from "/progress-app/baner.js";
import { faza, koniec, wlasnaNazwa, adresKonkursu, wgLigi, plural, ileZadan, ileDodatkowych, ileTrwa, zaIle, godzina } from "/liga/konkursy.js";

/** Map(id rundy łączonej → jej konkursy od ligi najłatwiejszej). */
export function grupyZ(konkursy){
  const m = new Map();
  for(const k of konkursy) if(k.grupa) m.set(k.grupa, [...(m.get(k.grupa) || []), k]);
  return new Map([...m].map(([id, l]) => [id, wgLigi(l)]));
}
/** "przed" → "trwa" (wystartowała pierwsza liga) → "koniec" */
export const fazaGrupy = (l, t) => l.every(k => faza(k, t) === "przed") ? "przed" : l.some(k => faza(k, t) !== "koniec") ? "trwa" : "koniec";
export const startGrupy = l => Math.min(...l.map(k => k.start));
export const koniecGrupy = l => Math.max(...l.map(koniec));
export const ileLig = n => n + " " + plural(n, "liga", "ligi", "lig");
const dzienSlownie = t => new Date(t).toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
const tenSamDzien = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
/* „18:20”, a gdy wypada innego dnia niż koniec, to z datą */
const oKtorej = (t, wzor) => (tenSamDzien(t, wzor) ? "" : new Date(t).toLocaleDateString("pl-PL", { day: "numeric", month: "short" }) + ", ") + godzina(t);

export function wierszGrupy(id, l, t){
  const f = fazaGrupy(l, t), kon = koniecGrupy(l);
  const czesc = k => {
    const fk = faza(k, t), liga = ligaOf(k.liga);
    const stan = fk === "przed" ? (f === "trwa" ? "startuje " + zaIle(k.start - t) : "") : fk === "trwa" ? "rozwiązuje" : fk === "koniec" ? "" : "prezentacja";
    return `<li${fk === "przed" || fk === "koniec" ? "" : ` class="trwa"`}><img src="/img/rangi/klawisz-${liga.id}.svg" alt=""><div><b>${liga.nazwa}${wlasnaNazwa(k) ? ": " + esc(k.nazwa) : ""}</b><small>${esc(["od " + oKtorej(k.start, kon), ileTrwa(k.trwa), ileZadan(k.ile) + (k.dodatkowe ? " + " + ileDodatkowych(k.dodatkowe) : ""), stan].filter(Boolean).join(" · "))}</small></div>
      <div class="akcje">${fk === "przed" ? "" : `<a class="btn-ghost" href="#zgloszenia=${k.id}">Zgłoszenia</a>`}${fk === "koniec" ? `<a class="btn-ghost" href="${adresKonkursu(k.id)}" target="_blank">Wyniki</a><a class="${k.rating ? "btn-ghost" : "btn-primary"}" href="#rating=${k.id}">${k.rating ? "Rating" : "Nalicz rating"}</a>`
        : fk === "przed" ? "" : `${k.ukryjRanking ? `<a class="btn-ghost" href="${adresKonkursu(k.id)}&amp;admin" target="_blank">Ranking na żywo</a>` : ""}<button type="button" class="btn-ghost" data-powiadom="${k.id}">Powiadom tę ligę</button>`}</div></li>`;
  };
  return `<li class="lg-runda${f === "trwa" ? " trwa" : ""}"><div class="lg-glowa"><div><b>${esc(l[0].runda)}</b><small>${esc(["Runda łączona", ileLig(l.length), dzienSlownie(kon), "wspólny koniec " + godzina(kon), f === "przed" ? zaIle(startGrupy(l) - t) : ""].filter(Boolean).join(" · "))}</small></div>
    <div class="akcje">${f === "trwa" ? `<button type="button" class="btn-primary" data-powiadom="${id}">Powiadomienie</button>` : ""}<a class="btn-ghost" href="${adresKonkursu(id)}" target="_blank">${f === "koniec" ? "Wyniki" : "Otwórz"}</a>${f === "koniec" ? "" : `<a class="btn-ghost" href="#edytuj=${id}">Edytuj</a>`}
      <button type="button" class="btn-ghost" data-link="${id}">${f === "koniec" ? "Kopiuj link" : "Kopiuj zaproszenie"}</button><a class="btn-ghost" href="#kopia=${id}">Powtórz</a><button type="button" class="btn-ghost usun" data-usun="${id}">Usuń</button></div></div>
    <ul class="lg-czesci">${l.map(czesc).join("")}</ul></li>`;
}

/** Druga połowa zaproszenia; pierwszą („Zapraszamy na rundę…”) składa admin.js. */
export function godzinyLig(l){
  const kon = koniecGrupy(l);
  return l.map(k => `• ${ligaOf(k.liga).nazwa}${wlasnaNazwa(k) ? ` („${k.nazwa}”)` : ""}: start o ${oKtorej(k.start, kon)}, czas ${ileTrwa(k.trwa)}`).join("\n") + `\n\nWszyscy kończą razem o ${godzina(kon)}.`;
}

/** Plan startów: koniec jest wspólny, więc każda liga zaczyna o tyle wcześniej, ile trwa jej runda. Prezentacja otwiera rundę i wlicza się w jej czas.
    czesci = [{ liga, trwa, stala: null | konkurs }]; stala = ta liga już wystartowała, więc przy zmianie końca zmienia się jej czas, a nie start.
    Wynik: { liga, start (prezentacja), od (zadania), trwa (cała runda), minuty (same zadania), zaczeta }. */
export function ulozPlan(kon, prez, czesci){
  return czesci.map(c => {
    if(c.stala){
      const zmiana = Math.round((kon - koniec(c.stala)) / 60000);
      return { liga: c.liga, start: c.stala.start, od: c.stala.start + c.stala.prez, trwa: c.stala.trwa + zmiana, minuty: c.stala.minuty + zmiana, zaczeta: true };
    }
    const start = kon - c.trwa * 60000;
    return { liga: c.liga, start, od: start + prez, trwa: c.trwa, minuty: c.trwa - prez / 60000, zaczeta: false };
  });
}
export function planHTML(plan, kon){
  const dobre = plan.filter(p => p.minuty > 0 && Number.isFinite(p.start) && p.start < kon);
  if(!dobre.length) return "";
  const od = Math.min(...dobre.map(p => p.start)), w = t => ((t - od) / (kon - od) * 100).toFixed(2) + "%";
  return `<ol class="lg-plan">${dobre.map(p => {
    const l = ligaOf(p.liga);
    return `<li style="--lk:${l.kolor};--od:${w(p.start)};--zad:${w(p.od)}"><img src="/img/rangi/klawisz-${l.id}.svg" alt=""><div><b>${l.nazwa}</b><small>prezentacja <strong>${oKtorej(p.start, kon)}</strong>, zadania <strong>${oKtorej(p.od, kon)}</strong> (${ileTrwa(p.minuty)})${p.zaczeta ? " · już trwa" : ""}</small></div><i aria-hidden="true"></i></li>`;
  }).join("")}</ol><p class="lg-koniec">Wszystkie ligi kończą <strong>${esc(dzienSlownie(kon))}</strong> o <strong>${godzina(kon)}</strong></p>`;
}
