/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — mistrzostwa ligi: rysowanie (wygląd: mistrz.css, wszystko w elemencie z klasą „mi”)

   S = chwila() albo S() z dane.js. Wersje wybrane przez Kacpra 27.12.2026: drabinka „Stalowe szyny”, terminarz „Program”, walka „Mata”, wykres „Schody”,
   droga zawodnika „Tor”, podium „Stopnie”, kafelek „Plakat”. Zapowiedź i koniec walki na cały ekran są w pokaz.js, a edytor terminarza „Lista” w admin.js.
   ══════════════════════════════════════════════════════════════════ */

import { esc, banerHTML, ligaOf } from "/progress-app/baner.js";
import { adresKonkursu, ileZadan, ileTrwa, zaIle, godzina, napis, plural } from "/liga/konkursy.js";
import * as M from "/liga/mistrzostwa.js";
import { przebieg, literyWalki, minutyWalki, fazaMistrzostw } from "/liga/mistrz/dane.js";

const MIN = 60000;
export const ile = (n, a, b, c) => n + " " + plural(n, a, b, c);
export const dzien = t => ["nd.", "pn.", "wt.", "śr.", "czw.", "pt.", "sob."][new Date(t).getDay()];
const dzienPelny = t => new Date(t).toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
export const zegar = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), d = x => String(x).padStart(2, "0"); return (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + d(Math.floor(s / 60) % 60) + ":" + d(s % 60); };
/* ile już minęło: w dół, tak jak zegar rundy */
export const poCzasie = ms => zegar(Math.floor(ms / 1000) * 1000);
export const nazwaEtapu = w => M.ETAPY[w.etap];
export const kiedyWalka = w => w.termin ? dzien(w.termin.od) + " " + godzina(w.termin.od) : "";
const dni = l => { const g = new Map(); for(const w of l){ const d = new Date(w.termin.od).setHours(0, 0, 0, 0); g.set(d, [...(g.get(d) || []), w]); } return [...g]; };

/** Kto może stanąć w wolnym jeszcze miejscu, np. „Ola albo jan.nowak”. */
function kandydaci(S, s){
  if(s.r) return s.r <= S.n ? S.nick(s.r) : "wolny los";
  const w = S.m.get(s.z || s.p || s.q), albo = l => l.length === 2 && l.every(Boolean) ? l.map(S.nick).join(" albo ") : "";
  if(!s.q) return albo([w.za, w.zb]);
  const p = z => { const x = S.m.get(z); return x.kto ? x["z" + (x.kto === "a" ? "b" : "a")] : null; };
  return albo([p(w.a.z), p(w.b.z)]);
}
/** Kto stoi w miejscu walki i jaki ma wynik. */
function miejsce(S, w, s){
  const nr = w["z" + s], wygral = w.kto === s, p = w.stan === "trwa" ? przebieg(S, w)[s].suma : w.wynik ? w.wynik["p" + s] : null;
  return { nr, nick: nr ? S.nick(nr) : nr === 0 ? "wolny los" : kandydaci(S, w[s]), pusty: !nr, pkt: w.wolny ? null : p, wygral: wygral && !!nr, przegral: !!w.kto && !wygral };
}
const klasa = o => o.wygral ? "wygral" : o.przegral ? "przegral" : "";
/** „Ola – jan.nowak”; laczone nazwiska z wygranym i przegranym */
function para(S, w){
  const l = ["a", "b"].map(s => miejsce(S, w, s));
  return l.some(o => o.nick) ? l.map((o, i) => `<span class="${klasa(o)}">${esc(o.nick || skad(S, w[i ? "b" : "a"]))}</span>`).join("<i> – </i>") : `<span class="nikt">Skład jeszcze nieznany</span>`;
}
/** Zostawia przewinięcie i zaznaczenie po narysowaniu od nowa. Rysuje tylko wtedy, gdy HTML się zmienił. */
function wstaw(el, html){
  if(el._html === html) return false;
  const bylo = [...el.querySelectorAll(".przewin")].map(p => p.scrollLeft), akt = el.contains(document.activeElement) && document.activeElement.dataset.f;
  el.innerHTML = el._html = html;
  el.querySelectorAll(".przewin").forEach((p, i) => { if(bylo[i]) p.scrollLeft = bylo[i]; });
  if(akt) el.querySelector(`[data-f="${CSS.escape(akt)}"]`)?.focus({ preventScroll: true });
  return true;
}
const wejdz = (S, w, tresc, f) => w.za && w.zb && w.termin ? `<button type="button" data-walka="${w.id}" data-f="${f}${w.id}">${tresc}</button>` : tresc;

/* ─ Mata: góra walki ─ */

function opisMaty(S, w){
  const p = przebieg(S, w), A = S.nick(w.za), B = S.nick(w.zb), z = w.kto ? S.nick(w["z" + w.kto]) : "";
  if(w.stan === "przed") return { p, napis: "Zaczyna się " + kiedyWalka(w), czas: zegar(p.zostalo), stan: ileTrwa(p.min) + ", " + ileZadan(literyWalki(S, w).length) };
  if(w.kto) return { p, napis: "Koniec po", czas: poCzasie(w.wynik.ms), stan: `Wygrywa ${z}, ${M.SPOSOBY[w.wynik.jak].nazwa.toLowerCase()}` };
  return { p, napis: p.czeka ? "Sprawdzamy ostatnie rozwiązania" : p.dogrywka ? "Dogrywka" : "Zostało", czas: zegar(p.zostalo), stan: p.dogrywka ? "Wygrywa pierwszy punkt" : p.a.suma === p.b.suma ? "Remis" : `Prowadzi ${p.a.suma > p.b.suma ? A : B}` };
}
const kwadraty = (S, w, s) => `<ul class="mw-zad">${literyWalki(S, w).map(z => { const x = z.k && s.pola[z.k]; return `<li class="${!x ? "" : x.p === 100 ? "pelne" : x.p ? "czesc" : "zero"}"${z.nazwa ? ` title="${esc(z.nazwa)}"` : ""}><i>${z.lit}</i><b>${x ? x.p : "–"}</b></li>`; }).join("")}</ul>`;
/** Banery zostają te same przez całą walkę, więc animowane tła się nie zacinają; zmieniają się tylko punkty i czas. */
export function mata(el, S, w){
  const d = opisMaty(S, w), A = S.zaw(w.za), B = S.zaw(w.zb), banery = banerHTML(A) + banerHTML(B);
  if(el._banery !== banery){
    el._banery = banery; el._sr = "";
    el.innerHTML = `<div class="wm"><div class="wm-a">${banerHTML(A)}<div></div></div><div class="wm-sr"></div><div class="wm-b">${banerHTML(B)}<div></div></div></div>`;
  }
  const sr = `<h3>${nazwaEtapu(w)}</h3><small>${d.napis}</small><b class="wm-czas" role="timer">${d.czas}</b><p class="wm-pkt" aria-label="Punkty: ${d.p.a.suma} do ${d.p.b.suma}"><b>${d.p.a.suma}</b><i>:</i><b>${d.p.b.suma}</b></p><p class="wm-stan">${esc(d.stan)}</p>`, bezCzasu = sr.replace(d.czas, "");
  if(el._sr !== bezCzasu){
    el._sr = bezCzasu;
    el.querySelector(".wm-sr").innerHTML = sr;
    el.querySelector(".wm-a > div").innerHTML = kwadraty(S, w, d.p.a); el.querySelector(".wm-b > div").innerHTML = kwadraty(S, w, d.p.b);
  }else napis(el.querySelector(".wm-czas"), d.czas);
}

/* ─ Schody: punkty obu stron w czasie walki ─ */

const W = 1180, H = 380, L = 64, R = 210, G = 30, D = 46, BI = "#e7e5df", CZ = "#e0342a";
const krok = (zgl, ms) => { const naj = {}, l = [{ t: 0, s: 0 }]; let s = 0; for(const z of zgl){ const d = Math.max(0, z.p - (naj[z.k] || 0)); naj[z.k] = Math.max(naj[z.k] || 0, z.p); if(d){ s += d; l.push({ t: z.t, s, z }); } } l.push({ t: ms, s }); return l; };
/* etykiety na końcach linii nie mogą na siebie wchodzić */
const rozsun = (y1, y2, odst) => Math.abs(y1 - y2) >= odst ? [y1, y2] : y1 <= y2 ? [(y1 + y2 - odst) / 2, (y1 + y2 + odst) / 2] : [(y1 + y2 + odst) / 2, (y1 + y2 - odst) / 2];
export function schody(el, S, w){
  const p = przebieg(S, w), kon = w.wynik ? Math.max(MIN, p.ms) : Math.max(p.min * MIN, p.ms),      // po walce oś kończy się razem z nią
     lit = new Map(literyWalki(S, w).map(z => [z.k, z.lit])), komplet = Math.max(1, S.ile[w.id] || 1) * 100, a = S.nick(w.za), b = S.nick(w.zb);
  const x = ms => +(L + (W - L - R) * ms / kon).toFixed(1), y = v => +(H - D - (H - D - G) * v / komplet).toFixed(1), litera = k => lit.get(k) || "•", min = kon / MIN, co = min > 60 ? 15 : min > 25 ? 10 : min > 12 ? 5 : min > 5 ? 2 : 1, pion = Math.ceil(komplet / 400) * 100;
  const seria = (k, kolor) => { const l = krok(p.zgl[k], p.ms); return `<path class="lin0" d="M${x(0)} ${y(0)}${l.map(q => `H${x(q.t)}V${y(q.s)}`).join("")}"/><path class="lin" stroke="${kolor}" d="M${x(0)} ${y(0)}${l.map(q => `H${x(q.t)}V${y(q.s)}`).join("")}"/>${l.filter(q => q.z).map(q => `<g class="wez ${k}"><rect x="${x(q.t) - 13}" y="${y(q.s) - 13}" width="26" height="26"/><text x="${x(q.t)}" y="${y(q.s) + 6.5}" text-anchor="middle">${litera(q.z.k)}</text></g>`).join("")}`; };
  const [ya, yb] = rozsun(y(p.a.suma), y(p.b.suma), 56), xk = x(p.ms) + 22, skrot = n => n.length > 16 ? n.slice(0, 15) + "…" : n, et = (yy, n, v, k) => `<text class="et" x="${xk}" y="${yy}">${esc(skrot(n))}</text><text class="etv" x="${xk}" y="${yy + 28}">${v}</text><rect x="${xk - 12}" y="${yy - 13}" width="5" height="43" fill="${k}"/>`;
  const os = Array.from({ length: Math.floor(min / co) + 1 }, (_, i) => i * co).map(m => `<text class="os" x="${x(m * MIN)}" y="${H - 14}" text-anchor="middle">${m} min</text><path class="kr" d="M${x(m * MIN)} ${G}V${H - D}"/>`).join("") + Array.from({ length: komplet / pion + 1 | 0 }, (_, i) => i * pion).map(v => `<path class="kr" d="M${L} ${y(v)}H${W - R}"/><text class="os" x="${L - 12}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join("");
  const ippon = w.wynik && w.wynik.jak === "ippon" ? `<path class="ipp" d="M${x(w.wynik.ms)} ${G - 16}V${H - D}"/><text class="ippt" x="${x(w.wynik.ms) - 18}" y="14" text-anchor="end">Ippon ${poCzasie(w.wynik.ms)}</text>` : "";
  const wszystkie = [...p.zgl.a.map(z => [z, a]), ...p.zgl.b.map(z => [z, b])].sort((q, r) => q[0].t - r[0].t), otwarta = !!el.querySelector("details[open]");
  if(!wstaw(el, `<div class="m-panel yw"><h3>Przebieg walki<small>${esc(a)} – ${esc(b)}</small></h3><div class="przewin"><div class="yw-pole"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Punkty w czasie walki: ${a} ${p.a.suma}, ${b} ${p.b.suma}`)}">${os}${seria("b", CZ)}${seria("a", BI)}${et(ya, a, p.a.suma, BI)}${et(yb, b, p.b.suma, CZ)}${ippon}<path class="cel" d="M-9 0"/><rect x="${L}" y="0" width="${W - L - R}" height="${H}" fill="transparent"/></svg><div class="m-dymek" hidden></div></div></div>
    ${wszystkie.length ? `<details class="yw-tab"${otwarta ? " open" : ""}><summary>Zgłoszenia w tabeli</summary><table><thead><tr><th>Czas</th><th>Kto</th><th>Zadanie</th><th>Punkty</th></tr></thead><tbody>${wszystkie.map(([z, k]) => `<tr><td>${poCzasie(z.t)}</td><td>${esc(k)}</td><td>${litera(z.k)}</td><td>${z.p}</td></tr>`).join("")}</tbody></table></details>` : ""}</div>`)) return;
  const s = el.querySelector("svg"), dym = el.querySelector(".m-dymek"), cel = el.querySelector(".cel");
  s.onpointerleave = () => { dym.hidden = true; cel.setAttribute("d", "M-9 0"); };
  s.onpointermove = e => {
    const r = s.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * W, ms = Math.max(0, Math.min(p.ms, (sx - L) / (W - L - R) * kon));
    if(sx < L - 8 || sx > W - R + 8) return s.onpointerleave();
    const suma = k => { const l = krok(p.zgl[k].filter(z => z.t <= ms), ms); return l[l.length - 1].s; };
    cel.setAttribute("d", `M${x(ms)} ${G}V${H - D}`);
    dym.hidden = false; dym.innerHTML = `<b>${poCzasie(ms)}</b><span class="yw-kl a"></span>${esc(a)}: ${suma("a")}<br><span class="yw-kl b"></span>${esc(b)}: ${suma("b")}`;
    const px = x(ms) / W * r.width; dym.style.left = (px > r.width * .6 ? px - dym.offsetWidth - 14 : px + 14) + "px"; dym.style.top = "26px";
  };
}

/* ─ Program: kiedy kto walczy ─ */

export function program(el, S, wybrana = ""){
  wstaw(el, `<div class="tp-rama">${dni(S.lista).map(([d, l]) => `<section><h3>${dzienPelny(d)}</h3><ol>${l.map((w, i) => {
    const p = l.slice(0, i).reverse().find(x => x.termin.do > w.termin.od), razem = p ? Math.round((Math.min(p.termin.do, w.termin.do) - w.termin.od) / MIN) : 0, r = w.stan === "trwa" ? przebieg(S, w) : null;
    return `<li class="${w.stan}${w.etap === "final" ? " final" : ""}${w.id === wybrana ? " wybrana" : ""}"><time>${godzina(w.termin.od)}</time><div>${wejdz(S, w, `<span class="tp-p">${para(S, w)}</span>`, "p")}<small>${nazwaEtapu(w)}, ${minutyWalki(w)} min${razem > 0 ? `, przez ${razem} min razem z poprzednią` : ""}</small></div><b>${r ? `${r.a.suma}:${r.b.suma}` : w.wynik ? `${w.wynik.pa}:${w.wynik.pb}` : ""}</b></li>`; }).join("")}</ol></section>`).join("")}</div>`);
}

/* ─ Stalowe szyny: drabinka i baraże ─ */

/* najechanie albo kliknięcie zawodnika podświetla wszystkie jego walki */
function sledz(el){
  const pokaz = nr => { el.querySelectorAll("[data-nr]").forEach(x => x.classList.toggle("on", !!nr && x.dataset.nr.split(" ").includes(nr))); el.classList.toggle("sledzi", !!nr); };
  el.onmouseover = e => { const x = e.target.closest("[data-kto]"); pokaz(x ? x.dataset.kto : el._kto); };
  el.onmouseleave = () => pokaz(el._kto);
  el.onclick = e => { const x = e.target.closest("[data-kto]"); if(e.target.closest("[data-walka]")) return; el._kto = x && x.dataset.kto !== el._kto ? x.dataset.kto : ""; pokaz(el._kto); };
  pokaz(el._kto ||= "");
}
/* skąd ktoś tu trafi, gdy nie wiadomo jeszcze kto */
function skad(S, q){
  const w = S.m.get(q.z || q.p), e = w && ({ "1/2": "półfinał", "1/4": "ćwierćfinał", baraz: "baraż" }[w.etap] || "poprzednią walkę");
  return q.z ? "kto wygra " + e : q.p ? "kto przegra " + e : "kto wraca w barażach";
}
export function szyny(el, S){
  const m = S.walki.filter(w => w.tor === "glowny"), bar = S.walki.filter(w => w.tor === "baraz"), k = Math.max(...m.map(w => w.runda)) + 1, mR = Math.max(...bar.map(w => w.runda)), obok = !mR;      // obok = same walki o brąz, w jednym rzędzie
  const SZ = 236, WY = 88, OX = 74, OY = 16, y = {}, r0 = m.filter(w => !w.runda).length, y0 = r0 * (WY + OY) + 74, wRundzie = r => bar.filter(x => x.runda === r).length, najwiecej = Math.max(...bar.map(w => wRundzie(w.runda)));
  for(const w of m) y[w.id] = w.runda ? (y[w.a.z] + y[w.b.z]) / 2 : w.nr * (WY + OY);
  for(const w of bar){ if(obok){ y[w.id] = y0; continue; } const z = [w.a.z, w.b.z].filter(Boolean).map(i => y[i]); y[w.id] = z.length ? z.reduce((a, b) => a + b, 0) / z.length : y0 + (w.nr + .5) * najwiecej / wRundzie(w.runda) * (WY + OY) - (WY + OY) / 2; }
  const kol = w => w.tor === "glowny" ? w.runda : obok ? w.nr : k - 1 - mR + w.runda, X = w => kol(w) * (SZ + OX), szer = k * SZ + (k - 1) * OX, wysok = Math.max(...S.walki.map(w => y[w.id])) + WY;
  const widac = w => !w.brak && !(w.za === 0 && w.zb === 0);      // miejsc, w których nikt nie walczy, nie rysujemy
  const tory = S.walki.flatMap(w => ["a", "b"].map(s => {
    const z = w[s].z, f = z && S.m.get(z);
    if(!f || !widac(f)) return "";
    const  x1 = X(f) + SZ, x2 = X(w), xm = x1 + OX / 2, ya = y[z] + WY / 2 + 10, yb = y[w.id] + 22 + (s === "a" ? 16 : 50), zn = Math.sign(yb - ya) * 7, d = Math.abs(ya - yb) < 1 ? `M${x1} ${ya}H${x2}` : `M${x1} ${ya}H${xm - 7}L${xm} ${ya + zn}V${yb - zn}L${xm + 7} ${yb}H${x2}`;
    return `<g class="${f.kto ? "gotowa" : ""}" data-nr="${f.kto && f["z" + f.kto] || ""}">${["t0", "t1", "t2"].map(t => `<path class="${t}" d="${d}"/>`).join("")}</g>`;
  })).join("");
  const pora = w => w.stan === "wolny" ? "bez walki" : w.stan === "trwa" ? "trwa, zobacz" : w.termin ? kiedyWalka(w) + (w.etap === "braz" && !obok ? ", o brąz" : "") : "";
  const plyta = w => `<li class="${w.stan}${w.etap === "final" ? " final" : ""}" style="left:${X(w)}px;top:${y[w.id]}px" data-nr="${[w.za, w.zb].filter(Boolean).join(" ")}">${w.stan === "wolny" ? `<time>${pora(w)}</time>` : wejdz(S, w, `<time>${pora(w)}</time>`, "s")}<div>${["a", "b"].map(s => { const o = miejsce(S, w, s); return `<button type="button" ${o.nr ? `data-kto="${o.nr}" data-f="${s}${w.id}"` : "disabled"} class="${klasa(o)}${o.pusty ? " pusty" : ""}"><i>${o.nr || ""}</i><span>${esc(o.nick || skad(S, w[s]))}</span><b>${o.pkt ?? ""}</b></button>`; }).join("")}</div></li>`;
  if(wstaw(el, `<div class="m-panel ds-rama"><div class="przewin" tabindex="0" role="group" aria-label="Drabinka"><div class="ds-pole" style="width:${szer}px;height:${wysok + 46}px"><div class="ds-nagl">${Array.from({ length: k }, (_, r) => `<h3 style="left:${r * (SZ + OX)}px">${M.ETAPY[m.find(w => w.runda === r).etap]}</h3>`).join("")}</div><div class="ds-tor" style="height:${wysok}px"><svg width="${szer}" height="${wysok}" aria-hidden="true">${tory}</svg><h2 style="top:${y0 - 66}px">${obok ? bar.length > 1 ? "Walki o brąz" : "Walka o brąz" : "Baraże"}</h2><ol>${S.walki.map(w => S.m.get(w.id)).filter(widac).map(plyta).join("")}</ol></div></div></div></div>`)) sledz(el);
}

/* ─ Tor: jedna osoba przez całe mistrzostwa ─ */

/* kogo pokazać na początku: tego, kto najdłużej i najciekawiej walczy */
function domyslny(S){ const r = nr => { const d = M.droga(S.m, nr); return (d.walki.some(w => w.tor === "baraz") ? 20 : 0) + (d.stan === "gra" || d.stan === "czeka" ? 10 : 0) + d.walki.length; }; return S.karty.map((_, i) => i + 1).sort((a, b) => r(b) - r(a) || a - b)[0]; }
/** Co teraz czeka tę osobę: { d (droga), k (medal), t (tytuł), o (opis), w (jej trwająca albo następna walka) } */
export function stanOsoby(S, nr){
  const d = M.droga(S.m, nr), o = d.walki[d.walki.length - 1], med = M.medale(S.m), k = med.zloto === nr ? "zloto" : med.srebro === nr ? "srebro" : med.braz.includes(nr) ? "braz" : "";
  if(k) return { d, k, t: { zloto: "Złoto", srebro: "Srebro", braz: "Brąz" }[k], o: "" };
  if(!o) return { d, t: "Wolny los", o: "Pierwszą rundę przechodzi bez walki." };
  if(d.stan === "odpada") return { d, t: "Koniec udziału", o: o.tor === "baraz" ? "Przegrana w barażach kończy udział." : `${S.nick(o["z" + o.kto])} przegrywa następną walkę, więc baraży nie ma.` };
  if(d.stan === "czeka"){ const w = S.m.get(d.zalezyOd); return { d, t: "Czeka na baraże", o: `Wraca do walki, jeśli ${S.nick(o["z" + o.kto])} wygra ${{ "1/2": "półfinał", "1/4": "ćwierćfinał" }[w.etap] || "następną walkę"} (${kiedyWalka(w)}).` }; }
  return o.stan === "trwa" ? { d, w: o, t: "Walczy teraz", o: "" } : o.stan === "przed" ? { d, w: o, t: "Następna walka", o: `${nazwaEtapu(o)}, ${kiedyWalka(o)}` } : { d, t: "Idzie dalej", o: "Przeciwnik jeszcze nieznany." };
}
export function tor(el, S, ja = 0){
  const nr = el._nr ||= ja || domyslny(S), st = stanOsoby(S, nr), SK = 232;
  const l = st.d.walki.map(w => { const a = w.za === nr ? "a" : "b", b = a === "a" ? "b" : "a", p = w.stan === "trwa" ? przebieg(S, w) : null; return { w, on: miejsce(S, w, b).nick || "?", ja: p ? p[a].suma : w.wynik ? w.wynik["p" + a] : null, ich: p ? p[b].suma : w.wynik ? w.wynik["p" + b] : null, wygrana: w.kto === a, przegrana: !!w.kto && w.kto !== a }; });
  const szer = 254 + l.length * SK, gora = f => f.w.tor === "baraz" ? 262 : 62, srodek = f => gora(f) + 52, ost = l.length ? srodek(l[l.length - 1]) : 114, bar = l.some(f => f.w.tor === "baraz"), cel = st.k ? 114 : st.d.stan === "odpada" ? bar ? 400 : 214 : st.d.stan === "czeka" ? 214 : ost, wys = bar ? 450 : cel > 114 ? 290 : 190;      // bez baraży wystarczy sam górny tor
  let p = "M0 114H20", x = 20;
  l.forEach((f, i) => { const y = srodek(f), py = i ? srodek(l[i - 1]) : 114, zn = py < y ? 24 : -24; p += py === y ? `H${x + 10}` : `H${x - 26}L${x - 2} ${py + zn}V${y - zn}L${x + 22} ${y}`; x += SK; p += `H${x - 40}`; });
  p += ost === cel ? `H${x + 20}` : `L${x - 12} ${ost + (cel > ost ? 24 : -24)}V${cel - (cel > ost ? 24 : -24)}L${x + 12} ${cel}H${x + 20}`;
  if(!wstaw(el, `<div class="m-panel dt"><label class="dr-wyb"><span>Zawodnik</span><select data-f="kto">${S.karty.map((z, i) => `<option value="${i + 1}"${i + 1 === nr ? " selected" : ""}>${esc(z.nick)}</option>`).join("")}</select></label><div class="przewin"><div class="dt-pole" style="width:${szer}px;height:${wys}px"><div class="dt-nagl"><h3>Główna drabinka</h3></div>${bar ? `<div class="dt-nagl" style="top:206px"><h3>Baraże</h3></div>` : ""}<svg width="${szer}" height="${wys}" aria-hidden="true">${["t0", "t1", "t2"].map(k => `<path class="${k}" d="${p}"/>`).join("")}</svg>
    ${l.map((f, i) => `<div class="dt-w ${f.w.stan === "trwa" ? "trwa" : ""} ${f.przegrana ? "zle" : ""}" style="left:${26 + i * SK}px;top:${gora(f)}px"><small>${nazwaEtapu(f.w)}, ${kiedyWalka(f.w)}</small><span>${esc(f.on)}</span><b>${f.ja === null ? "" : `${f.ja}:${f.ich}`}</b><em>${f.w.stan === "trwa" ? "trwa" : f.w.stan === "przed" ? "przed walką" : f.wygrana ? "wygrana" : "przegrana"}</em></div>`).join("")}
    <div class="dt-kon" style="left:${x + 20}px;top:${cel - 46}px">${st.k ? `<img src="/img/liga/medal-${st.k}.webp" alt="">` : ""}<b>${st.t}</b><p>${esc(st.o)}</p></div></div></div></div>`)) return;
  el.querySelector("select").onchange = e => { el._nr = +e.target.value; tor(el, S); };
  el.querySelector(".przewin").scrollLeft = l.length > 1 ? 14 + (l.length - 1) * SK : 0;
}

/* ─ Stopnie: podium ─ */

const pojawienie = new IntersectionObserver(l => l.forEach(e => { if(e.isIntersecting){ pojawienie.unobserve(e.target); e.target.classList.add("gra"); } }), { threshold: .3 });
export function podium(el, S){
  const m = M.medale(S.m), l = [[m.srebro, "srebro", "Srebro"], [m.zloto, "zloto", "Złoto"], ...m.braz.map(nr => [nr, "braz", "Brąz"])].filter(x => x[0]);
  if(!wstaw(el, `<div class="m-scena"><i class="zp-tlo po-tlo"></i><ol class="po-st" data-n="${l.length}">${l.map(([nr, k, n], i) => `<li class="po-${k}" style="--i:${[2, 3, 1, 0][i]}">${banerHTML(S.zaw(nr))}<div>${`<img src="/img/liga/medal-${k}.webp" alt="">`}<b>${n}</b></div></li>`).join("")}</ol></div>`)) return;
  const s = el.firstChild;
  if(el._bylo) s.classList.add("gra", "po-bez"); else pojawienie.observe(s);                 // po podmianie zdjęcia nie wjeżdżają drugi raz
  el._bylo = true;
}

/* ─ Plakat: kafelek na liście rund (league.js) ─ */

export function zakres(S){
  const a = new Date(S.lista[0].termin.od), b = new Date(S.lista[S.lista.length - 1].termin.od), pelna = d => d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
  return pelna(a) === pelna(b) ? pelna(a) : a.getMonth() === b.getMonth() ? a.getDate() + "–" + pelna(b) : pelna(a) + " – " + pelna(b);
}
export const opisPlakatu = S => { const w = S.trwa[0]; return fazaMistrzostw(S) === "koniec" ? "Mistrz: " + S.nick(M.medale(S.m).zloto) : w ? `Trwa ${nazwaEtapu(w).toLowerCase()}: ${S.nick(w.za)} – ${S.nick(w.zb)}` : S.nastepna ? "Następna walka " + zaIle(S.nastepna.termin.od - S.t) : ""; };
export const plakat = S => `<a class="kp" href="${adresKonkursu(S.id)}" style="--dl:${Math.max(11, ...S.nazwa.split(/\s+/).map(x => x.length))}"><h3>${esc(S.nazwa)}</h3><p>Liga ${ligaOf(S.liga).nazwa}</p><div class="kp-d"><b>${zakres(S)}</b><span>${ile(S.n, "osoba", "osoby", "osób")}, ${ile(S.lista.length, "walka", "walki", "walk")}</span></div>
  <p class="kp-t" data-plakat="${esc(S.id)}">${esc(opisPlakatu(S))}</p><span class="kp-g">${S.trwa.length ? "Oglądaj walkę" : fazaMistrzostw(S) === "koniec" ? "Zobacz podium" : "Zobacz drabinkę"}</span></a>`;
