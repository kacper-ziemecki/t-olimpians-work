/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — jedna walka mistrzostw: /liga/?k=<id walki>

   To zwykły konkurs z zadaniami i wysyłaniem ze strona.js, tylko z matą zamiast rankingu. W trakcie wchodzą tu tylko dwaj walczący,
   a pozostali (i admin) oglądają walkę na stronie mistrzostw. Po walce każdy może zobaczyć jej zadania.
   ══════════════════════════════════════════════════════════════════ */

import { esc } from "/progress-app/baner.js";
import { poczatek, adresKonkursu, ileTrwa, ileZadan } from "/liga/konkursy.js";
import { prowadz, ocen, WEJSCIE_MS } from "/liga/mistrz/dane.js";
import { DOGRYWKA } from "/liga/mistrzostwa.js";
import { mata, schody, nazwaEtapu, kiedyWalka } from "/liga/mistrz/widok.js";
import { wejscieNaMate, koniecWalki } from "/liga/mistrz/pokaz.js";
import { zadanie } from "/liga/widoki.js";

const MIN = 60000;

/** k = () => konkurs, którym jest ta walka (może się zmienić w bazie). Zwraca { gotowa(), walcze(), konczy(t), tik(t, f), zakladki(f), html(s, zakladki, ruchome), mata } */
export function otworzWalke(k, { ja, bezZdjec, zmiana, brak, blad }){
  let S = null, trwala = false;
  const el = document.createElement("div"), gora = document.createElement("div"), wykres = document.createElement("div");
  el.className = "mi mw"; el.append(gora, wykres);
  const w = () => S && S.m.get(k().walka), walcze = () => !!ja && !!w() && [w().za, w().zb].some(nr => nr && S.karty[nr - 1].id === ja.idK), mistrzostwa = () => adresKonkursu(k().mistrz) + "#walka=" + k().walka;
  prowadz(k().mistrz, { bezZdjec, blad, ja: ja ? ja.idK : "", zmiana(s){
    S = s;
    if(!s || !w()) return brak();
    if(w().stan !== "koniec" && !walcze()) return location.replace(mistrzostwa());
    if(w().stan === "trwa") trwala = true;
    rysuj();
    if(w().stan === "koniec" && trwala) koniecWalki(S, w());
    zmiana();
  } });
  function rysuj(){ if(!w() || !w().za || !w().zb) return; mata(gora, S, w()); wykres.hidden = w().stan === "przed"; if(!wykres.hidden) schody(wykres, S, w()); }

  return {
    mata: el, walcze, gotowa: () => !!w() && !!w().za && !!w().zb,
    /** Do kiedy przyjmujemy zgłoszenia, według tego, co już wiadomo (konczy w konkursy.js). */
    konczy(t){
      const x = w(), od = poczatek(k());
      if(!x || !x.kto && (x.stan !== "trwa" || !S.dok.has(x.id))) return od + k().gra * MIN;
      return od + (x.wynik ? x.wynik.ms : ocen(S, x, t).konczy) + 1;
    },
    /** Walka się skończyła, ale wynik jeszcze się ustala. */
    czeka: () => !!w() && w().stan === "trwa",
    tik(t){
      if(!S || !w()) return;
      S.t = t;
      if(w().za && w().zb) mata(gora, S, w());
      if(w().stan === "przed" && t >= k().start && t < k().start + WEJSCIE_MS) wejscieNaMate(S, w());
    },
    zakladki: f => f === "koniec" ? ["walka", "zadania"] : ["zadania", "walka"],
    html(s, zakladki, r){
      const x = w(), po = s.f === "koniec", nr = walcze() ? (S.karty[x.za - 1].id === ja.idK ? "a" : "b") : "a", on = nr === "a" ? "b" : "a";
      const glowka = `<div class="naglowek"><div><h1>${nazwaEtapu(x)}: ${esc(S.nick(x["z" + nr]))} – ${esc(S.nick(x["z" + on]))}</h1><p>${esc(S.nazwa)}, ${kiedyWalka(x)}, ${ileTrwa(k().gra)}${k().ile ? ", " + ileZadan(k().ile) : ""}. <a href="${mistrzostwa()}">Cała drabinka</a></p></div></div>`;
      if(s.f === "przed" || s.f === "sklad" || s.f === "prezentacja") return `<section class="obudowa">${glowka}<div class="odliczanie" id="odliczanie" role="timer"></div>
          <ul class="zasady"><li>Wygrywa ten, kto ma więcej punktów na koniec walki. Przy remisie szybszy.</li><li>Komplet punktów za wszystkie zadania to ippon: kończy walkę od razu.</li><li>Jeśli nikt nie zdobędzie punktów, jest ${DOGRYWKA} minut dogrywki do pierwszego punktu.</li><li>Zadania odsłonią się na tej stronie, gdy walka się zacznie. Przeciwnik i widzowie widzą na żywo Twoje punkty, ale nie Twój kod.</li></ul></section><div data-mata></div>`;
      const N = { zadania: "Zadania", walka: "Walka" };
      return `<section class="obudowa pulpit"><div class="gora">${glowka}<div class="czas"><small>${po ? this.czeka() ? "Ustalamy wynik" : "Koniec po" : "Zostało"}</small><b data-zegar role="timer"></b>${po ? "" : `<i><s data-postep></s></i>`}</div></div>
          <div class="zakladki" role="tablist">${zakladki.map(z => `<button type="button" role="tab" aria-selected="${z === s.zakladka}" data-zak="${z}">${N[z]}</button>`).join("")}</div></section>
        ${s.zakladka === "walka" ? `<div data-mata></div>` : s.bladZadan ? `<section class="obudowa"><p class="blad">${esc(s.bladZadan)}</p></section>` : !s.zadania ? `<section class="obudowa"><div class="pusto">Ładowanie…</div></section>`
          : !s.zadania.length ? `<section class="obudowa"><div class="pusto">Ta walka nie ma jeszcze zadań.</div></section>` : `<div class="litery" id="litery" role="tablist" aria-label="Zadania">${r.litery}</div><p class="mw-stan mi" id="mwStan">${r.mwStan}</p>${zadanie(s, r)}`}`;
    },
    /** Wynik nad zadaniami, żeby walczący nie musiał zaglądać na drugą zakładkę. */
    stan(){
      const x = w();
      if(!x || !x.za || !x.zb || !gora.querySelector(".wm-pkt")) return "";
      const p = [...gora.querySelectorAll(".wm-pkt b")].map(b => b.textContent);
      return `<b class="a">${esc(S.nick(x.za))}</b> <strong>${p.join(" : ")}</strong> <b class="b">${esc(S.nick(x.zb))}</b> <span>${esc(gora.querySelector(".wm-stan").textContent)}</span>`;
    }
  };
}
