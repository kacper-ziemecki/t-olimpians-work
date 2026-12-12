/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — strona konkursu ligi: sam HTML (logika w strona.js, wygląd w strona.css)

   s = stan(f) ze strona.js. ruchome(s) = części, które zmieniają się na żywo: { id elementu: HTML }, konkurs(s, zakładki, ruchome(s)) = całość.
   ══════════════════════════════════════════════════════════════════ */

import { esc, ligaOf, odznakaOf, odznakaUrl, nazwaHTML, trojkaHTML } from "/progress-app/baner.js";
import {
  faza, poczatek, koniec, adresKonkursu, PUNKTACJE, WERDYKTY, zaZadanie, plural, ileZadan, ileOsob, ileTrwa, zegarek, zaIle, kiedy
} from "/liga/konkursy.js";

const ranga = (l, alt = "") => `<img src="/img/rangi/klawisz-${esc(l)}.svg" alt="${alt}">`;
const pusto = t => `<div class="pusto">${t}</div>`;

/* ─ poza konkursem ─ */

export const komunikat = (tytul, opis, url, napis) => `<section class="obudowa komunikat"><h1>${tytul}</h1><p>${opis}</p>${url ? `<a class="btn-primary" href="${url}">${napis}</a>` : ""}</section>`;

export const logowanie = (blad = "") => `<section class="obudowa komunikat"><h1>Wpisz swój hasz</h1>
  <p>Ten sam, którym wchodzisz na <a href="/progress-app/">listę postępów</a>.</p>
  <form id="hasz" novalidate><input type="text" name="h" placeholder="xxxx-xxxx-xxxx-xxxx" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Hasz ucznia">
    <label class="ptaszek"><input type="checkbox" name="pamietaj" checked> Zapamiętaj mnie na tym urządzeniu</label>
    <button class="btn-primary">Wejdź</button>${blad ? `<p class="blad" role="alert">${esc(blad)}</p>` : ""}</form></section>`;

export function lista(liga, konkursy, t){
  const l = ligaOf(liga), jest = f => konkursy.filter(k => f(faza(k, t))).sort((a, b) => a.start - b.start);
  const grupa = (tytul, x) => x.length ? `<h2>${tytul}</h2><ul class="lista">${x.map(k => {
    const f = faza(k, t);
    return `<li><a href="${adresKonkursu(k.id)}" class="${f === "przed" || f === "koniec" ? f : "trwa"}"><div><b>${esc(k.nazwa)}</b>
      <small>${esc([kiedy(k.start), ileTrwa(k.minuty), k.ile ? ileZadan(k.ile) : ""].filter(Boolean).join(" · "))}</small></div>
      <span>${f === "przed" ? zaIle(k.start - t) : f === "koniec" ? "Wyniki" : "Trwa"}</span></a></li>`;
  }).join("")}</ul>` : "";
  return `<section class="obudowa"><div class="naglowek">${ranga(l.id)}<div><h1>Konkursy ligi ${l.nazwa}</h1><p>Startuje cała liga, bez zapisów.</p></div></div>
    ${konkursy.length ? grupa("Teraz", jest(f => f !== "przed" && f !== "koniec")) + grupa("Nadchodzące", jest(f => f === "przed")) + grupa("Zakończone", jest(f => f === "koniec").reverse())
      : pusto("Nie ma jeszcze żadnego konkursu tej ligi.")}</section>`;
}

/* ─ konkurs ─ */

const szczegoly = k => esc(["Liga " + ligaOf(k.liga).nazwa, k.ile ? ileZadan(k.ile) : "", ileTrwa(k.minuty), k.punktacja === "icpc" ? "zasady ICPC" : "0–100 punktów za zadanie"].filter(Boolean).join(" · "));
const glowka = k => `<div class="naglowek">${ranga(k.liga, "Liga " + ligaOf(k.liga).nazwa)}<div><h1>${esc(k.nazwa)}</h1><p>${szczegoly(k)}</p></div></div>`;
const gosc = s => !s.ja ? `<p class="nota">Oglądasz jako admin.</p>` : s.moge ? ""
  : `<p class="nota">To konkurs ligi ${ligaOf(s.k.liga).nazwa}, ${s.ja.liga ? "a Ty jesteś w lidze " + ligaOf(s.ja.liga).nazwa : "a Ty nie masz jeszcze wybranej ligi"}. Możesz oglądać, ale nie startujesz.</p>`;

export function konkurs(s, zakladki, r){
  const { k, f } = s;
  if(f === "przed") return `<section class="obudowa">${glowka(k)}
      <div class="odliczanie" id="odliczanie" role="timer"></div>
      <p class="kiedy">Start: <b>${esc(kiedy(k.start))}</b></p>${gosc(s)}
      ${k.opis ? `<p class="opis">${esc(k.opis)}</p>` : ""}
      <ul class="zasady"><li>Zaczynamy od prezentacji wszystkich uczestników, baner po banerze. Zadania odsłonią się zaraz po niej.</li><li>Podczas prezentacji gra muzyka. Kliknij wcześniej gdziekolwiek na tej stronie, bo inaczej przeglądarka może ją zablokować.</li><li>${PUNKTACJE[k.punktacja].opis}</li></ul></section>
    <section class="obudowa"><div class="tytul"><h2>Uczestnicy</h2>${s.moge ? `<a class="btn-ghost" href="/progress-app/">Edytuj swój baner</a>` : ""}</div><div id="uczestnicy">${r.uczestnicy}</div></section>`;
  if(f === "sklad" || f === "prezentacja") return `<section class="obudowa">${glowka(k)}${gosc(s)}
      ${pusto(f === "prezentacja" ? `Trwa prezentacja uczestników. Zadania za <b data-zegar></b>` : s.moge ? "Zaczynamy…" : "Konkurs ruszy, gdy wejdzie pierwszy uczestnik.")}</section>`;

  const po = f === "koniec", N = { zadania: "Zadania", ranking: po ? "Wyniki" : "Ranking", uczestnicy: "Uczestnicy" };
  return `<section class="obudowa pulpit"><div class="gora">${glowka(k)}
      ${po ? `<div class="czas"><small>Koniec</small><b>${esc(new Date(koniec(k)).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</b></div>`
        : `<div class="czas"><small>Zostało</small><b data-zegar role="timer"></b><i><s data-postep></s></i></div>`}</div>
      ${po ? "" : gosc(s)}
      <div class="zakladki" role="tablist">${zakladki.map(z => `<button type="button" role="tab" aria-selected="${z === s.zakladka}" data-zak="${z}">${N[z]}</button>`).join("")}</div></section>
    ${s.zakladka === "uczestnicy" ? `<section class="obudowa"><div id="uczestnicy">${r.uczestnicy}</div></section>`
      : s.zakladka === "ranking" ? `${po ? `<div id="podium">${r.podium}</div>` : ""}<section class="obudowa"><div id="ranking">${r.ranking}</div></section>`
      : s.bladZadan ? `<section class="obudowa"><p class="blad">${esc(s.bladZadan)}</p></section>`
      : !s.zadania ? `<section class="obudowa">${pusto("Ładowanie…")}</section>`
      : !s.zadania.length ? `<section class="obudowa">${pusto("Ten konkurs nie ma jeszcze zadań.")}</section>`
      : `<div class="litery" id="litery" role="tablist" aria-label="Zadania">${r.litery}</div>${zadanie(s, r)}`}`;
}

export function ruchome(s){
  const r = {};
  if(s.f === "przed" || s.zakladka === "uczestnicy") r.uczestnicy = uczestnicy(s);
  if(s.f === "trwa" || s.f === "koniec"){
    if(s.zakladka === "ranking"){ r.ranking = ranking(s); if(s.f === "koniec") r.podium = podium(s); }
    if(s.zakladka === "zadania"){ r.litery = litery(s); r.moje = moje(s); }
  }
  return r;
}

/* odliczanie: każda cyfra to klawisz, który wciska się, gdy się zmienia */
export function odliczaj(el, ms){
  if(!el) return;
  const s = Math.max(0, Math.ceil(ms / 1000)), dw = x => String(x).padStart(2, "0");
  const pola = [["dni", Math.floor(s / 86400)], ["godz.", Math.floor(s / 3600) % 24], ["min", Math.floor(s / 60) % 60], ["s", s % 60]].map(([n, v]) => [n, dw(v)]);
  if(pola[0][1] === "00") pola.shift();
  const napis = pola.map(x => x[1]).join(""), bylo = el.dataset.cyfry || "";
  if(napis === bylo) return;
  el.dataset.cyfry = napis;
  if(napis.length !== bylo.length)
    el.innerHTML = pola.map(([n, v]) => `<div><span>${[...v].map(c => `<b>${c}</b>`).join("")}</span><small>${n}</small></div>`).join("");
  else el.querySelectorAll("b").forEach((b, i) => {
    if(napis[i] === bylo[i]) return;
    b.textContent = napis[i];
    b.classList.remove("klik"); void b.offsetWidth; b.classList.add("klik");
  });
}

function uczestnicy({ k, ja, ludzie, kartySa }){
  if(!kartySa) return pusto("Ładowanie…");
  if(!ludzie.length) return pusto("W tej lidze nie ma jeszcze nikogo.");
  const to = x => !!ja && x.id === ja.idK;
  return `<p class="ilu">${ileOsob(ludzie.length)}</p><ol class="ludzie">${ludzie.map(x => `<li class="${to(x) ? "ja" : ""}">
    <span class="foto">${x.baner ? `<img src="${x.baner}" alt="">` : `<span class="ranga">${ranga(x.liga || k.liga)}</span>`}</span>
    <div class="kto"><b>${esc(x.nick)}${to(x) ? `<em>Ty</em>` : ""}</b><small>${x.miejsce ? "#" + x.miejsce + " · " : ""}rating ${x.rating}</small></div>
    <span class="odz">${x.odznaki.map(o => `<img src="${odznakaUrl(o)}" alt="${esc(odznakaOf(o).nazwa)}" title="${esc(odznakaOf(o).nazwa)}">`).join("")}</span>
    ${x.staty.length ? `<dl>${x.staty.map(t => `<div><dt>${nazwaHTML(t.n)}</dt><dd>${esc(t.w)}</dd></div>`).join("")}</dl>` : ""}</li>`).join("")}</ol>`;
}

/* podium: banery trzech najlepszych */
function podium(s){
  const p = (s.tabela || []).filter(x => x.suma > 0).slice(0, 3);
  return p.length ? `<section class="podium"><div class="tytul"><h2>Podium</h2><button type="button" class="btn-ghost" data-zakonczenie>Obejrzyj zakończenie</button></div>${trojkaHTML(p, s.ja ? s.ja.idK : "")}</section>` : "";
}

const hm = ms => { const m = Math.floor(ms / 60000); return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); };
/* rating po konkursie: nowa wartość i zmiana; kto nie startował, ma kreskę */
const zmiana = z => z && Number.isFinite(z.po) ? `<b>${z.po}</b><small>${z.po >= z.przed ? "+" : "−"}${Math.abs(z.po - z.przed)}</small>` : "–";
function ranking({ k, ja, zadania, tabela, bladZadan, rating }){
  if(!zadania) return pusto(esc(bladZadan) || "Ładowanie…");
  if(!tabela.length) return pusto("Nikt nie wystartował w tym konkursie.");
  const icpc = k.punktacja === "icpc";
  const pole = p => !p ? "<td></td>" : icpc
    ? `<td class="${p.ok ? "ok" : "zle"}"><b>${p.ok ? "+" + (p.proby || "") : "−" + p.proby}</b>${p.ok ? `<small>${hm(p.t)}</small>` : ""}</td>`
    : `<td class="${p.ok ? "ok" : p.p ? "cz" : "zle"}"><b>${p.p}</b>${p.p ? `<small>${hm(p.t)}</small>` : ""}</td>`;
  return `<div class="tabela"><table><thead><tr><th>#</th><th class="l">Uczestnik</th><th>${icpc ? "Zadania" : "Punkty"}</th><th>${icpc ? "Czas (min)" : "Czas"}</th>${rating ? "<th>Rating</th>" : ""}${zadania.map(z => `<th title="${esc(z.nazwa)}">${z.lit}</th>`).join("")}</tr></thead>
    <tbody>${tabela.map(x => `<tr class="${ja && x.id === ja.idK ? "ja" : ""}"><td>${x.miejsce}</td><th scope="row" class="l"><span>${ranga(x.liga || k.liga)}${esc(x.nick)}</span></th>
      <td class="suma">${x.suma}</td><td>${!x.suma ? "–" : icpc ? Math.round(x.czas / 60000) : hm(x.czas)}</td>${rating ? `<td>${zmiana(rating[x.id])}</td>` : ""}${x.pola.map(pole).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="nota">${PUNKTACJE[k.punktacja].opis}</p>`;
}

/* ─ zadania ─ */

function litery({ k, zadania, wybrane, moje }){
  return (zadania || []).map((z, i) => {
    const w = zaZadanie(k, moje.filter(x => x.k === z.k));
    return `<button type="button" role="tab" aria-selected="${i === wybrane}" data-zad="${i}" class="${!w ? "" : w.ok ? "ok" : w.p && k.punktacja === "oi" ? "cz" : "zle"}"><b>${z.lit}</b><span>${esc(z.nazwa)}</span>${
      w ? `<small>${k.punktacja === "icpc" ? (w.ok ? "zaliczone" : w.proby + " " + plural(w.proby, "próba", "próby", "prób")) : w.p + " pkt"}</small>` : ""}</button>`;
  }).join("");
}

const SKAD = { tol: "T-Olimpians", szkopul: "Szkopuł", cf: "Codeforces" };
const akapity = (t, a) => a.length ? `${t ? `<h3>${t}</h3>` : ""}${a.map(x => `<p>${esc(x)}</p>`).join("")}` : "";

function zadanie(s, r){
  const z = s.zadania[s.wybrane], tol = z.z === "tol";
  const tresc = tol
    ? akapity("", z.tresc) + akapity("Wejście", z.wejscie) + akapity("Wyjście", z.wyjscie)
      + (z.ograniczenia.length ? `<h3>Ograniczenia</h3><ul>${z.ograniczenia.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "")
      + z.przyklady.map((p, i) => `<h3>Przykład${z.przyklady.length > 1 ? " " + (i + 1) : ""}</h3><div class="przyklad">${[["Wejście", p.we], ["Wyjście", p.wy]]
        .map(([n, v]) => `<div><span>${n}<button type="button" data-kopiuj>Kopiuj</button></span><pre>${esc(v)}</pre></div>`).join("")}</div>`).join("")
    : z.z === "szkopul" ? `<div data-szkopul="${esc(z.id)}"></div><p class="nota">Źródło: <a href="${esc(z.url)}" target="_blank" rel="noopener">to zadanie na Szkopule</a></p>`
    : `<p>Treść jest na Codeforces i otworzy się w nowej karcie. Wynik pokaże się tutaj.</p><a class="btn-primary" href="${esc(z.url)}" target="_blank" rel="noopener">Otwórz treść</a>`;
  const prawa = s.f === "koniec"
    ? `<p class="nota">Konkurs się skończył.${tol ? ` To samo zadanie możesz dalej ćwiczyć w <a href="${esc(z.url)}" target="_blank" rel="noopener">zadaniach tematycznych</a>.` : ""}</p>` : wysylanie(s, z);
  return `<div class="zadanie${z.z === "szkopul" ? " szkopul" : ""}"><section class="obudowa tresc"><h2>${z.lit}. ${esc(z.nazwa)}</h2>
      <p class="limity">${esc([z.skad || SKAD[z.z], z.czas && "limit czasu " + z.czas, z.pamiec && "pamięć " + z.pamiec].filter(Boolean).join(" · "))}</p>${tresc}</section>
    <section class="obudowa wyslij">${prawa}<div id="moje">${r.moje}</div></section></div>`;
}
function wysylanie(s, z){
  const edytor = napis => `<label for="kod">Twoje rozwiązanie w C++</label>
    <textarea id="kod" data-k="${esc(z.k)}" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Wklej albo napisz kod">${esc(s.kod(z.k))}</textarea>
    <div class="guziki"><button type="button" class="btn-primary" data-wyslij ${s.sprawdzane ? "disabled" : ""}>${napis}</button><label class="btn-ghost">Z pliku<input type="file" accept=".cpp,.cc,.cxx,.txt" id="plik"></label></div>`;
  if(z.z === "tol") return edytor("Wyślij");
  if(z.z === "cf") return `<form id="cf"><label for="cfLogin">Twój login na Codeforces</label><div class="rzad"><input type="text" id="cfLogin" name="login" value="${esc(s.ja.cf)}" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" required><button class="${s.ja.cf ? "btn-ghost" : "btn-primary"}">Zapisz</button></div></form>
    ${s.ja.cf ? `<p class="nota">Wyślij rozwiązanie z konta ${esc(s.ja.cf)}, a potem wróć tutaj po wynik.</p><div class="guziki"><a class="btn-primary" href="https://codeforces.com/problemset/submit/${esc(z.id)}" target="_blank" rel="noopener">Wyślij na Codeforces</a><button type="button" class="btn-ghost" data-sprawdz>Sprawdź wynik</button></div>` : ""}`;
  if(!s.sesjaSzk) return `<form id="szk"><p class="nota">Zaloguj się do Szkopuła, żeby wysyłać rozwiązania i widzieć wyniki. Hasła nie zapisujemy.</p>
    <label for="szkL">Login na Szkopule</label><input type="text" id="szkL" name="login" autocomplete="username" autocapitalize="off" spellcheck="false" required>
    <label for="szkH">Hasło do Szkopuła</label><input type="password" id="szkH" name="haslo" autocomplete="current-password" required>
    <button class="btn-primary">Zaloguj</button></form>`;
  return edytor("Wyślij na Szkopuł") + `<p class="nota">Możesz też wysłać je prosto na Szkopule. <button type="button" class="link" data-sprawdz>Sprawdź wynik</button></p>`;
}
function moje({ k, zadania, wybrane, moje, status }){
  const z = zadania && zadania[wybrane];
  if(!z) return "";
  const s = status[z.k], l = moje.filter(x => x.k === z.k).reverse();
  return `${s ? `<div class="status ${s.ton}" role="status">${s.ton === "trwa" ? "<i></i>" : ""}<span>${esc(s.tekst)}</span>${s.log ? `<pre>${esc(s.log)}</pre>` : ""}</div>` : ""}
    ${l.length ? `<h3>Zgłoszenia</h3><ul class="zgl">${l.map(x => `<li class="${x.w === "OK" ? "ok" : x.p && k.punktacja === "oi" ? "cz" : "zle"}"><b>${WERDYKTY[x.w]}</b>${
      k.punktacja === "oi" && x.w !== "CE" ? `<span>${x.p} pkt</span>` : ""}<time>${zegarek(x.t - poczatek(k))}</time></li>`).join("")}</ul>` : ""}`;
}
