/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — mistrzostwa ligi w panelu admina (liga/admin.html): wiersz na liście, edytor z terminarzem i lista walk

   Wyszukiwarka zadań jest ta sama co w zwykłym konkursie (admin.js); ed.zadania to zadania walki wybranej na liście walk.
   Rozstawienie idzie według ratingu z chwili zapisania. Dopóki nie zacznie się pierwsza walka, można zmienić wszystko, potem już tylko terminy i zadania walk, które się nie zaczęły.
   Zapis: dokument mistrzostw i po trzy dokumenty na walkę (konkurs, zadania, skład); dane opisuje dane.js.
   ══════════════════════════════════════════════════════════════════ */

import { writeBatch, getDoc, getDocs, setDoc, deleteField } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "/progress-app/uczniowie.js";
import { LIGI, ligaOf, esc } from "/progress-app/baner.js";
import { teraz, konkursRef, zadaniaRef, wynikiCol, wynikRef, SKLAD, adresKonkursu, czysteZadania, kluczZadania, ileZadan, ileOsob, plural, godzina } from "/liga/konkursy.js";
import * as M from "/liga/mistrzostwa.js";
import { mistrzostwaRef, noweMistrzostwa, idWalki, chwila, przebieg, prowadz, fazaMistrzostw, WEJSCIE_MS } from "/liga/mistrz/dane.js";
import { zakres, opisPlakatu, ile, nazwaEtapu, kiedyWalka } from "/liga/mistrz/widok.js";

const MIN = 60000, H = 3600000, DOBA = 86400000, MAX_ZADAN_WALKI = 6;
const dw = x => String(x).padStart(2, "0"), polnoc = t => new Date(t).setHours(0, 0, 0, 0), dataPola = t => { const d = new Date(t); return `${d.getFullYear()}-${dw(d.getMonth() + 1)}-${dw(d.getDate())}`; }, godzPola = t => { const d = new Date(t); return dw(d.getHours()) + ":" + dw(d.getMinutes()); };
const krotkiDzien = t => new Date(t).toLocaleDateString("pl-PL", { weekday: "short", day: "numeric", month: "short" });
const naZegar = (t, v) => { const [h, m] = v.split(":").map(Number); return new Date(t).setHours(h, m, 0, 0); };
const ruszyla = (t, od) => od - WEJSCIE_MS <= t;

/* „Ćwierćfinał 2”, gdy takich walk jest kilka */
function nazwyWalk(walki){
  const ile = {}, nr = new Map();
  for(const w of walki) if(!w.brak){ ile[w.etap] = (ile[w.etap] || 0) + 1; nr.set(w.id, ile[w.etap]); }
  return w => ile[w.etap] > 1 ? nazwaEtapu(w) + " " + nr.get(w.id) : nazwaEtapu(w);
}

/* ═══ LISTA ═══ */

export const startMistrzostw = Z => Math.min(...Object.values(Z.terminy).map(t => t.od), Infinity);
export function wierszMistrzostw(Z){
  const S = chwila(Z), f = fazaMistrzostw(S), l = ligaOf(Z.liga), bez = S.lista.filter(w => !Z.ile[w.id] && w.stan === "przed").length;
  return `<li${f === "trwa" ? ` class="trwa"` : ""}><img src="/img/rangi/klawisz-${l.id}.svg" alt="Liga ${l.nazwa}"><div><b>${esc(Z.nazwa)}</b><small>${esc(["Mistrzostwa", ileOsob(Z.n), S.lista.length ? zakres(S) : "bez terminów", S.lista.length ? opisPlakatu(S) : ""].filter(Boolean).join(" · "))}</small>${bez ? `<small class="blad">Bez zadań: ${ile(bez, "walka", "walki", "walk")}</small>` : ""}</div>
    <div class="akcje"><a class="btn-ghost" href="#walki=${Z.id}">Walki i sędziowanie</a><a class="btn-ghost" href="${adresKonkursu(Z.id)}" target="_blank">Otwórz</a>${f === "koniec" ? "" : `<a class="btn-ghost" href="#edytuj=${Z.id}">Edytuj</a>`}<button type="button" class="btn-ghost" data-link="${Z.id}">${f === "koniec" ? "Kopiuj link" : "Kopiuj zaproszenie"}</button><button type="button" class="btn-ghost usun" data-usun="${Z.id}">Usuń</button></div></li>`;
}
export function zaproszenieMistrzostw(Z){
  const S = chwila(Z), link = location.origin + adresKonkursu(Z.id), w = S.lista[0];
  if(!w || fazaMistrzostw(S) === "koniec") return link;
  return `Zapraszamy na zawody „${Z.nazwa}” ligi ${ligaOf(Z.liga).nazwa}: walki 1 na 1 na zadania, z barażami jak w judo.\n\nTermin: ${zakres(S)}, pierwsza walka ${kiedyWalka(w)}. Startuje ${ile(Z.n, "osoba", "osoby", "osób")}.\n\nTwoje godziny, drabinka i wszystkie walki na żywo: ${link}`;
}
/** Dokumenty, które znikają razem z mistrzostwami: [ref]. kody(id walki) → kolekcja z kodami. */
export async function dokumentyMistrzostw(Z, kody){
  const id = Z.walki.filter(w => !w.brak).map(w => idWalki(Z.id, w.id));
  const w = (await Promise.all(id.flatMap(x => [getDocs(wynikiCol(x)), getDocs(kody(x))]))).flatMap(s => s.docs.map(d => d.ref));
  return [...w, ...id.flatMap(x => [zadaniaRef(x), konkursRef(x)]), mistrzostwaRef(Z.id)];
}

/* ═══ EDYTOR ═══ */

/** A = funkcje z admin.js: { tresc, dymek, zapytaj, ludzie() (null = wczytują się), zadaniaHTML, rysujZadania(), doBazy, ktoRobil, znalezione() (wynik wyszukiwarki), koniec(napis) }.
    Zwraca ed: { mistrz: true, id, liga, zad: { <id walki>: [zadanie] }, zadania (wybranej walki), wejscie(pole), odswiez(), rysujLudzi(), zapisz() } */
export async function edytorMistrzostw(Z, A, ustawEd){
  const t0 = teraz(), jutro = polnoc(t0 + DOBA), weekend = new Date(jutro).getDay() === 0 ? jutro + 6 * DOBA : jutro + (6 - new Date(jutro).getDay()) * DOBA;
  const ed = {
    mistrz: true, id: Z ? Z.id : null, zmiana: false, liga: Z ? Z.liga : "", walka: "", zad: {}, get zadania(){ return this.zad[this.walka] ||= []; }, dodatkowe: Object.freeze([]), max: MAX_ZADAN_WALKI,
    wybrani: new Set(Z ? Z.karty.map(x => x.id) : []), okna: Z && Z.okna.length ? Z.okna.map(o => ({ ...o })) : [0, 1].map(i => ({ od: naZegar(weekend + i * DOBA + H, "10:00"), do: naZegar(weekend + i * DOBA + H, "18:00") })),
    minuty: { ...(Z ? Z.minuty : M.MINUTY) }, tryb: Z ? Z.tryb : "auto", stale: { ...(Z ? Z.stale : {}) }, terminy: Z ? { ...Z.terminy } : {}, bez: [], uzyty: M.TRYBY[0].id, walki: Z ? Z.walki : []
  };
  ustawEd(ed);
  const $ = s => A.tresc.querySelector(s), S0 = Z && chwila(Z, t0), trwaja = !!S0 && S0.lista.some(w => ruszyla(t0, w.termin.od)), zaczeta = id => !!Z && !!Z.terminy[id] && ruszyla(teraz(), Z.terminy[id].od);
  if(Z){
    A.tresc.innerHTML = `<div class="pusto">Ładowanie…</div>`;
    try{ await Promise.all(Z.walki.filter(w => Z.ile[w.id]).map(async w => { ed.zad[w.id] = czysteZadania((await getDoc(zadaniaRef(idWalki(Z.id, w.id)))).data()); })); }
    catch(e){ console.error(e); if(A.ed() === ed) A.tresc.innerHTML = `<div class="pusto">Nie udało się wczytać zadań tych mistrzostw. Odśwież stronę.</div>`; return; }
    if(A.ed() !== ed) return;
  }
  A.tresc.innerHTML = `<form id="edytor" class="mistrz" novalidate>
    <section class="obudowa"><div class="tytul"><div><h1>${Z ? "Edycja mistrzostw" : "Nowe mistrzostwa"}</h1><p class="nota">Walki 1 na 1. Kto przegra z kimś, kto wygra następną walkę, wraca w barażach i walczy o brąz, tak jak w judo.</p></div><a class="btn-ghost" href="#">Wróć do listy</a></div>
      ${trwaja ? `<p class="uwaga">Mistrzostwa już trwają, więc ligi i zawodników nie da się zmienić. Możesz przesunąć walki, które się jeszcze nie zaczęły, i zmienić ich zadania.</p>` : ""}
      <label for="eNazwa">Nazwa</label><input type="text" id="eNazwa" maxlength="80" placeholder="np. Mistrzostwa zimowe" value="${esc(Z ? Z.nazwa : "Mistrzostwa")}">
      <fieldset ${trwaja ? "disabled" : ""}><legend>Liga</legend><div class="ligi" id="ligi">${LIGI.map(l => `<label style="--lk:${l.kolor}"><input type="radio" name="liga" value="${l.id}" ${l.id === ed.liga ? "checked" : ""}><img src="/img/rangi/klawisz-${l.id}.svg" alt=""><b>${l.nazwa}</b><small data-ilu="${l.id}"></small></label>`).join("")}</div></fieldset>
      <label for="eOpis">Opis dla uczestników (nieobowiązkowy)</label><textarea id="eOpis" rows="3" maxlength="600" placeholder="np. Finał skomentujemy na żywo">${esc(Z ? Z.opis : "")}</textarea></section>
    <section class="obudowa"><h2>Zawodnicy</h2><div id="mLudzie"></div></section>
    <section class="obudowa" id="mTerminarz"><h2>Terminarz</h2><div class="mi"></div></section>
    <section class="obudowa" id="mWalki"><h2>Zadania do walk</h2><p class="nota">Wybierz walkę, a potem dodaj jej zadania z listy niżej. Każda walka ma swoje, bo przegrani i widzowie widzą zadania po jej końcu.</p>
      <div class="mi"><div class="am-rozdaj"><label for="mIle">Zadań na walkę</label><input type="number" id="mIle" min="1" max="${MAX_ZADAN_WALKI}" value="3"><button type="button" class="btn-ghost" data-m-rozdaj>Wylosuj do pustych walk</button><p>Losuje z zadań, które pasują do filtrów niżej, i pomija te, które ktoś z ligi już robił.</p></div><div class="am-walki" role="group" aria-label="Walka, której zadania ustawiasz"></div></div></section>
    <div id="mZadania">${A.zadaniaHTML()}</div>
    <div class="zapis obudowa"><button class="btn-primary" id="eZapisz">${Z ? "Zapisz zmiany" : "Utwórz mistrzostwa"}</button><p id="eInfo" role="status" aria-live="polite"></p></div></form>`;

  const zmieniono = () => { ed.zmiana = true; };
  const kandydaci = () => { const l = (A.ludzie() || []).filter(x => x.liga === ed.liga).map(x => x.karta), sa = new Set(l.map(x => x.id)); return [...l, ...(Z && Z.liga === ed.liga ? Z.karty.filter(x => !sa.has(x.id)) : [])].sort((a, b) => b.rating - a.rating); };
  /** Zawodnicy według rozstawienia. */
  const sklad = () => trwaja ? Z.karty : kandydaci().filter(x => ed.wybrani.has(x.id));
  const n = () => sklad().length, dobraLiczba = () => n() >= M.MIN_OSOB && n() <= M.MAX_OSOB;
  const minuty = w => ed.minuty[w.id] ?? ed.minuty[w.etap], walka = id => ed.walki.find(w => w.id === id);

  /* ─ kto startuje ─ */
  ed.rysujLudzi = () => {
    for(const el of A.tresc.querySelectorAll("[data-ilu]")) el.textContent = A.ludzie() ? ileOsob(A.ludzie().filter(x => x.liga === el.dataset.ilu).length) : "";
    const el = $("#mLudzie"), l = trwaja ? Z.karty : kandydaci();
    if(!el) return;
    if(!trwaja && !A.ludzie()) el.innerHTML = `<p class="nota">Wczytuję zawodników…</p>`;
    else if(!ed.liga) el.innerHTML = `<p class="nota">Najpierw wybierz ligę.</p>`;
    else if(l.length < M.MIN_OSOB) el.innerHTML = `<p class="blad">W tej lidze ${l.length === 1 ? "jest 1 osoba" : `jest ${ile(l.length, "osoba", "osoby", "osób")}`}, a mistrzostwa potrzebują przynajmniej ${M.MIN_OSOB}.</p>`;
    else{
      const razem = n();
      el.innerHTML = `<p class="${dobraLiczba() ? "nota" : "blad"}">${dobraLiczba() ? `Startuje ${ile(razem, "osoba", "osoby", "osób")}. Rozstawienie według ratingu: dwie najwyższe osoby spotkają się dopiero w finale.` : `Wybrano ${ile(razem, "osobę", "osoby", "osób")}, a mistrzostwa są dla ${M.MIN_OSOB}–${M.MAX_OSOB}.`}</p>
        <ol class="am-ludzie">${l.map(x => { const nr = trwaja ? l.indexOf(x) + 1 : ed.wybrani.has(x.id) ? sklad().findIndex(y => y.id === x.id) + 1 : ""; return `<li><label><input type="checkbox" data-m-osoba="${esc(x.id)}" ${ed.wybrani.has(x.id) ? "checked" : ""} ${trwaja ? "disabled" : ""}><i>${nr}</i><span>${esc(x.nick)}</span><small>${x.rating}</small></label></li>`; }).join("")}</ol>`;
    }
    ustalWalki();
  };
  /* inna liczba osób to inna drabinka, więc terminy układają się od nowa, a zadania zostają przy walkach o tym samym miejscu */
  function ustalWalki(){
    const ilu = dobraLiczba() ? n() : 0;
    if(ed.ilu === ilu) return rysujTerminarz();
    const pierwszy = ed.ilu === undefined && Z && Z.n === ilu;
    ed.ilu = ilu; ed.walki = ilu ? M.drabinka(ilu) : [];
    if(!pierwszy){ ed.stale = {}; uloz(); }
    if(!walka(ed.walka) || !ed.terminy[ed.walka]) ed.walka = (kolejne()[0] || { id: "" }).id;
    rysujTerminarz(); A.rysujZadania();
  }

  /* ─ terminarz: wersja „Lista” ─ */
  const kolejne = () => ed.walki.filter(w => !w.brak && ed.terminy[w.id]).sort((a, b) => ed.terminy[a.id].od - ed.terminy[b.id].od);
  function uloz(){
    if(!ed.walki.length){ ed.terminy = {}; ed.bez = []; return; }
    const stale = { ...ed.stale }, teraz5 = Math.ceil((teraz() + 10 * MIN) / (5 * MIN)) * 5 * MIN;
    for(const w of ed.walki) if(zaczeta(w.id)) stale[w.id] = Z.terminy[w.id].od;
    const okna = ed.okna.map(o => ({ od: Math.max(o.od, teraz5), do: o.do })).filter(o => o.do > o.od).sort((a, b) => a.od - b.od), o = { okna, minuty: ed.minuty, stale };
    const p = ed.tryb === "auto" ? M.dobierzTerminarz(ed.walki, o) : M.ulozTerminarz(ed.walki, { ...o, tryb: M.TRYBY.find(t => t.id === ed.tryb) });
    ed.terminy = p.terminy; ed.bez = p.bez; ed.uzyty = (p.tryb && p.tryb.id) || p.tryb;
  }
  function przenies(id, od){
    const w = walka(id);
    od = Math.round(od / (5 * MIN)) * 5 * MIN;
    ed.stale[id] = od; ed.terminy[id] = { od, do: od + minuty(w) * MIN, etap: w.etap };
    ed.bez = ed.bez.filter(x => x !== id);
    zmieniono(); rysujTerminarz();
  }
  function opisSkladu(w, nazwa){
    const l = sklad(), z = q => q.r ? q.r <= l.length ? esc(l[q.r - 1].nick) : "" : "", [a, b] = [z(w.a), z(w.b)];
    if(a && b) return `${a} – ${b}`;
    if(a || b) return `${a || b} – zwycięzca`;
    return w.tor === "baraz" ? "skład z baraży" : `zwycięzcy walk: ${[w.a, w.b].map(q => nazwa(walka(q.z))).join(" i ")}`;
  }
  function rysujTerminarz(){
    const el = $("#mTerminarz .mi");
    if(!el) return;
    if(!ed.walki.length){ el.innerHTML = `<p class="nota">Terminarz ułoży się sam, gdy wybierzesz zawodników.</p>`; return rysujWalki(); }
    const akt = el.contains(document.activeElement) ? document.activeElement.dataset.f : "", nazwa = nazwyWalk(ed.walki), etapy = [...new Set(ed.walki.filter(w => !w.brak).map(w => w.etap))], NAZWY = { "1/16": "1/16 finału", "1/8": "1/8 finału", "1/4": "Ćwierćfinały", "1/2": "Półfinały", baraz: "Baraże", braz: "O brąz", final: "Finał" };
    const l = kolejne(), kon = M.konflikty(ed.walki, ed.terminy), kolejnosc = kon.filter(x => x.typ === "kolejnosc"), nakladki = kon.filter(x => x.typ === "zakladka"), zle = new Set(kolejnosc.map(x => x.id)), o = l.length && M.ocenTerminarz(ed.terminy), przypiete = Object.keys(ed.stale).length, tryb = M.TRYBY.find(t => t.id === ed.uzyty) || M.TRYBY[0];
    const D = [...new Set([...ed.okna.map(o => polnoc(o.od)), ...l.map(w => polnoc(ed.terminy[w.id].od))])].sort((a, b) => a - b);
    el.innerHTML = `<div class="m-panel ad"><div class="ad-ust"><fieldset><legend>Kiedy wolno walczyć</legend>${ed.okna.map((o, i) => `<div class="ad-okno"><input type="date" data-m-okno="${i}" data-c="d" data-f="o${i}d" value="${dataPola(o.od)}" aria-label="Dzień ${i + 1}"><input type="time" step="300" data-m-okno="${i}" data-c="od" data-f="o${i}od" value="${godzPola(o.od)}" aria-label="Od"><span>do</span><input type="time" step="300" data-m-okno="${i}" data-c="do" data-f="o${i}do" value="${godzPola(o.do)}" aria-label="Do">${ed.okna.length > 1 ? `<button type="button" data-m-usun="${i}" aria-label="Usuń dzień ${i + 1}">×</button>` : ""}</div>`).join("")}<button type="button" data-m-dodaj>Dodaj dzień</button></fieldset>
      <fieldset><legend>Długość walk w minutach</legend><div class="ad-min">${etapy.map(e => `<label><span>${NAZWY[e]}</span><input type="number" min="5" max="240" step="5" data-m-etap="${e}" data-f="e${e}" value="${ed.minuty[e]}"></label>`).join("")}</div></fieldset>
      <fieldset><legend>Jak układać</legend><div class="ad-tryb" role="radiogroup" aria-label="Jak układać">${[{ id: "auto", nazwa: "Automatycznie" }, ...M.TRYBY].map(t => `<button type="button" role="radio" aria-checked="${ed.tryb === t.id}" data-m-tryb="${t.id}" data-f="t${t.id}">${t.nazwa}</button>`).join("")}</div><p>${ed.tryb === "auto" ? `Wybrany układ: ${tryb.nazwa.toLowerCase()}. ` : ""}${tryb.opis}</p></fieldset></div>
      ${o ? `<div class="ad-pod"><p><b>${o.wCalosci} z ${o.walk}</b> walk da się obejrzeć w całości</p><p><b>${o.naraz}</b> ${o.naraz === 1 ? "walka naraz" : "walki naraz"}</p><p><b>${krotkiDzien(o.do)}, ${godzina(o.do)}</b> koniec</p><p class="ad-gz">${przypiete ? `<button type="button" data-m-puste>Odepnij wszystkie (${przypiete})</button>` : ""}<button type="button" class="glowny" data-m-uloz>Ułóż ponownie</button></p></div>` : ""}
      ${ed.bez.length ? `<p class="ad-blad">Bez terminu: ${ile(ed.bez.length, "walka", "walki", "walk")}. Dodaj dzień, wydłuż godziny albo skróć walki.</p>` : ""}${kolejnosc.map(x => `<p class="ad-blad">${nazwa(walka(x.id))} zaczyna się o ${x.min} min za wcześnie: najpierw musi się skończyć ${nazwa(walka(x.z)).toLowerCase()} i zawodnik musi mieć 20 min przerwy.</p>`).join("")}
      <ol class="al">${l.map(w => {
        const t = ed.terminy[w.id], z = nakladki.filter(x => x.id === w.id || x.z === w.id), st = zaczeta(w.id) ? "disabled" : "";
        return `<li class="${zle.has(w.id) ? "zle" : ""}"><div><b>${nazwa(w)}</b><small>${opisSkladu(w, nazwa)}</small></div><label><span>Dzień</span><select data-m-dzien="${w.id}" data-f="d${w.id}" ${st}>${D.map(q => `<option value="${q}"${q === polnoc(t.od) ? " selected" : ""}>${krotkiDzien(q)}</option>`).join("")}</select></label><label><span>Start</span><input type="time" step="300" data-m-start="${w.id}" data-f="s${w.id}" value="${godzPola(t.od)}" ${st}></label><label><span>Minuty</span><input type="number" min="5" max="240" step="5" data-m-min="${w.id}" data-f="m${w.id}" value="${Math.round((t.do - t.od) / MIN)}" ${st}></label><p>do ${godzina(t.do)}${z.length ? `<small>razem z: ${z.map(x => nazwa(walka(x.id === w.id ? x.z : x.id))).join(", ")}</small>` : ""}</p>${st ? `<p>już się zaczęła</p>` : `<button type="button" data-m-pin="${w.id}" data-f="p${w.id}" aria-pressed="${!!ed.stale[w.id]}">${ed.stale[w.id] ? "Przypięta" : "Przypnij"}</button>`}</li>`; }).join("")}</ol></div>`;
    if(akt) el.querySelector(`[data-f="${CSS.escape(akt)}"]`)?.focus({ preventScroll: true });
    rysujWalki();
  }

  /* ─ która walka dostaje zadania ─ */
  function rysujWalki(){
    const el = $(".am-walki"), nazwa = nazwyWalk(ed.walki), w0 = walka(ed.walka);
    if(!el) return;
    $("#mWalki").hidden = $("#mZadania").hidden = !ed.walki.length;
    el.innerHTML = kolejne().map(w => { const ile = (ed.zad[w.id] || []).length; return `<button type="button" data-m-walka="${w.id}" aria-pressed="${w.id === ed.walka}"><b>${nazwa(w)}</b><small>${krotkiDzien(ed.terminy[w.id].od)}, ${godzina(ed.terminy[w.id].od)}</small><small class="${ile ? "" : "brak"}">${ile ? ileZadan(ile) : "brak zadań"}</small></button>`; }).join("");
    const t = $("#wybrane"), s = $(".szukanie h2");
    if(t && w0){ t.previousElementSibling.textContent = "Zadania: " + nazwa(w0).toLowerCase(); s.textContent = "Dodaj zadania: " + nazwa(w0).toLowerCase(); }
  }
  ed.odswiez = rysujWalki;
  function rozdaj(){
    const ilosc = Math.max(1, Math.min(MAX_ZADAN_WALKI, Math.round(+$("#mIle").value) || 3)), uzyte = new Set(Object.values(ed.zad).flat().map(kluczZadania)), puste = kolejne().filter(w => !(ed.zad[w.id] || []).length && !zaczeta(w.id));
    if(!puste.length) return A.dymek("Każda walka ma już zadania");
    const pula = A.znalezione().filter(z => { const r = A.ktoRobil(z); return !z.proba && !uzyte.has(kluczZadania(z)) && !r.zrobione.length && !r.proby.length; }).map(z => [Math.random(), z]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    let bez = 0;
    for(const w of puste) if(pula.length >= ilosc) ed.zad[w.id] = pula.splice(0, ilosc).sort((a, b) => (a.rating || 0) - (b.rating || 0)).map(z => ({ ...z })); else bez++;
    zmieniono(); rysujWalki(); A.rysujZadania();
    A.dymek(bez ? `Zabrakło zadań dla ${ile(bez, "walki", "walk", "walk")}. Poszerz filtry i wylosuj jeszcze raz.` : "Zadania wylosowane. Możesz je jeszcze zmienić.");
  }

  /* ─ zdarzenia (submit i wyszukiwarkę obsługuje admin.js) ─ */
  const f = $("#edytor");
  f.addEventListener("change", e => {
    const t = e.target, d = t.dataset;
    if(t.name === "liga"){ ed.liga = t.value; ed.wybrani = new Set(kandydaci().slice(0, M.MAX_OSOB).map(x => x.id)); zmieniono(); ed.rysujLudzi(); A.rysujZadania(); }
    else if(d.mOsoba){ if(t.checked) ed.wybrani.add(d.mOsoba); else ed.wybrani.delete(d.mOsoba); zmieniono(); ed.rysujLudzi(); f.querySelector(`[data-m-osoba="${CSS.escape(d.mOsoba)}"]`)?.focus({ preventScroll: true }); }
    else if(d.mOkno && t.value){
      const o = ed.okna[d.mOkno];
      if(d.c === "d"){ const [r, m, dz] = t.value.split("-").map(Number); for(const k of ["od", "do"]){ const x = new Date(o[k]); x.setFullYear(r, m - 1, dz); o[k] = x.getTime(); } }
      else{ o[d.c] = naZegar(o.od, t.value); if(o.do <= o.od) o.do = o.od + H; }
      zmieniono(); uloz(); rysujTerminarz();
    }
    else if(d.mEtap || d.mMin){ ed.minuty[d.mEtap || d.mMin] = Math.max(5, Math.min(240, Math.round(+t.value) || 5)); zmieniono(); uloz(); rysujTerminarz(); }
    else if(d.mDzien){ const t1 = ed.terminy[d.mDzien].od; przenies(d.mDzien, naZegar(+t.value, godzPola(t1))); }
    else if(d.mStart && t.value) przenies(d.mStart, naZegar(ed.terminy[d.mStart].od, t.value));
  });
  f.addEventListener("click", e => {
    const b = e.target.closest("button"), d = b && b.dataset;
    if(!b) return;
    const od_nowa = () => { zmieniono(); uloz(); rysujTerminarz(); };
    if(d.mUsun){ ed.okna.splice(+d.mUsun, 1); od_nowa(); }
    else if("mDodaj" in d){ const o = ed.okna.reduce((a, b) => a.od > b.od ? a : b), dalej = t => { const x = new Date(t); x.setDate(x.getDate() + 1); return x.getTime(); }; ed.okna.push({ od: dalej(o.od), do: dalej(o.do) }); od_nowa(); }
    else if(d.mTryb){ ed.tryb = d.mTryb; od_nowa(); }
    else if("mUloz" in d) od_nowa();
    else if("mPuste" in d){ ed.stale = {}; od_nowa(); }
    else if(d.mPin){ if(ed.stale[d.mPin]) delete ed.stale[d.mPin]; else ed.stale[d.mPin] = ed.terminy[d.mPin].od; zmieniono(); rysujTerminarz(); }
    else if(d.mWalka){ ed.walka = d.mWalka; rysujWalki(); A.rysujZadania(); f.querySelector(`[data-m-walka="${ed.walka}"]`)?.focus({ preventScroll: true }); }
    else if("mRozdaj" in d) rozdaj();
  });

  /* ─ zapis ─ */
  ed.zapisz = async () => {
    const info = (t, zle) => { const el = $("#eInfo"); el.textContent = t; el.className = zle ? "blad" : ""; }, nazwa = $("#eNazwa").value.trim(), t = teraz(), karty = sklad(), l = kolejne(), nazwaW = nazwyWalk(ed.walki);
    if(!nazwa){ $("#eNazwa").focus(); return info("Wpisz nazwę mistrzostw.", true); }
    if(!ed.liga) return info("Wybierz ligę.", true);
    if(!dobraLiczba()) return info(`Wybierz od ${M.MIN_OSOB} do ${M.MAX_OSOB} zawodników.`, true);
    if(!trwaja && Z && Z.karty.some(x => !x)) return info("Odśwież stronę i spróbuj jeszcze raz.", true);
    if(ed.walki.some(w => !w.brak && !ed.terminy[w.id])) return info("Nie każda walka ma termin. Dodaj dzień albo skróć walki.", true);
    if(M.konflikty(ed.walki, ed.terminy).some(x => x.typ === "kolejnosc" && !zaczeta(x.id))) return info("Któraś walka zaczyna się przed końcem poprzedniej tych samych osób. Popraw ją w terminarzu.", true);
    const pozno = l.find(w => !zaczeta(w.id) && ed.terminy[w.id].od < t + 2 * MIN);
    if(pozno) return info(`${nazwaW(pozno)}: ta godzina już minęła. Ustaw późniejszą.`, true);
    if(Object.values(ed.zad).flat().some(z => !z.nazwa.trim())) return info("Jedno z zadań nie ma nazwy.", true);
    const id = ed.id || noweMistrzostwa(nazwa), b = writeBatch(db), ileZ = {}, opis = $("#eOpis").value.trim();
    for(const w of l) ileZ[w.id] = (ed.zad[w.id] || []).length;
    const minutyZ = Object.fromEntries(Object.entries(ed.minuty).filter(([k]) => M.MINUTY[k] || walka(k)));
    const wspolne = { nazwa, opis, okna: ed.okna, minuty: minutyZ, tryb: ed.tryb, stale: ed.stale, terminy: Object.fromEntries(l.map(w => [w.id, { od: ed.terminy[w.id].od, do: ed.terminy[w.id].do }])), ile: ileZ, wersja: t };
    if(trwaja) b.update(mistrzostwaRef(id), wspolne);                       // wyniki i zawodnicy zostają
    else b.set(mistrzostwaRef(id), { ...wspolne, liga: ed.liga, utworzono: Z ? Z.utworzono : t, wyniki: {}, karty: karty.map(x => ({ id: x.id, nick: x.nick, kolor: x.kolor, ramka: x.ramka, liga: x.liga, rating: x.rating, t: x.t || 0, odznaki: x.odznaki, staty: x.staty })) });
    for(const w of l){
      if(zaczeta(w.id)) continue;
      const k = idWalki(id, w.id), x = ed.terminy[w.id], gra = Math.round((x.do - x.od) / MIN);
      b.set(konkursRef(k), { nazwa: `${nazwa}: ${nazwaW(w).toLowerCase()}`, liga: ed.liga, start: x.od - WEJSCIE_MS, prez: WEJSCIE_MS, minuty: gra + M.DOGRYWKA, gra, mistrz: id, walka: w.id, ile: ileZ[w.id], dodatkowe: 0, punktacja: "oi", liczy: "najlepsze", utworzono: t, wersja: t });
      b.set(zadaniaRef(k), { lista: (ed.zad[w.id] || []).map(z => A.doBazy({ ...z, nazwa: z.nazwa.trim() })), dodatkowe: [] });
      b.set(wynikRef(k, SKLAD), { t, karty: karty.map(x => ({ id: x.id })) });
    }
    if(Z) for(const w of Z.walki) if(!w.brak && !ed.terminy[w.id]){ const k = idWalki(id, w.id); b.delete(konkursRef(k)); b.delete(zadaniaRef(k)); b.delete(wynikRef(k, SKLAD)); }
    const przycisk = $("#eZapisz");
    przycisk.disabled = true;
    info("Zapisuję…");
    try{ await b.commit(); }
    catch(e){ console.error(e); przycisk.disabled = false; return info("Nie udało się zapisać mistrzostw. Spróbuj ponownie.", true); }
    const bez = l.filter(w => !ileZ[w.id]).length;
    A.koniec(ed, (Z ? "Zapisano zmiany" : "Mistrzostwa utworzone. Uczestnicy już je widzą.") + (bez ? ` Bez zadań: ${ile(bez, "walka", "walki", "walk")}.` : ""));
  };
  ed.rysujLudzi();
  return ed;
}

/* ═══ WALKI I SĘDZIOWANIE ═══ */

/** Lista walk na żywo: zgłoszenia, przełożenie walki i ręczna zmiana wyniku. Otwarta strona rozlicza też skończone walki. Zwraca { zamknij() }. */
export function widokWalk(id, { tresc, dymek, zapytaj }){
  let S = null;
  const nazwa = w => nazwyWalk(S.walki)(w);
  const P = prowadz(id, { zmiana(s){ S = s; rysuj(); }, blad(e){ console.error(e); tresc.innerHTML = `<div class="pusto">Nie udało się wczytać walk. Odśwież stronę.</div>`; } });
  function rysuj(){
    if(!S){ tresc.innerHTML = `<div class="pusto">Nie ma takich mistrzostw.</div>`; return; }
    if(tresc.contains(document.activeElement) && document.activeElement.matches("input[type=datetime-local]")) return;      // ktoś właśnie wpisuje termin
    const wiersz = w => {
      const k = idWalki(id, w.id), p = w.stan === "trwa" ? przebieg(S, w) : null, znani = w.za && w.zb, start = ruszyla(S.t, w.termin.od);
      const stan = w.kto ? `${w.wynik.pa}:${w.wynik.pb}, wygrywa ${S.nick(w["z" + w.kto])} (${M.SPOSOBY[w.wynik.jak].nazwa.toLowerCase()})` : p ? `${p.a.suma}:${p.b.suma}, ${p.czeka ? "ostatnie rozwiązania się oceniają" : "trwa"}` : S.ile[w.id] ? ileZadan(S.ile[w.id]) : "brak zadań";
      return `<li class="${w.stan === "trwa" ? "trwa" : ""}"><div><b>${nazwa(w)}: ${znani ? esc(S.nick(w.za)) + " – " + esc(S.nick(w.zb)) : "skład jeszcze nieznany"}</b><small>${kiedyWalka(w)} · ${esc(stan)}</small></div>
        <div class="akcje">${start ? `<a class="btn-ghost" href="#zgloszenia=${k}">Zgłoszenia</a>` : ""}${znani && start ? ["a", "b"].map(s => w.kto === s ? "" : `<button type="button" class="btn-ghost" data-wygrywa="${w.id}" data-kto-w="${s}">Wygrywa ${esc(S.nick(w["z" + s]))}</button>`).join("") : ""}${w.kto && w.wynik.reczny ? `<button type="button" class="btn-ghost" data-policz="${w.id}">Policz z punktów</button>` : ""}
          <label class="am-przeloz"><span>Przełóż na</span><input type="datetime-local" step="300" value="${dataPola(w.termin.od)}T${godzPola(w.termin.od)}" data-przeloz-na="${w.id}"></label><button type="button" class="btn-ghost" data-przeloz="${w.id}">Przełóż</button></div></li>`;
    };
    tresc.innerHTML = `<section class="obudowa"><div class="tytul"><div><h1>${esc(S.nazwa)}</h1><p class="nota">Wyniki liczą się same. Tu możesz je zmienić, gdy ktoś miał awarię albo walka była nie w porządku.</p></div><a class="btn-ghost" href="#">Wróć do listy</a></div><ul class="konkursy am-lista">${S.lista.map(wiersz).join("")}</ul></section>`;
  }
  const zapisz = (d, tekst) => setDoc(mistrzostwaRef(id), d, { merge: true }).then(() => dymek(tekst), e => { console.error(e); dymek("Nie udało się zapisać. Spróbuj ponownie."); });
  /* walki, których skład zależy od tej i które już się zaczęły: po zmianie wyniku ich wynik przestaje się liczyć */
  const dalsze = w => S.lista.filter(x => x.stan !== "przed" && M.poprzednie(x).includes(w.id));
  async function klik(e){
    const d = (e.target.closest("button") || { dataset: {} }).dataset, w = S && S.m.get(d.wygrywa || d.policz || d.przeloz);
    if(!w) return;
    if(d.wygrywa){
      const po = dalsze(w), p = przebieg(S, w), ms = w.wynik ? w.wynik.ms : Math.min(teraz() - w.termin.od, w.termin.do - w.termin.od);
      if(!await zapytaj(`Wygrywa ${S.nick(w["z" + d.ktoW])}?`, (po.length ? `Zaczęła się już walka, która zależy od tej (${po.map(nazwa).join(", ").toLowerCase()}). Jeśli zmieni się jej skład, trzeba będzie ją przełożyć i powtórzyć. ` : "") + "Wynik zmieni się od razu u wszystkich.", "Zmień wynik")) return;
      zapisz({ wyniki: { [w.id]: { kto: d.ktoW, jak: "decyzja", ms, pa: p.a.suma, pb: p.b.suma, za: w.za, zb: w.zb, t: teraz(), reczny: true } } }, "Wynik zmieniony");
    }else if(d.policz) zapisz({ wyniki: { [w.id]: deleteField() } }, "Wynik policzy się z punktów za chwilę");
    else{
      const od = new Date(tresc.querySelector(`[data-przeloz-na="${w.id}"]`).value).getTime(), dl = w.termin.do - w.termin.od, start = ruszyla(teraz(), w.termin.od), k = idWalki(id, w.id);
      if(!Number.isFinite(od) || od < teraz() + 2 * MIN) return dymek("Ta godzina już minęła. Wybierz późniejszą.");
      if(!await zapytaj(`Przełożyć: ${nazwa(w).toLowerCase()}?`, `Nowy termin: ${krotkiDzien(od)}, ${godzina(od)}. ` + (start ? "Walka zacznie się od nowa, a jej wynik i zgłoszenia znikną. " : "") + "Późniejszych walk to nie przesuwa.", "Przełóż walkę")) return;
      try{
        const b = writeBatch(db);
        if(start) for(const x of (await getDocs(wynikiCol(k))).docs) if(x.id !== SKLAD) b.delete(x.ref);
        b.set(mistrzostwaRef(id), { terminy: { [w.id]: { od, do: od + dl } }, stale: { [w.id]: od }, wyniki: { [w.id]: deleteField() } }, { merge: true });
        b.update(konkursRef(k), { start: od - WEJSCIE_MS, wersja: teraz() });
        await b.commit();
        document.activeElement.blur();
        dymek("Walka przełożona");
      }catch(err){ console.error(err); dymek("Nie udało się przełożyć. Spróbuj ponownie."); }
    }
  }
  tresc.addEventListener("click", klik);
  return { id, zamknij(){ P.zamknij(); tresc.removeEventListener("click", klik); } };
}
