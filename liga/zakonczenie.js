/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — prezentacja zakończenia konkursu

   „Runda została zakończona” → powtórka konkursu: tabela, w której po kolei wpadają punkty i zmieniają się miejsca
   → podium z trzema banerami. Cały czas w tle leci filmik (tlo.js) i gra muzyka (muzyka.js).
   Kto wejdzie na konkurs później, widzi od razu podium (tryb „podium”), a całość włącza sobie guzikiem „Podsumowanie rundy”.
   Tuż po konkursie, tak jak prezentacja startowa, wszystko wynika tylko z czasu serwera, więc wszyscy widzą to samo. Dane mogą się zmienić w trakcie
   (Szkopuł ocenia jeszcze zgłoszenia z ostatniej chwili) — wtedy przebieg liczy się od nowa, a obraz dalej zgadza się z zegarem.
   Podium powstaje za kulisami (kulisy.js), gdy powtórka już stoi, więc wjeżdża gotowe; bez powtórki czeka chwilę na pustej scenie, aż będzie gotowe.
   Gdy karta jest w tle, strona.js czeka z otwarciem, aż ktoś do niej wróci, a otwarta prezentacja nie zamyka się, dopóki nikt jej nie widzi.
   ══════════════════════════════════════════════════════════════════ */

import { esc, ligaOf, trojkaHTML } from "/progress-app/baner.js";
import { przygotujFilmy } from "/progress-app/film.js";
import { teraz as zegar, poczatek, zgloszenia, wierszTablicy, ustawMiejsca, ileZadan, zegarek, napis } from "/liga/konkursy.js";
import { graj } from "/liga/muzyka.js";
import { tlo } from "/liga/tlo.js";
import { zaKulisami, naScene, spokoj, poProbie, kartyProby } from "/liga/kulisy.js";
import { przygotujTla } from "/liga/tla.js";

const NAPIS_MS = 2000, WJAZD_MS = 1500, STOP_MS = 3500, PODIUM_MS = 30000, BEZ_PODIUM_MS = 10000;
const KROK_MS = 1400, WYSCIG_MAX_MS = 80000;        // przy wielu zgłoszeniach kroki są krótsze, żeby całość się nie ciągnęła
const WIERSZ_MIN = 34, WIERSZ_MAX = 84;

/** Powtórka konkursu: lista kroków, w każdym jedna osoba zmienia wynik za jedno zadanie. ludzie = wiersze z tablicaKonkursu().
    wstep = ile ms do pierwszego kroku, dlugoscKroku i maks = tempo; runda łączona ma je krótsze (laczona/koniec-po-lidze.js). */
export function przebieg({ k, zadania, ludzie, wyniki }, { wstep = NAPIS_MS + WJAZD_MS, dlugoscKroku = KROK_MS, maks = WYSCIG_MAX_MS } = {}){
  const icpc = k.punktacja === "icpc", stan = new Map(ludzie.map(u => [u.id, { u, zgl: [], w: wierszTablicy(k, zadania, []) }]));
  const migawka = () => {
    const l = ustawMiejsca(k, [...stan.values()].map(x => ({ id: x.u.id, nick: x.u.nick, ...x.w })));
    return new Map(l.map((x, lp) => [x.id, { ...x, lp }]));
  };
  const zgl = ludzie.flatMap(u => zgloszenia(k, wyniki.get(u.id)).filter(s => s.w !== "CE" && zadania.some(z => z.k === s.k)).map(s => ({ id: u.id, s })))
    .sort((a, b) => a.s.t - b.s.t || (a.s.nr < b.s.nr ? -1 : 1));
  const tablice = [migawka()], kroki = [];
  for(const { id, s } of zgl){
    const x = stan.get(id), nr = zadania.findIndex(z => z.k === s.k), bylo = x.w.pola[nr];
    x.zgl.push(s);
    x.w = wierszTablicy(k, zadania, x.zgl);
    const jest = x.w.pola[nr];
    // nic się nie zmieniło na tablicy; gdy liczy się ostatnie zgłoszenie, ten sam wynik ma nowszy czas, a zaliczone zadanie można stracić
    if(bylo && bylo.t === jest.t && (icpc ? bylo.ok && jest.ok : bylo.p === jest.p)) continue;
    kroki.push({ id, nr, t: s.t - poczatek(k), p: jest.p, ok: jest.ok });
    tablice.push(migawka());
  }
  const krok = Math.min(dlugoscKroku, maks / Math.max(1, kroki.length));
  const wyscig = wstep, stop = wyscig + kroki.length * krok, podium = [...tablice.at(-1).values()].filter(x => x.suma > 0).slice(0, 3);
  // bez zgłoszeń tabela też się pokazuje: same zera, a zegar dobiega do końca; od razu dalej idzie tylko wtedy, gdy nie było nikogo
  const odPodium = ludzie.length ? stop + STOP_MS : NAPIS_MS * 2;
  return { kroki, tablice, krok, wyscig, stop, odPodium, podium: podium.map(x => ({ ...stan.get(x.id).u, miejsce: x.miejsce, suma: x.suma })), ilePodium: podium.length ? PODIUM_MS : BEZ_PODIUM_MS };
}

const ogranicz = x => Math.max(0, Math.min(1, x)), plynnie = x => { x = ogranicz(x); return x * x * (3 - 2 * x); };
const miedzy = (a, b, u) => a + (b - a) * u;

const NAPIS = `<div class="fin-napis"><h2>Runda została zakończona</h2></div>`;
export const tabela = (zadania, ludzie, ja, icpc, klasa = "") => `<div class="fin-tabela${zadania.length > 4 ? " duzo" : ""}${ludzie.length > 40 ? "" : " warstwy"}${klasa}" style="--z:${zadania.length}" aria-hidden="true">
      <div class="fin-czas"><i><s></s></i><b></b></div>
      <div class="fin-glowa"><span>Uczestnik</span>${zadania.map(z => `<span title="${esc(z.nazwa)}">${z.dod ? "+" : ""}${z.lit}</span>`).join("")}<span>${icpc ? "Zadania" : "Suma"}</span></div>
      <div class="fin-okno"><div class="fin-lista">${ludzie.map(u => `<div class="fin-wiersz" data-id="${esc(u.id)}"><b>${esc(u.nick)}${u.id === ja ? "<em>Ty</em>" : ""}</b>${
        zadania.map(() => "<span></span>").join("")}<output></output></div>`).join("")}</div></div></div>`;
/* osoby = od najlepszej, z polem miejsce; kiedy która wchodzi, mówi dopiero --od z ustawWejscia() */
export function podium(osoby, ja, opis){
  const t = document.createElement("template");
  t.innerHTML = trojkaHTML(osoby, ja);
  [...t.content.querySelectorAll("li")].forEach((x, i) => {
    x.classList.add("m" + (i + 1));
    x.insertAdjacentHTML("beforeend", `<div class="fin-stopien"><b>${osoby[i].miejsce}</b><span>${opis(osoby[i])}</span></div>`);
  });
  return `<div class="fin-podium">${t.innerHTML}</div>`;
}
/** Sceny do próby w poczekalni (kulisy.js): te same elementy co w prawdziwym zakończeniu, z wymyślonym wynikiem. */
export function probneSceny(k, karty, ja){
  const z = Array.from({ length: Math.min(12, Math.max(1, k.ile || 4)) }, (_, i) => ({ nazwa: "", lit: "ABCDEFGHIJKL"[i] })), t = document.createElement("template");
  t.innerHTML = tabela(z, karty.slice(0, 6), ja, false);
  t.content.querySelectorAll(".fin-wiersz").forEach((w, i) => {
    w.style.transform = `translateY(${i * 84}px)`;
    w.classList.toggle("teraz", i === 1);
    w.querySelectorAll("span,output").forEach((p, j) => { p.textContent = "100"; if(j < 2 && p.matches("span")) p.style.cssText = "background:hsl(138 34% 25%);color:hsl(138 36% 68%)"; });
  });
  t.content.querySelector(".fin-lista").style.setProperty("--h", "84px");
  /* podium na koniec jeszcze z animacjami, wszystkie karty naraz: powiększone i trzęsące się karty rysują się inaczej niż stojące */
  const p = podium(kartyProby(karty).map((x, i) => ({ ...x, miejsce: i + 1 })), ja, () => "100 pkt");
  return [["pb pr fin", "napis", NAPIS], ["pb pr fin", "wyscig", t.innerHTML], ["pb pr fin", "podium", p], ["pb pr fin pr-gra", "podium", p, 3800]];
}

/** Ożywia tabelę z tabela(), która już stoi na scenie. P = przebieg(dane). Zwraca rysuj(m): obraz powtórki w chwili m (ms od początku pokazu). */
export function powtorka(scena, { k }, P){
  const icpc = k.punktacja === "icpc", dlugosc = k.minuty * 60000;
  const okno = scena.querySelector(".fin-okno");
  const tab = { okno, lista: okno.firstChild, pasek: scena.querySelector(".fin-czas s"), czas: scena.querySelector(".fin-czas b"), glowa: [...scena.querySelectorAll(".fin-glowa span")],
    w: new Map([...okno.querySelectorAll(".fin-wiersz")].map(el => [el.dataset.id, { el, pola: [...el.querySelectorAll("span")], suma: el.querySelector("output") }])) };
  tab.H = okno.clientHeight;                                            // czytane co klatkę wymuszałoby układ strony
  new ResizeObserver((_, o) => { if(okno.isConnected) tab.H = okno.clientHeight; else o.disconnect(); }).observe(okno);
  let ostatniKrok = -1;
  /* zapis tylko przy zmianie: w większości klatek rusza się jeden albo dwa wiersze, a każdy zapis kosztuje przeliczenie stylów */
  const px = x => Math.round(x * devicePixelRatio) / devicePixelRatio;  // pełne piksele, żeby napisy na stojących warstwach były ostre
  const przesun = (el, t) => { if(el.przesuniecie !== t){ el.przesuniecie = t; el.style.transform = t; } };
  function pole(el, p, pkt){
    if(!p){ napis(el, ""); if(el.hasAttribute("style")) el.removeAttribute("style"); el.kolor = null; return; }
    napis(el, icpc ? (p.ok ? "+" + (p.proby || "") : "−" + p.proby) : String(pkt));
    const h = icpc ? (p.ok ? 138 : 4) : 4 + pkt * 1.34;                 // od czerwieni przez żółć do zieleni
    if(el.kolor !== h){ el.kolor = h; el.style.cssText = `background:hsl(${h} 34% 25%);color:hsl(${h} 36% 68%)`; }
  }

  return function rysuj(m){
    const n = P.kroki.length, x = (m - P.wyscig) / P.krok, i = Math.max(-1, Math.min(n, Math.floor(x))), u = i < 0 || i >= n ? 0 : x - i;
    const A = P.tablice[Math.max(0, i)], B = P.tablice[Math.min(n, Math.max(0, i) + 1)], k1 = i >= 0 && i < n ? P.kroki[i] : null;
    if(i !== ostatniKrok){                                              // stan tablicy przed tym krokiem
      ostatniKrok = i;
      for(const [id, w] of tab.w){
        const a = A.get(id);
        a.pola.forEach((p, j) => { pole(w.pola[j], p, p && p.p); w.pola[j].classList.toggle("teraz", !!k1 && k1.id === id && k1.nr === j); });
        napis(w.suma, String(a.suma));
        w.el.classList.remove("teraz");
      }
      tab.glowa.forEach((g, j) => g.classList.toggle("teraz", !!k1 && j === k1.nr + 1));
    }
    if(k1){
      const w = tab.w.get(k1.id), a = A.get(k1.id), b = B.get(k1.id), c = plynnie((u - .28) / .3), pa = a.pola[k1.nr], pb = b.pola[k1.nr];
      w.el.classList.toggle("teraz", u > .08);
      if(c > 0){
        if(icpc){ pole(w.pola[k1.nr], pb); napis(w.suma, String(b.suma)); }
        else{ pole(w.pola[k1.nr], pb, Math.round(miedzy(pa ? pa.p : 0, pb.p, c))); napis(w.suma, String(Math.round(miedzy(a.suma, b.suma, c)))); }
      }
    }
    // miejsca; gdy osób jest więcej, niż się mieści, okno jedzie za tą, która właśnie zdobywa punkty
    const ile = tab.w.size, H = tab.H, h = Math.max(WIERSZ_MIN, Math.min(WIERSZ_MAX, H / ile)), mies = H / h, r = plynnie((u - .62) / .32);
    const kamera = (t, kto) => kto ? Math.max(0, Math.min(ile - mies, t.get(kto).lp - mies / 2 + .5)) : 0;
    const poprz = i > 0 ? P.kroki[Math.min(i, n) - 1].id : null;
    const kam = ile <= mies ? 0 : k1 ? miedzy(miedzy(kamera(A, poprz), kamera(A, k1.id), plynnie(u / .25)), kamera(B, k1.id), r) : miedzy(kamera(A, poprz), 0, plynnie((m - P.stop) / 900));
    przesun(tab.lista, `translateY(${px(-kam * h)}px)`);
    if(tab.h !== h) tab.lista.style.setProperty("--h", (tab.h = h) + "px");
    for(const [id, w] of tab.w) przesun(w.el, `translateY(${px(miedzy(A.get(id).lp, k1 ? B.get(id).lp : A.get(id).lp, r) * h)}px)`);
    // zegar konkursu
    const t0 = i > 0 ? P.kroki[Math.min(i, n) - 1].t : 0, czas = k1 ? miedzy(t0, k1.t, plynnie(u / .3)) : i < 0 ? 0 : miedzy(t0, dlugosc, plynnie((m - P.stop) / 1200));
    napis(tab.czas, zegarek(czas));
    przesun(tab.pasek, `scaleX(${ogranicz(czas / dlugosc).toFixed(4)})`);
  };
}

/** Otwiera prezentację. dane = { k, zadania, ludzie, wyniki }; od = chwila (czas serwera), od której ją liczymy.
    tryb: "razem" = na żywo po konkursie, sama się zamyka; "calosc" = na życzenie; "podium" = od razu podium.
    W dwóch ostatnich podium zostaje na ekranie, dopóki ktoś go nie zamknie.
    Zwraca { dane(nowe), tik(), zamknij() }; poZamknieciu(było co pokazać?) woła się raz, gdy się skończy albo ktoś ją zamknie. */
export function zakonczenie(dane, ja, od, tryb, poZamknieciu){
  const k = dane.k, l = ligaOf(k.liga), icpc = k.punktacja === "icpc";
  const d = document.createElement("dialog");
  d.className = "pb pr fin";
  d.tabIndex = -1;
  d.setAttribute("aria-label", "Zakończenie: " + k.nazwa);
  d.style.setProperty("--lk", l.kolor);
  d.innerHTML = `
    <header class="pr-gora"><img src="/img/rangi/klawisz-${l.id}.svg" alt=""><div><b>${esc(k.nazwa)}</b><span>Liga ${l.nazwa}</span></div>
      <button type="button" class="btn-primary" data-fin="calosc" hidden>Podsumowanie rundy</button>
      <button type="button" class="btn-ghost" data-fin="dzwiek" hidden></button><button type="button" class="btn-ghost" data-fin="koniec">Pomiń</button></header>
    <div class="pr-scena" aria-live="polite"></div>`;
  const scena = d.querySelector(".pr-scena"), dzwiek = d.querySelector('[data-fin="dzwiek"]'), pomin = d.querySelector('[data-fin="koniec"]'), calosc = d.querySelector('[data-fin="calosc"]');
  let samoPodium = tryb === "podium";                                   // wtedy "od" liczy się od początku podium
  let P = null, slad = "", widac = "", powtorz = null, petla = 0;                  // powtorz = powtorka() dla tabeli, która jest na ekranie
  let gotowe = null, zaraz = 0, numer = 0;                              // gotowe = { co, el }: podium za kulisami; zaraz = numer oczekiwania na podium, 0 = nie czekamy

  function nowe(x){
    const p = przebieg(x), s = JSON.stringify([p.kroki, p.podium, x.zadania, x.ludzie.map(u => [u.id, u.nick])]);
    if(s === slad) return;                                              // odświeżenie strony bez nowych wyników niczego nie przerysowuje
    dane = x; P = p; slad = s;
    powtorz = null;
    if(widac === "wyscig") widac = "";                                  // tabela rysuje się od nowa w tym samym miejscu powtórki
    przygotujFilmy(P.podium); przygotujTla(P.podium);
  }
  function pokaz(co, klasa, html){
    if(co === widac) return false;
    widac = co;
    const el = gotowe && gotowe.co === co ? gotowe.el : null;
    const koncowa = klasa === "podium" || klasa === "puste";
    calosc.hidden = !koncowa || tryb === "razem";
    pomin.textContent = koncowa ? "Zobacz wyniki" : "Pomiń";
    d.dataset.scena = klasa;
    if(el) naScene(scena, el); else scena.innerHTML = html();
    if(gotowe) gotowe.el.remove();
    gotowe = null;
    return true;
  }
  const coPodium = () => "podium" + P.podium.map(x => x.id + x.suma).join(), podiumHTML = () => podium(P.podium, ja, x => icpc ? ileZadan(x.suma) : x.suma + " pkt");
  function szykujPodium(){
    const co = coPodium();
    if(!P.podium.length || widac === co || gotowe && gotowe.co === co) return;
    if(gotowe) gotowe.el.remove();
    const bylo = calosc.hidden;
    calosc.hidden = tryb === "razem";                                   // na telefonie ten guzik zajmuje osobny rząd, więc mierzymy scenę już z nim
    gotowe = { co, el: zaKulisami(d, "pb pr fin", "podium", podiumHTML()) };
    calosc.hidden = bylo;
  }
  /* podium bez powtórki: najpierw szykuje się za kulisami (i niech odtwarzacz muzyki zdąży się wczytać), a jego czas liczy się od chwili, gdy wchodzi */
  async function odPodium(min, maks, muzykaTez){
    const nr = zaraz = ++numer;
    samoPodium = true;
    szykujPodium();
    const cicho = async () => {
      await spokoj(min, maks);
      if(poProbie() || !gotowe) return;
      gotowe.el.classList.add("pr-wjazd");                              // pierwszy raz w tej przeglądarce: jeszcze karty w takim powiększeniu, w jakim wjeżdżają
      await spokoj(min, maks);
    };
    await Promise.race([Promise.all([muzykaTez && muzyka.gotowa, cicho()]), new Promise(r => setTimeout(r, maks))]);
    if(!d.open || zaraz !== nr) return;
    zaraz = 0; od = zegar();
    rysuj();
  }

  /* ─ tabela ─ */

  const tabelaHTML = () => tabela(dane.zadania, dane.ludzie, ja, icpc, zegar() - od > P.wyscig ? " stoi" : "");

  /* ─ podium: najpierw trzecie miejsce, na końcu pierwsze ─ */

  /* m = czas od początku podium */
  const ustawWejscia = m => scena.querySelectorAll(".pb-trojka > li").forEach((x, i, l) => x.style.setProperty("--od", (l.length - 1 - i) * 2600 - m + "ms"));

  function rysuj(){
    if(zaraz) return;                                                   // podium zaraz będzie gotowe
    const m = zegar() - od, mp = samoPodium ? m : m - P.odPodium;
    if(mp >= 0){
      if(tryb === "razem" && mp >= P.ilePodium){
        if(!document.hidden) return d.close();
        tryb = "calosc"; calosc.hidden = false;                         // nikt tego nie widział, więc końcówka poczeka na ekranie
      }
      if(tryb !== "razem" && !samoPodium){ samoPodium = true; od += P.odPodium; }      // zostaje, więc późniejsze wyniki nie cofną go do tabeli
      if(P.podium.length){ if(pokaz(coPodium(), "podium", podiumHTML)) ustawWejscia(mp); }
      else pokaz("puste", "puste", () => `<div class="fin-napis"><h2>Nikt nie zdobył punktów</h2>${P.kroki.length ? "" : `<p>${dane.ludzie.length ? "Nikt nie wysłał rozwiązania." : "Nikt nie wystartował w tej rundzie."}</p>`}</div>`);
    }else if(m < NAPIS_MS || !dane.ludzie.length) pokaz("napis", "napis", () => NAPIS);
    else{
      if(pokaz("wyscig", "wyscig", tabelaHTML)) powtorz = null;
      (powtorz ||= powtorka(scena, dane, P))(m);
      if(m > P.stop + 1300) szykujPodium();                             // tabela już stoi, do podium zostały dwie sekundy
    }
  }
  /* co klatkę rysuje się tylko powtórka; napis i podium stoją (podium rusza się samo w CSS), więc wystarczy sprawdzać, czy nie czas na następną scenę */
  let zegarek2 = 0;
  const klatka = () => { rysuj(); if(!d.open) return; if(widac === "wyscig") petla = requestAnimationFrame(klatka); else zegarek2 = setTimeout(klatka, 50); };

  nowe(dane);
  tlo(d, () => (zegar() - od) / 1000);
  document.body.appendChild(d);
  d.showModal();
  d.focus();                                                            // inaczej obwódka wskazywałaby od razu „Pomiń”
  let gralo = false, zablokowana = false;                               // zablokowana = przeglądarka czeka z dźwiękiem na pierwsze kliknięcie
  const odMuzyki = od, muzyka = graj(() => Math.max(0, zegar() - odMuzyki) / 1000, s => {      // osobny początek, bo od przesuwa się, gdy podium na coś czeka
    gralo ||= s === "gra";
    zablokowana = s === "cisza" && !gralo;
    dzwiek.hidden = s === "brak";
    napis(dzwiek, s === "gra" ? "Wycisz" : "Włącz muzykę");
  });
  d.addEventListener("click", e => {
    const b = e.target.closest("button");
    if(b === dzwiek || (zablokowana && b !== pomin)){ zablokowana = false; muzyka.przelacz(); }
    if(b === pomin){
      if(zaraz && widac) return;                                        // drugie kliknięcie, zanim podium weszło
      if(tryb === "razem" || samoPodium || !P.podium.length) d.close();
      else odPodium(120, 900);                                          // pominięta powtórka, podium i tak się pokaże
    }
    if(b === calosc){ zaraz = 0; samoPodium = false; od = zegar(); rysuj(); d.focus(); }
  });
  d.addEventListener("close", () => { cancelAnimationFrame(petla); clearTimeout(zegarek2); muzyka.wycisz(); d.remove(); poZamknieciu(P.kroki.length > 0); }, { once: true });
  if(samoPodium && P.podium.length){ d.dataset.scena = "podium"; pomin.textContent = "Zobacz wyniki"; calosc.hidden = false; odPodium(250, 3000, true); }
  klatka();
  return { dane: nowe, tik: () => { if(d.open) rysuj(); }, zamknij: () => { if(d.open) d.close(); } };
}
