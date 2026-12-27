/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — strona konkursu ligi: sam HTML (logika w strona.js, wygląd w strona.css)

   Górę strony walki (mistrzostwa) rysuje liga/mistrz/walka.js, a zadanie() jest wspólne.

   s = stan(f) ze strona.js. ruchome(s) = części, które zmieniają się na żywo: { id elementu: HTML }, konkurs(s, zakładki, ruchome(s)) = całość.
   ══════════════════════════════════════════════════════════════════ */

import { esc, ligaOf, odznakaOf, odznakaUrl, nazwaHTML, trojkaHTML } from "/progress-app/baner.js";
import {
  MAX_PREZ, poczatek, koniec, wlasnaNazwa, adresKonkursu, PUNKTACJE, LICZY, WERDYKTY, zaZadanie, plural, ileZadan, ileOsob, ileTrwa, zegarek, kiedy, godzina
} from "/liga/konkursy.js";

const ranga = (l, alt = "") => `<img src="/img/rangi/klawisz-${esc(l)}.svg" alt="${alt}">`;
const pusto = t => `<div class="pusto">${t}</div>`;

/* ─ poza konkursem ─ */

export const komunikat = (tytul, opis, url, napis) => `<section class="obudowa komunikat"><h1>${tytul}</h1><p>${opis}</p>${url ? `<a class="btn-primary" href="${url}">${napis}</a>` : ""}</section>`;

/** k = id konkursu, na który ktoś chce wejść; po założeniu konta wraca właśnie tam. */
export const logowanie = (k, blad = "") => `<section class="obudowa komunikat"><h1>Wejdź na rundę</h1>
  <p>Wpisz swój hasz. Nie masz go? <a href="/liga/?dalej=${encodeURIComponent(k)}#konto">Załóż konto w T-Olimpians League</a>, potrzebny jest nick i konto na Szkopule.</p>
  <form id="hasz" novalidate><input type="text" name="h" placeholder="xxxx-xxxx-xxxx-xxxx" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Twój hasz">
    <label class="ptaszek"><input type="checkbox" name="pamietaj" checked> Zapamiętaj mnie na tym urządzeniu</label>
    <button class="btn-primary">Wejdź</button>${blad ? `<p class="blad" role="alert">${esc(blad)}</p>` : ""}</form></section>`;

/* ─ konkurs ─ */

const SEKRETY = {
  punkty: "W trakcie konkursu zobaczysz tylko wynik testów przykładowych. Punkty poznasz po jego końcu.",
  ranking: "Ranking jest ukryty do końca konkursu."
};
/** Co wolno pokazać o zgłoszeniu, gdy punkty są ukryte. w = { w, test, testy } z testów przykładowych albo null, gdy ich nie znamy. */
export const opisProbny = w => !w || !w.w ? "Wysłane" : w.w === "CE" ? WERDYKTY.CE : w.w === "OK" ? "Testy przykładowe zaliczone"
  : w.testy && w.testy.length > 1 ? `Testy przykładowe: ${w.testy.filter(t => t.w === "OK").length} z ${w.testy.length} zaliczone` : `Testy przykładowe: ${(WERDYKTY[w.w] || "błąd").toLowerCase()}${w.test ? " (test " + w.test + ")" : ""}`;

const szczegoly = k => esc([wlasnaNazwa(k) && k.runda, "Liga " + ligaOf(k.liga).nazwa, k.ile ? ileZadan(k.ile) : "", ileTrwa(k.trwa), k.punktacja === "icpc" ? "zasady ICPC" : "0–\u2060100 punktów za zadanie"].filter(Boolean).join(" · "));
const glowka = k => `<div class="naglowek">${ranga(k.liga, "Liga " + ligaOf(k.liga).nazwa)}<div><h1>${esc(k.nazwa)}</h1><p>${szczegoly(k)}</p></div></div>`;
const gosc = s => !s.ja ? `<p class="nota">Oglądasz jako admin.</p>` : s.moge ? ""
  : `<p class="nota">To konkurs ligi ${ligaOf(s.k.liga).nazwa}, ${s.ja.liga ? "a Ty jesteś w lidze " + ligaOf(s.ja.liga).nazwa : "a Ty nie masz jeszcze wybranej ligi"}. Możesz oglądać, ale nie startujesz. ${mojaCzesc(s) ? `<a href="${adresKonkursu(mojaCzesc(s).id)}">Przejdź do swojej ligi</a>` : `<a href="/liga/#ligi">Zmień ligę</a>`}</p>`;

/* ─ runda łączona: kilka lig, wspólny koniec (laczona.js) ─ */

const mojaCzesc = s => s.ja && s.czesci.find(k => k.liga === s.ja.liga);
/** Ligi rundy łączonej jako plan godzin: od której startuje każda, a koniec wspólny. moj = konkurs z tej strony. */
const planLig = (l, moj = "") => `<ol class="lr-plan">${l.map(k => `<li${k.id === moj ? ` class="ta" aria-current="page"` : ""}><a href="${adresKonkursu(k.id)}">${ranga(k.liga)}<b>${ligaOf(k.liga).nazwa}</b><time>${godzina(k.start)}</time><small>${esc([wlasnaNazwa(k), ileTrwa(k.trwa), k.ile ? ileZadan(k.ile) : ""].filter(Boolean).join(" · "))}</small></a></li>`).join("")}</ol>`;
/** Strona pod linkiem do całej rundy, gdy nie wiadomo, do której ligi kogoś przenieść. */
export const runda = (l, ja) => `<section class="obudowa"><div class="tytul"><h1>${esc(l[0].runda)}</h1></div>
  <p class="nota">${ja ? ja.liga ? `Twoja liga (${ligaOf(ja.liga).nazwa}) nie startuje w tej rundzie. Możesz obejrzeć pozostałe.` : `Nie masz jeszcze wybranej ligi. <a href="/liga/#ligi">Wybierz ligę</a>, a potem wróć tutaj.` : "Oglądasz jako admin. Każda liga ma swój konkurs, a uczestnicy trafiają z tego linku od razu do swojego."}</p>
  ${planLig(l)}<p class="lr-koniec">Wszystkie ligi kończą: <b>${esc(kiedy(koniec(l[0])))}</b></p></section>`;

const ostatnie = k => k.liczy === "ostatnie";      // o zwykłej zasadzie (najlepsze) nie trzeba przypominać

export function konkurs(s, zakladki, r){
  const { k, f } = s;
  if(f === "przed") return `<section class="obudowa">${glowka(k)}
      <div class="odliczanie" id="odliczanie" role="timer"></div>
      <p class="kiedy">Start: <b>${esc(kiedy(k.start))}</b></p>${gosc(s)}
      ${s.czesci.length > 1 ? `${planLig(s.czesci, k.id)}<p class="lr-koniec">Każda liga startuje o swojej godzinie, a wszystkie kończą razem o <b>${godzina(koniec(k))}</b>.</p>` : ""}
      ${k.opis ? `<p class="opis">${esc(k.opis)}</p>` : ""}
      <ul class="zasady"><li>Zaczynamy od prezentacji ${k.grupa ? "wszystkich uczestników rundy, od najłatwiejszej ligi do najtrudniejszej" : s.ludzie.length > MAX_PREZ ? MAX_PREZ + " zawodników z najwyższym ratingiem" : "wszystkich uczestników"}${k.grupa ? "" : ", baner po banerze"}. Zadania odsłonią się zaraz po niej.</li>${k.grupa ? "<li>Po wspólnym końcu zobaczysz wyniki i podium każdej ligi.</li>" : ""}<li>Podczas prezentacji gra muzyka. Kliknij wcześniej gdziekolwiek na tej stronie, bo inaczej przeglądarka może ją zablokować.</li><li>${PUNKTACJE[k.punktacja].opis}</li>${ostatnie(k) ? `<li>${LICZY.ostatnie.opis}</li>` : ""}${k.ukryjPunkty ? `<li>${SEKRETY.punkty}</li>` : ""}${k.ukryjRanking ? `<li>${SEKRETY.ranking}</li>` : ""}</ul></section>
    <section class="obudowa"><div class="tytul"><h2>Uczestnicy</h2>${s.moge ? `<div class="guziki"><a class="btn-ghost" href="/liga/#tlo">Animowane tło</a><a class="btn-ghost" href="${s.ja.otwarte ? "/liga/#baner" : "/progress-app/"}">Edytuj swój baner</a></div>` : ""}</div><div id="uczestnicy">${r.uczestnicy}</div></section>`;
  if(f === "sklad" || f === "prezentacja") return `<section class="obudowa">${glowka(k)}${gosc(s)}
      ${pusto(f === "prezentacja" ? `Trwa prezentacja uczestników. Zadania za <b data-zegar></b>` : s.moge ? "Zaczynamy…" : "Konkurs ruszy, gdy wejdzie pierwszy uczestnik.")}</section>`;

  const po = f === "koniec", N = { zadania: "Zadania", ranking: po ? "Wyniki" : "Ranking", uczestnicy: "Uczestnicy" };
  return `<section class="obudowa pulpit"><div class="gora">${glowka(k)}
      ${po ? `<div class="czas"><small>Koniec</small><b>${esc(new Date(koniec(k)).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</b></div>`
        : `<div class="czas${k.minuty >= 600 ? " dlugi" : ""}"><small>Zostało</small><b data-zegar role="timer"></b><i><s data-postep></s></i></div>`}</div>
      ${po ? "" : gosc(s) + `<div id="powiadomienia">${r.powiadomienia}</div>`}
      ${po && s.czesci.length > 1 ? `<p class="nota lr-inne">Wyniki innych lig: ${s.czesci.filter(x => x.id !== k.id).map(x => `<a href="${adresKonkursu(x.id)}">${ligaOf(x.liga).nazwa}</a>`).join(", ")}</p>` : ""}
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
  if(s.f === "trwa") r.powiadomienia = powiadomienia(s);
  if(s.f === "trwa" || s.f === "koniec"){
    if(s.zakladka === "ranking"){ r.ranking = s.bezRankingu ? pusto(SEKRETY.ranking + " Wyniki i podium pokażą się zaraz po nim.") : ranking(s); if(s.f === "koniec") r.podium = podium(s); }
    if(s.zakladka === "zadania"){ r.litery = litery(s); r.moje = moje(s); }
  }
  return r;
}

/* to, co admin już wysłał: ostatnie widać od razu, wcześniejsze po rozwinięciu */
function powiadomienia({ powiadomienia: l }){
  if(!l.length) return "";
  const wpis = p => `<time>${godzina(p.t)}</time><span>${esc(p.tekst)}</span>`, [ostatnie, ...reszta] = [...l].reverse();
  return `<p>${wpis(ostatnie)}</p>${reszta.length ? `<details><summary>Wcześniejsze powiadomienia (${reszta.length})</summary>${reszta.map(p => `<p>${wpis(p)}</p>`).join("")}</details>` : ""}`;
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

function uczestnicy({ k, f, ja, ludzie, kartySa, ligi }){
  if(!kartySa) return pusto("Ładowanie…");
  if(ligi && ligi.length) return ligi.map(l => `<section class="lr-liga" style="--lk:${l.liga.kolor}"><h3>${ranga(l.liga.id)}${l.liga.nazwa}</h3>${uczestnicy({ k: l.k, f, ja, ludzie: l.karty, kartySa })}</section>`).join("");
  if(!ludzie.length) return pusto(f === "koniec" ? "Nikt nie wystartował w tym konkursie." : "W tej lidze nie ma jeszcze nikogo.");
  const to = x => !!ja && x.id === ja.idK;
  return `<p class="ilu">${ileOsob(ludzie.length)}</p><ol class="ludzie">${ludzie.map(x => `<li class="${to(x) ? "ja" : ""}">
    <span class="foto">${x.baner ? `<img src="${x.baner}" alt="">` : `<span class="ranga">${ranga(x.liga || k.liga)}</span>`}</span>
    <div class="kto"><b>${esc(x.nick)}${to(x) ? `<em>Ty</em>` : ""}</b><small>${x.miejsce ? "#" + x.miejsce + " · " : ""}rating ${x.rating}</small></div>
    <span class="odz">${x.odznaki.map(o => `<img src="${odznakaUrl(o)}" alt="${esc(odznakaOf(o).nazwa)}" title="${esc(odznakaOf(o).nazwa)}">`).join("")}</span>
    ${x.staty.length ? `<dl>${x.staty.map(t => `<div><dt>${nazwaHTML(t.n)}</dt><dd>${esc(t.w)}</dd></div>`).join("")}</dl>` : ""}</li>`).join("")}</ol>`;
}

/* podium: banery trzech najlepszych */
function podium(s){
  const t = s.tabela || [], p = t.filter(x => x.suma > 0).slice(0, 3);
  return t.length ? `<section class="podium"><div class="tytul"><h2>Podium</h2><button type="button" class="btn-ghost" data-zakonczenie>Podsumowanie rundy</button></div>${p.length ? trojkaHTML(p, s.ja ? s.ja.idK : "") : pusto("Nikt nie zdobył punktów.")}</section>` : "";
}

const hm = ms => { const m = Math.floor(ms / 60000); return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); };
/* rating po konkursie: nowa wartość i zmiana; kto nie startował, ma kreskę */
const zmiana = z => z && Number.isFinite(z.po) ? `<b>${z.po}</b><small>${z.po >= z.przed ? "+" : "−"}${Math.abs(z.po - z.przed)}</small>` : "–";
function ranking({ k, f, ja, zadania, kolumny, tabela, bladZadan, rating }){
  if(!zadania) return pusto(esc(bladZadan) || "Ładowanie…");
  if(!tabela.length) return pusto(f === "koniec" ? "Nikt nie wystartował w tym konkursie." : "Nikt jeszcze nie wysłał rozwiązania. Każdy pojawi się tu po swoim pierwszym zgłoszeniu.");
  const icpc = k.punktacja === "icpc";
  const pole = p => !p ? "<td></td>" : icpc
    ? `<td class="${p.ok ? "ok" : "zle"}"><b>${p.ok ? "+" + (p.proby || "") : "−" + p.proby}</b>${p.ok ? `<small>${hm(p.t)}</small>` : ""}</td>`
    : `<td class="${p.ok ? "ok" : p.p ? "cz" : "zle"}"><b>${p.p}</b>${p.p ? `<small>${hm(p.t)}</small>` : ""}</td>`;
  return `<div class="tabela"><table><thead><tr><th>#</th><th class="l">Uczestnik</th><th>${icpc ? "Zadania" : "Punkty"}</th><th>${icpc ? "Czas (min)" : "Czas"}</th>${rating ? "<th>Rating</th>" : ""}${kolumny.map(z => `<th title="${esc(zadania.includes(z) ? z.nazwa : "Zadanie dodatkowe")}">${z.dod ? "+" : ""}${z.lit}</th>`).join("")}</tr></thead>
    <tbody>${tabela.map(x => `<tr class="${ja && x.id === ja.idK ? "ja" : ""}"><td>${x.miejsce}</td><th scope="row" class="l"><span>${ranga(x.liga || k.liga)}${esc(x.nick)}</span></th>
      <td class="suma">${x.suma}</td><td>${!x.suma ? "–" : icpc ? Math.round(x.czas / 60000) : hm(x.czas)}</td>${rating ? `<td>${zmiana(rating[x.id])}</td>` : ""}${x.pola.map(pole).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="nota">${PUNKTACJE[k.punktacja].opis}${ostatnie(k) ? " " + LICZY.ostatnie.opis : ""}${kolumny.some(z => z.dod) ? " Zadania z plusem są dodatkowe: pokazują się temu, kto ma komplet punktów za pozostałe." : ""}</p>`;
}

/* ─ zadania ─ */

function litery({ k, zadania, wybrane, moje, bezPunktow, probne }){
  const dod = z => z.dod ? "<small>dodatkowe</small>" : "";
  return (zadania || []).map((z, i) => {
    const l = moje.filter(x => x.k === z.k), w = zaZadanie(k, l);
    if(bezPunktow){
      const o = l.length ? probne(l[l.length - 1]) : null;
      return `<button type="button" role="tab" aria-selected="${i === wybrane}" data-zad="${i}" class="${o && o.w && o.w !== "OK" ? "zle" : ""}"><b>${z.lit}</b><span>${esc(z.nazwa)}</span>${
        l.length ? `<small>${!o || !o.w ? "wysłane" : o.w === "OK" ? "przykładowe OK" : o.w === "CE" ? "błąd kompilacji" : "przykładowe źle"}</small>` : dod(z)}</button>`;
    }
    return `<button type="button" role="tab" aria-selected="${i === wybrane}" data-zad="${i}" class="${!w ? "" : w.ok ? "ok" : w.p && k.punktacja === "oi" ? "cz" : "zle"}"><b>${z.lit}</b><span>${esc(z.nazwa)}</span>${
      w ? `<small>${k.punktacja === "icpc" ? (w.ok ? "zaliczone" : w.proby + " " + plural(w.proby, "próba", "próby", "prób")) : w.p + " pkt"}</small>` : dod(z)}</button>`;
  }).join("");
}

const SKAD = { tol: "T-Olimpians", szkopul: "Szkopuł", cf: "Codeforces" };
const akapity = (t, a) => a.length ? `${t ? `<h3>${t}</h3>` : ""}${a.map(x => `<p>${esc(x)}</p>`).join("")}` : "";

export function zadanie(s, r){
  const z = s.zadania[s.wybrane], tol = z.z === "tol";
  const tresc = tol
    ? akapity("", z.tresc) + akapity("Wejście", z.wejscie) + akapity("Wyjście", z.wyjscie)
      + (z.ograniczenia.length ? `<h3>Ograniczenia</h3><ul>${z.ograniczenia.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "")
      + z.przyklady.map((p, i) => `<h3>Przykład${z.przyklady.length > 1 ? " " + (i + 1) : ""}</h3><div class="przyklad">${[["Wejście", p.we], ["Wyjście", p.wy]]
        .map(([n, v]) => `<div><span>${n}<button type="button" data-kopiuj>Kopiuj</button></span><pre>${esc(v)}</pre></div>`).join("")}</div>`).join("")
    : z.z === "szkopul" ? `<div data-szkopul="${esc(z.id)}"></div><p class="nota">Źródło: <a href="${esc(z.url)}" target="_blank" rel="noopener">to zadanie na Szkopule</a></p>`
    : `<p>Treść jest na Codeforces i otworzy się w nowej karcie. Wynik pokaże się tutaj.</p><a class="btn-primary" href="${esc(z.url)}" target="_blank" rel="noopener">Otwórz treść</a>`;
  const prawa = s.f === "koniec"
    ? `<p class="nota">${s.k.mistrz ? "Walka się skończyła." : "Konkurs się skończył."}${tol ? ` To samo zadanie możesz dalej ćwiczyć w <a href="${esc(z.url)}" target="_blank" rel="noopener">zadaniach tematycznych</a>.` : ""}</p>${z.z === "szkopul" ? poRundzie(s, z) : ""}` : wysylanie(s, z);
  return `<div class="zadanie${z.z === "szkopul" ? " szkopul" : ""}"><section class="obudowa tresc"><h2>${z.lit}. ${esc(z.nazwa)}</h2>
      <p class="limity">${esc([z.dod && "Zadanie dodatkowe", z.skad || SKAD[z.z], z.czas && "limit czasu " + z.czas, z.pamiec && "pamięć " + z.pamiec].filter(Boolean).join(" · "))}</p>${tresc}</section>
    <section class="obudowa wyslij"><div class="prawa">${prawa}<div id="moje">${r.moje}</div></div></section></div>`;
}
const logowanieSzk = (napis, klasa) => `<form id="szk"><p class="nota">${napis} Hasła nie zapisujemy.</p>
    <label for="szkL">Login na Szkopule</label><input type="text" id="szkL" name="login" autocomplete="username" autocapitalize="off" spellcheck="false" required>
    <label for="szkH">Hasło do Szkopuła</label><input type="password" id="szkH" name="haslo" autocomplete="current-password" required>
    <button class="${klasa}">Zaloguj</button></form>`;
/* co się dzieje z rozwiązaniami, które w trakcie rundy wysłało konto T-Olimpians (oddaj.js) */
function poRundzie(s, z){
  const o = s.oddanie(z.k), nota = t => `<p class="nota">${t}</p>`;
  if(o === "czeka") return s.sesjaSzk ? nota("Twoje najlepsze rozwiązanie zaraz trafi na Twoje konto na Szkopule.")
    : logowanieSzk("Zaloguj się do Szkopuła, a Twoje najlepsze rozwiązania z tej rundy trafią na Twoje konto.", "btn-primary");
  return o === "oddane" ? nota("Twoje najlepsze rozwiązanie jest już wysłane z Twojego konta na Szkopule.")
    : o === "blad" ? nota(`Nie udało się wysłać Twojego najlepszego rozwiązania na Twoje konto. Możesz <a href="${esc(z.url)}" target="_blank" rel="noopener">zrobić to na Szkopule</a>.`) : "";
}
function wysylanie(s, z){
  const edytor = napis => `<label for="kod">Twoje rozwiązanie w C++</label>
    <textarea id="kod" data-k="${esc(z.k)}" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Wklej albo napisz kod">${esc(s.kod(z.k))}</textarea>
    <div class="guziki"><button type="button" class="btn-primary" data-wyslij ${s.sprawdzane ? "disabled" : ""}>${napis}</button><label class="btn-ghost">Z pliku<input type="file" accept=".cpp,.cc,.cxx,.txt" id="plik"></label></div>`;
  const zasada = ostatnie(s.k) ? `<p class="nota">Liczy się ostatnie zgłoszenie, a nie najlepsze.</p>` : "";
  if(z.z === "tol") return edytor("Wyślij") + zasada;
  if(z.z === "cf") return `<form id="cf"><label for="cfLogin">Twój login na Codeforces</label><div class="rzad"><input type="text" id="cfLogin" name="login" value="${esc(s.ja.cf)}" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" required><button class="${s.ja.cf ? "btn-ghost" : "btn-primary"}">Zapisz</button></div></form>
    ${s.ja.cf ? `<p class="nota">Wyślij rozwiązanie z konta ${esc(s.ja.cf)}, a potem wróć tutaj po wynik.</p>${zasada}<div class="guziki"><a class="btn-primary" href="https://codeforces.com/problemset/submit/${esc(z.id)}" target="_blank" rel="noopener">Wyślij na Codeforces</a><button type="button" class="btn-ghost" data-sprawdz>Sprawdź wynik</button></div>` : ""}`;
  return edytor("Wyślij") + zasada + `<p class="nota">Rozwiązania wysyła konto T-Olimpians, a zgłoszenia prosto na Szkopule się nie liczą. ${s.k.mistrz ? "Po walce" : "Po rundzie"} najlepsze trafią na Twoje konto na Szkopule. <button type="button" class="link" data-sprawdz>Sprawdź wynik</button></p>`
    + (s.sesjaSzk ? "" : logowanieSzk(`Na tym urządzeniu nie masz zalogowanego Szkopuła. Możesz wysyłać i bez tego, ale zaloguj się przed końcem ${s.k.mistrz ? "walki" : "rundy"}, żeby rozwiązania trafiły na Twoje konto.`, "btn-ghost"));
}
/* ─ testy przykładowe (testyZadania() w strona.js) ─ */

const WIERSZY = 40, ZNAKOW = 300;       // dłuższy test pokazujemy we fragmencie, najlepiej wokół pierwszej różnicy
const przytnij = (w, inny) => {
  if(w.length <= ZNAKOW) return esc(w);
  let c = 0; if(inny !== undefined) while(c < w.length && w[c] === inny[c]) c++;
  const od = c < ZNAKOW - 40 ? 0 : Math.min(c - 60, w.length - ZNAKOW + 60);
  return (od ? "…" : "") + esc(w.slice(od, od + ZNAKOW)) + (od + ZNAKOW < w.length ? "…" : "");
};
/** Tekst testu do <pre>. nr = wiersz z pierwszą różnicą (-1 = bez), drugi = tekst, z którym porównujemy. */
function doPre(t, nr = -1, drugi = ""){
  const l = t.replace(/\s+$/, "").split("\n"), d = drugi.split("\n"), od = l.length <= WIERSZY || nr < WIERSZY - 5 ? 0 : Math.min(nr - 5, l.length), k = l.length <= WIERSZY ? l.length : od + WIERSZY - 10;
  const w = l.slice(od, k).map((x, i) => od + i === nr ? `<mark>${przytnij(x, d[nr]) || "(pusty wiersz)"}</mark>` : przytnij(x));
  if(nr >= l.length || !t.trim()) w.push(nr >= 0 ? `<mark>(tu wyjście się kończy)</mark>` : "");
  return (od ? `<i>… wiersze 1–${od} pominięte</i>\n` : "") + w.join("\n") + (k < l.length ? `\n<i>… i jeszcze ${l.length - k} ${plural(l.length - k, "wiersz", "wiersze", "wierszy")}</i>` : "");
}
const pole = (napis, klucz, html) => `<div><span>${napis}${klucz ? `<button type="button" data-kopiuj="${klucz}">Kopiuj</button>` : ""}</span><pre tabindex="0">${html}</pre></div>`;
/* jedno zdanie o tym, co zrobił program */
function coZrobil({ test, bieg, wiersz, tresc }){
  if(bieg.wolno) return "Program nie skończył działania. Niżej jest to, co zdążył wypisać.";
  if(bieg.kod) return `Program ${bieg.powod || "zakończył się błędem (kod " + bieg.kod + ")"}.${bieg.wy.trim() ? " Niżej jest to, co zdążył wypisać." : ""}`;
  if(typeof tresc.wy !== "string") return "";
  if(wiersz >= 0) return bieg.wy.trim() ? `Pierwsza różnica jest w wierszu ${wiersz + 1}.` : "Program nic nie wypisał.";
  if(bieg.uciete) return "W pierwszych 32 tysiącach znaków nie ma różnicy, dalszego ciągu nie widzimy.";
  return test.w === "TLE" ? "Odpowiedź jest dobra, ale na Szkopule program działał za długo." : test.w === "MLE" ? "Odpowiedź jest dobra, ale na Szkopule program zużył za dużo pamięci."
    : "Tutaj Twój program odpowiedział dobrze, a na Szkopule nie. Zwykle winna jest zmienna bez wartości początkowej albo wyjście poza tablicę.";
}
function oknoTestu(t){
  const { test, plik, tresc, bieg, wiersz, maly, kod } = t, uwaga = test.uwaga ? `<p class="nota">Sprawdzaczka Szkopuła: ${esc(test.uwaga)}</p>` : "";
  if(plik === undefined) return `<p class="nota">Wczytuję test…</p>`;
  const paczka = plik && plik.paczka ? `<a href="https://szkopul.edu.pl${esc(plik.paczka)}" target="_blank" rel="noopener">paczce z testami na Szkopule</a>` : "";
  if(!tresc) return `<p class="nota">Szkopuł nie udostępnia wejścia i wyjścia tego testu. Jego opis bywa na końcu treści zadania.</p>${uwaga}`;
  const wy = typeof tresc.wy === "string" ? tresc.wy : null, jest = bieg && bieg.stan === "jest" && !bieg.ce, duzy = x => `${x.pocz.split("\n").slice(0, 20).map(w => przytnij(w)).join("\n")}\n<i>… to tylko początek, cały ma ${(x.ile / 1e6).toFixed(1).replace(".", ",")} MB</i>`;
  const moje = jest ? pole("Wyjście Twojego programu", bieg.wy.trim() ? "moje" : "", doPre(bieg.wy, wiersz, wy || "")) : "";
  const stan = !maly ? `<p class="nota">Ten test jest za duży, żeby uruchomić na nim Twój program tutaj. Cały jest w ${paczka}.</p>`
    : !kod && !bieg ? `<p class="nota">Kodu tego zgłoszenia nie ma w tej przeglądarce, więc nie wiemy, co wypisał program.</p>`
    : !bieg || bieg.stan === "trwa" ? `<p class="nota">Uruchamiam Twój program na tym teście…</p>`
    : bieg.stan === "blad" ? `<p class="nota">Nie udało się uruchomić programu. <button type="button" class="link" data-odpal>Spróbuj ponownie</button></p>`
    : bieg.ce ? `<p class="nota">Poza Szkopułem ten program się nie kompiluje, więc nie wiemy, co wypisał.</p><pre class="log">${esc(bieg.ce.slice(0, 1500))}</pre>`
    : `<p class="co">${coZrobil(t)}</p>`;
  const roznia = jest && wiersz >= 0;             // widać różnicę, więc angielski komentarz sprawdzaczki nic nie wnosi
  return `<div class="przyklad">${pole("Wejście", maly ? "we" : "", maly ? doPre(tresc.we) : duzy(tresc.we))}</div>${stan}
    <div class="przyklad">${pole("Oczekiwane wyjście", wy === null ? "" : "wy", wy === null ? duzy(tresc.wy) : doPre(wy, wiersz, jest ? bieg.wy : ""))}${moje}</div>
    ${plik.wiele ? `<p class="nota">W tym zadaniu dobrych odpowiedzi może być kilka, tu jest jedna z nich.</p>` : ""}${roznia ? "" : uwaga}`;
}
function testy(t, k){
  if(!t || t.p && !t.p.testy.length) return "";
  const tytul = `<h3>Testy przykładowe${t.najnowsze ? "" : ` <small>zgłoszenie z ${zegarek(t.t - poczatek(k))}</small>`}</h3>`;
  if(!t.p) return t.ocenione ? tytul + `<p class="nota">Wczytuję wyniki testów…</p>` : "";
  return tytul + `<ul class="testy">${t.p.testy.map(x => {
    const ok = x.w === "OK", otwarty = t.test === x, w = `<b>${esc(x.nazwa)}</b><span>${ok ? "OK" : WERDYKTY[x.w] || "Błąd"}</span><time>${esc(x.czas.replace(/^-\.-- s \//, "limit").replaceAll(".", ","))}</time>`;
    return `<li class="${ok ? "ok" : "zle"}">${ok ? `<div>${w}</div>` : `<button type="button" data-test="${esc(x.nazwa)}" aria-expanded="${otwarty}">${w}</button>`}${otwarty ? `<div class="okno-testu">${oknoTestu(t)}</div>` : ""}</li>`;
  }).join("")}</ul>`;
}

function moje({ k, zadania, wybrane, moje, status, bezPunktow, probne, testy: t }){
  const z = zadania && zadania[wybrane];
  if(!z) return "";
  const s = status[z.k], l = moje.filter(x => x.k === z.k).reverse();
  /* przy zadaniach ze Szkopuła kliknięcie zgłoszenia pokazuje jego testy przykładowe */
  const wiersz = (x, klasa, w) => `<li class="${klasa}">${t && z.z === "szkopul" && x.w !== "CE" && l.length > 1 ? `<button type="button" data-zgl="${esc(x.nr)}" aria-pressed="${t.nr === x.nr}">${w}</button>` : w}</li>`;
  return `${s ? `<div class="status ${s.ton}" role="status">${s.ton === "trwa" ? "<i></i>" : ""}<span>${esc(s.tekst)}</span>${s.log ? `<pre>${esc(s.log)}</pre>` : ""}</div>` : ""}${testy(t, k)}
    ${bezPunktow ? (l.length ? `<h3>Zgłoszenia</h3><ul class="zgl">${l.map(x => { const w = probne(x); return wiersz(x, !w || !w.w ? "" : w.w === "OK" ? "ok" : "zle", `<b>${esc(opisProbny(w))}</b><time>${zegarek(x.t - poczatek(k))}</time>`); }).join("")}</ul>` : "") + `<p class="nota">${SEKRETY.punkty}</p>`
      : l.length ? `<h3>Zgłoszenia</h3><ul class="zgl">${l.map(x => wiersz(x, x.w === "OK" ? "ok" : x.p && k.punktacja === "oi" ? "cz" : "zle", `<b>${WERDYKTY[x.w]}</b>${
      k.punktacja === "oi" && x.w !== "CE" ? `<span>${x.p} pkt</span>` : ""}<time>${zegarek(x.t - poczatek(k))}</time>`)).join("")}</ul>` : ""}`;
}
