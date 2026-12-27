/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — mistrzostwa ligi: pokazy na cały ekran

   wejscieNaMate(S, w)  „Wejście na matę”: przez WEJSCIE_MS przed walką, kończy się samo z jej początkiem
   koniecWalki(S, w)    „Ostatni w świetle”: przegrany baner pada, zwycięzca zostaje sam na macie; zamyka się po KONIEC_MS, a kliknięcie albo Esc zamyka od razu
   Każdy pokazuje się raz. Naraz jest najwyżej jeden, a nad innym otwartym oknem nie wyskakują wcale.
   ══════════════════════════════════════════════════════════════════ */

import { esc, banerHTML } from "/progress-app/baner.js";
import { ileTrwa, godzina, teraz } from "/liga/konkursy.js";
import * as M from "/liga/mistrzostwa.js";
import { minutyWalki } from "/liga/mistrz/dane.js";
import { nazwaEtapu, kiedyWalka, stanOsoby } from "/liga/mistrz/widok.js";

const KONIEC_MS = 12000;
let okno = null;                              // { d, co }
const byly = new Set();

function pokaz(co, opis, html, ms){
  if(byly.has(co) || document.hidden || document.querySelector("dialog[open]")) return;
  byly.add(co);
  const d = document.createElement("dialog");
  d.className = "mi mp";
  d.setAttribute("aria-label", opis);
  d.innerHTML = `<div class="m-scena gra">${html}</div><button type="button" class="mp-x">Zamknij</button>`;
  document.body.append(d);
  const zamknij = () => { clearTimeout(zegar); if(okno && okno.d === d) okno = null; d.close(); d.remove(); }, zegar = setTimeout(zamknij, ms);
  okno = { d, zamknij };
  d.addEventListener("click", zamknij);
  d.addEventListener("cancel", e => { e.preventDefault(); zamknij(); });
  d.showModal();
}
export const zamknijPokaz = () => { if(okno) okno.zamknij(); };

export function wejscieNaMate(S, w){
  const zostalo = w.termin.od - teraz();
  if(!w.za || !w.zb || zostalo < 1500) return;
  pokaz("wejscie" + S.id + w.id, `${nazwaEtapu(w)}: ${S.nick(w.za)} – ${S.nick(w.zb)}`, `<i class="zp-tlo"></i><h2 class="zp-tyt">${nazwaEtapu(w)}</h2><div class="zp-a">${banerHTML(S.zaw(w.za))}</div><b class="zp-vs">VS</b><div class="zp-b">${banerHTML(S.zaw(w.zb))}</div><p class="zp-dol">Start o ${godzina(w.termin.od)}, ${ileTrwa(minutyWalki(w))}</p>`, zostalo);
}
/** Co wygrany ma z tej walki. */
function dalej(S, w){
  if(w.etap === "final") return "Zdobywa złoto";
  if(w.etap === "braz") return "Zdobywa brąz";
  const n = stanOsoby(S, w["z" + w.kto]).w || [...S.m.values()].find(f => f.a.z === w.id || f.b.z === w.id);
  return n && n.termin ? `Następna walka: ${nazwaEtapu(n).toLowerCase()}, ${kiedyWalka(n)}` : "";
}
export function koniecWalki(S, w){
  const Z = S.zaw(w["z" + w.kto]), P = S.zaw(w["z" + (w.kto === "a" ? "b" : "a")]), pz = w.wynik["p" + w.kto], pp = w.wynik["p" + (w.kto === "a" ? "b" : "a")], jak = M.SPOSOBY[w.wynik.jak];
  pokaz("koniec" + S.id + w.id + w.kto, `Koniec walki, wygrywa ${Z.nick}`, `<i class="zp-tlo rs-tlo"></i><div class="rs-p">${banerHTML(P)}</div><div class="rs-z">${banerHTML(Z)}</div><div class="rs-t"><span>Wygrywa</span><h2 style="--dl:${Math.max(9, Z.nick.length)}">${esc(Z.nick)}</h2><p><b>${pz}:${pp}</b>${jak.nazwa}: ${jak.opis}</p><p>${dalej(S, w)}</p></div>`, KONIEC_MS);
}
