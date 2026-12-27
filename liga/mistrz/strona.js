/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — strona mistrzostw ligi: /liga/?k=m--<id>

   Dla widzów i zawodników: walka na żywo (albo ostatnia, albo następna), program, drabinka z barażami, droga zawodnika i podium.
   Adres #walka=<id walki> wybiera walkę do oglądania. Zawodnika przenosi na jego walkę (walka.js), gdy ta się zaczyna.
   ══════════════════════════════════════════════════════════════════ */

import { esc, ligaOf } from "/progress-app/baner.js";
import { teraz, adresKonkursu, zaIle } from "/liga/konkursy.js";
import { prowadz, idWalki, przebieg, fazaMistrzostw, WEJSCIE_MS } from "/liga/mistrz/dane.js";
import { mata, schody, program, szyny, tor, podium, stanOsoby, nazwaEtapu, kiedyWalka, zakres, ile } from "/liga/mistrz/widok.js";
import { wejscieNaMate, koniecWalki, zamknijPokaz } from "/liga/mistrz/pokaz.js";

const PO_WALCE_MS = 600000;          // tyle po końcu walki zostaje ona na górze strony, jeśli nic innego nie trwa
const SWIEZY_MS = 120000;            // starszego wyniku już nie ogłaszamy

/** u = { ja (konto z wejdz() albo null = admin), tresc, bezZdjec, brak() (nie ma takich mistrzostw), blad(e) } */
export function otworzMistrzostwa(id, { ja, tresc, bezZdjec, brak, blad }){
  let S = null, moj = 0, trwaly = new Set(), zaczynam = new Set();
  const $ = s => tresc.querySelector(s), zAdresu = () => (/^#walka=([\w-]+)$/.exec(location.hash) || [])[1] || "";

  /** Walka na górze strony: wybrana przez widza, trwająca, dopiero co skończona, następna. */
  function skupiona(){
    const w = S.m.get(zAdresu()), znana = w => w && w.za && w.zb && w.termin && w.stan !== "wolny";
    if(znana(w)) return w;
    if(S.trwa.length) return S.trwa.find(w => w.za === moj || w.zb === moj) || S.trwa[0];
    const o = S.ostatnia, koniec = o && o.termin.od + o.wynik.ms;
    if(o && (teraz() - koniec < PO_WALCE_MS || !znana(S.nastepna))) return o;
    return znana(S.nastepna) ? S.nastepna : S.lista.find(znana);
  }
  const P = prowadz(id, { bezZdjec, blad, ja: ja ? ja.idK : "", zmiana(s){
    if(!s){ zamknijPokaz(); S = null; return brak(); }
    S = s; moj = ja ? S.karty.findIndex(x => x.id === ja.idK) + 1 : 0;
    rysuj(); ogloszenia();
  } });

  function rysuj(){
    if(!S.lista.length) return void(tresc.innerHTML = `<section class="obudowa komunikat"><h1>${esc(S.nazwa)}</h1><p>Terminy walk nie są jeszcze ustalone.</p></section>`);
    if(!$(".ms")) tresc.innerHTML = `<div class="mi ms"><header class="ms-gl"></header><div data-c="podium"></div><section data-c="na-zywo" aria-label="Walka"><div data-c="karty"></div><div data-c="mata"></div><p class="ms-pod"></p><div data-c="wykres"></div></section>
      <section><h2>Program walk</h2><p class="ms-op">Kliknij walkę, żeby zobaczyć ją na górze strony.</p><div data-c="program"></div></section><section><h2>Drabinka</h2><p class="ms-op">Kliknij zawodnika, żeby zobaczyć całą jego drogę. Kto przegra z kimś, kto wygra następną walkę, walczy dalej w barażach o brąz.</p><div class="m-ds" data-c="drabinka"></div></section>
      <section><h2>Droga zawodnika</h2><div data-c="tor"></div></section></div>`;
    const w = skupiona(), c = n => $(`[data-c="${n}"]`), l = ligaOf(S.liga);
    document.title = S.nazwa + " — T-Olimpians";
    const gl = `<img src="/img/rangi/klawisz-${l.id}.svg" alt=""><div><h1>${esc(S.nazwa)}</h1><p>Liga ${l.nazwa}, ${zakres(S)}, ${ile(S.n, "zawodnik", "zawodników", "zawodników")}</p>${S.opis ? `<p class="ms-opis">${esc(S.opis)}</p>` : ""}</div>${mojaWalka()}`, g = $(".ms-gl");
    if(g._html !== gl) g.innerHTML = g._html = gl;
    c("podium").hidden = fazaMistrzostw(S) !== "koniec";
    if(!c("podium").hidden) podium(c("podium"), S);
    if(w){
      P.ogladaj(w.id);
      const inne = S.trwa.length > 1 || S.trwa.length === 1 && S.trwa[0].id !== w.id ? S.trwa : [];
      const k = inne.length ? `<div class="ms-trwa" role="group" aria-label="Walki, które właśnie trwają"><span>Teraz ${inne.length > 1 ? "trwają" : "trwa"}</span>${inne.map(x => { const p = przebieg(S, x); return `<button type="button" data-walka="${x.id}" aria-pressed="${x.id === w.id}">${esc(S.nick(x.za))} – ${esc(S.nick(x.zb))} <b>${p.a.suma}:${p.b.suma}</b></button>`; }).join("")}</div>` : "";
      if(c("karty")._html !== k) c("karty").innerHTML = c("karty")._html = k;
      mata(c("mata"), S, w);
      const pod = w.stan === "koniec" ? `<a href="${adresKonkursu(idWalki(id, w.id))}">Zobacz zadania z tej walki</a>` : "";
      if($(".ms-pod")._html !== pod) $(".ms-pod").innerHTML = $(".ms-pod")._html = pod;
      c("wykres").hidden = w.stan === "przed";
      if(w.stan !== "przed") schody(c("wykres"), S, w);
    }
    program(c("program"), S, w ? w.id : "");
    szyny(c("drabinka"), S);
    tor(c("tor"), S, moj);
  }
  /* dla zawodnika: kiedy i z kim teraz walczy */
  function mojaWalka(){
    if(!moj) return "";
    const st = stanOsoby(S, moj), w = st.w, on = w && S.nick(w.za === moj ? w.zb : w.za), t = teraz();
    if(!w) return `<div class="ms-ja"><b>${st.k ? "Twój medal: " + st.t.toLowerCase() : esc(st.t)}</b><p>${esc(st.o)}</p></div>`;
    return `<div class="ms-ja${w.stan === "trwa" ? " trwa" : ""}"><b>${w.stan === "trwa" ? "Twoja walka trwa" : "Twoja następna walka"}</b><p>${on ? "Z " + esc(on) + ", " : ""}${nazwaEtapu(w).toLowerCase()}, ${w.stan === "trwa" ? "zadania już czekają" : kiedyWalka(w) + " (" + zaIle(w.termin.od - t) + ")"}</p>${on ? `<a class="ms-g" href="${adresKonkursu(idWalki(id, w.id))}">${w.stan === "trwa" ? "Wejdź na matę" : "Poczekalnia"}</a>` : ""}</div>`;
  }
  /* wejście na matę tuż przed walką i koniec walki, którą ktoś właśnie ogląda */
  function ogloszenia(){
    const w = skupiona(), t = teraz();
    if(!w) return;
    for(const x of S.trwa) trwaly.add(x.id);
    if(w.stan === "koniec" && trwaly.has(w.id) && t - (w.termin.od + w.wynik.ms) < SWIEZY_MS + WEJSCIE_MS) koniecWalki(S, w);
  }
  function tik(){
    if(!S || !S.lista.length || !$(".ms")) return;
    const t = teraz(), w = skupiona();
    if(w) mata($('[data-c="mata"]'), S = Object.assign(S, { t }), w);
    for(const x of S.lista) if(x.stan === "przed" && x.za && x.zb && x.termin.od - t < WEJSCIE_MS && x.termin.od > t){
      // walczący, który ma otwartą tę stronę, trafia od razu na swoją walkę; kto z niej potem wróci, zostaje tutaj
      if(moj && (x.za === moj || x.zb === moj)){ if(!zaczynam.has(x.id)){ zaczynam.add(x.id); location.assign(adresKonkursu(idWalki(id, x.id))); } }
      else if(!zAdresu() || zAdresu() === x.id) wejscieNaMate(S, x);
    }
  }
  setInterval(tik, 250);
  setInterval(() => { if(S && moj && S.lista.length) rysuj(); }, 30000);                      // „za 12 min” w nagłówku
  addEventListener("hashchange", () => { if(S){ rysuj(); } });
  tresc.addEventListener("click", e => {
    const b = e.target.closest("[data-walka]");
    if(!b) return;
    history.replaceState(null, "", "#walka=" + b.dataset.walka);
    rysuj();
    const cel = $('[data-c="na-zywo"]'), spokojnie = matchMedia("(prefers-reduced-motion:reduce)").matches;
    if(cel.getBoundingClientRect().top < 0 || cel.getBoundingClientRect().top > innerHeight * .5) cel.scrollIntoView({ block: "start", behavior: spokojnie ? "auto" : "smooth" });
  });
}
