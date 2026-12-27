/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — panel konkursów: wszystkie zgłoszenia jednej rundy i ich kody (liga/admin.html#zgloszenia=<id>)

   Lista odświeża się sama. Skąd jest kod, poznajemy po numerze zgłoszenia:
     s123   Szkopuł, wspólne konto       → /api/liga-szkopul/kod (tylko dla admina)
     t0a…   zadanie T-Olimpians          → kolekcja kodyRundy() z uczniowie.js, zapisuje ją przeglądarka uczestnika (kody.js)
     c123   Codeforces, konto uczestnika → link, bo Codeforces nie oddaje kodów innym stronom
   ══════════════════════════════════════════════════════════════════ */

import { doc, getDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, kodyRundy } from "/progress-app/uczniowie.js";
import { esc, ligaOf } from "/progress-app/baner.js";
import { WERDYKTY, poczatek, koniec, faza, plural, zegarek, godzina, wynikiCol, wczytajZadania, rozdzielWyniki, zgloszenia } from "/liga/konkursy.js";

const $ = s => document.querySelector(s);

/** Wszystkie zgłoszenia od najnowszego: [{ nr, k, t, w, p, kto, nick }], w = "" oznacza, że wyniku jeszcze nie ma. */
export function wszystkieZgloszenia(k, wyniki){
  const l = [];
  for(const [kto, d] of wyniki){
    const nick = String(d.nick || "").trim().slice(0, 20) || "Uczeń", ocenione = zgloszenia(k, d), jest = new Set(ocenione.map(s => s.nr));
    for(const s of ocenione) l.push({ ...s, kto, nick });
    for(const [nr, c] of Object.entries(d.czeka && typeof d.czeka === "object" ? d.czeka : {}))
      if(!jest.has(nr) && c && typeof c.k === "string" && c.t >= poczatek(k) && c.t < koniec(k)) l.push({ nr, k: c.k, t: c.t, w: "", p: 0, kto, nick });
  }
  return l.sort((a, b) => b.t - a.t);
}

const SLOWA = "alignas|auto|bool|break|case|catch|char|class|const|constexpr|continue|default|delete|do|double|else|enum|explicit|extern|false|float|for|friend|goto|if|inline|int|long|namespace|new|nullptr|operator|private|protected|public|return|short|signed|sizeof|static|struct|switch|template|this|throw|true|try|typedef|typename|union|unsigned|using|virtual|void|while";
const CZESCI = new RegExp(String.raw`(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*#[^\n]*)|\b(${SLOWA})\b|\b(\d[\w.]*)`, "gm");
/** Kod C++ jako HTML z kolorami. */
export function kolory(kod){
  let html = "", od = 0;
  for(const m of kod.matchAll(CZESCI)){
    html += esc(kod.slice(od, m.index)) + `<i class="${["", "km", "na", "pr", "sl", "li"][m.slice(1).findIndex(Boolean) + 1]}">${esc(m[0])}</i>`;
    od = m.index + m[0].length;
  }
  return html + esc(kod.slice(od));
}

/** Otwiera widok w elemencie tresc. konkurs() = bieżący konkurs z bazy, imie(id karty) = imię ucznia albo "". */
export function otworzZgloszenia(tresc, { panel, konkurs, imie, dymek }){
  const id = konkurs().id, kody = new Map(), okno = $("#kodOkno");       // kody: nr → { kod } | { trwa } | { blad, ponow } | { link }
  let wyniki = null, zadania = [], filtr = { kto: "", z: "" }, otwarte = "", ostatnie = "";

  const zad = k => zadania.find(z => z.k === k), nazwaZad = k => { const z = zad(k); return z ? z.lit + ". " + z.nazwa : "Zadanie usunięte z rundy"; };
  const wszystkie = () => wszystkieZgloszenia(konkurs(), wyniki), pasuje = s => (!filtr.kto || s.kto === filtr.kto) && (!filtr.z || s.k === filtr.z);
  const wynik = s => !s.w ? `<em>Czeka na ocenę</em>` : `<em class="${s.w === "OK" ? "ok" : s.p && konkurs().punktacja === "oi" ? "cz" : "zle"}">${WERDYKTY[s.w]}</em>`;
  const pkt = s => s.w && s.w !== "CE" && konkurs().punktacja === "oi" ? s.p + " pkt" : "";

  function rysuj(){
    const k = konkurs();
    if(!$("#zgLista")) tresc.innerHTML = `<section class="obudowa zgloszenia"><div class="tytul"><div><h1>Zgłoszenia</h1><p class="nota">${esc(k.nazwa)}, liga ${ligaOf(k.liga).nazwa}</p></div><a class="btn-ghost" href="#">Wróć do listy</a></div>
      <div class="zg-filtry"><label>Uczestnik<select id="zgKto"></select></label><label>Zadanie<select id="zgZad"></select></label><p id="zgIle" role="status"></p></div><div id="zgLista"><div class="pusto">Ładowanie…</div></div></section>`;
    if(!wyniki) return;
    const w = wszystkie(), l = w.filter(pasuje), osoby = new Map(w.map(s => [s.kto, s.nick]));
    const opcje = (el, puste, o, jest) => { const html = `<option value="">${puste}</option>` + o.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join(""); if(el.dataset.html !== html){ el.innerHTML = el.dataset.html = html; el.value = jest; } };
    opcje($("#zgKto"), "Wszyscy", [...osoby].sort((a, b) => a[1].localeCompare(b[1], "pl")).map(([v, n]) => [v, imie(v) ? `${n} (${imie(v)})` : n]), filtr.kto);
    opcje($("#zgZad"), "Wszystkie", zadania.map(z => [z.k, nazwaZad(z.k)]), filtr.z);
    const ile = l.length + " " + plural(l.length, "zgłoszenie", "zgłoszenia", "zgłoszeń");
    if($("#zgIle").textContent !== ile) $("#zgIle").textContent = ile;
    const html = l.length ? `<ul class="zg-lista">${l.map(s => `<li><button type="button" data-kod="${esc(s.nr)}" aria-haspopup="dialog"><time>${godzina(s.t)}<small>${zegarek(s.t - poczatek(k))}</small></time><b>${esc(s.nick)}${imie(s.kto) ? `<small>${esc(imie(s.kto))}</small>` : ""}</b><span>${esc(nazwaZad(s.k))}</span>${wynik(s)}<strong>${pkt(s)}</strong></button></li>`).join("")}</ul>`
      : `<div class="pusto">${w.length ? "Nie ma takich zgłoszeń." : faza(k) === "koniec" ? "W tej rundzie nikt nic nie wysłał." : "Nikt jeszcze nic nie wysłał. Nowe zgłoszenia pokażą się tu same."}</div>`;
    if(html !== ostatnie){
      const mial = document.activeElement && document.activeElement.dataset.kod;
      $("#zgLista").innerHTML = ostatnie = html;
      if(mial){ const b = $(`#zgLista [data-kod="${CSS.escape(mial)}"]`); if(b) b.focus({ preventScroll: true }); }
    }
    if(otwarte) rysujOkno();
  }

  /* ─ okno z kodem ─ */
  async function wczytaj(s){
    const ustaw = x => { kody.set(s.nr, x); if(otwarte === s.nr) rysujOkno(); };
    if(s.nr[0] === "c") return ustaw({ link: `https://codeforces.com/contest/${encodeURIComponent(s.k.slice(3).split("/")[0])}/submission/${encodeURIComponent(s.nr.slice(1))}` });
    ustaw({ trwa: true });
    try{
      if(s.nr[0] === "s"){
        const r = await fetch("/api/liga-szkopul/kod", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ panel, nr: [+s.nr.slice(1)] }) }), d = await r.json().catch(() => ({}));
        return ustaw(r.ok && typeof d.kod === "string" ? { kod: d.kod } : { blad: d.error || "Szkopuł nie oddał kodu. Spróbuj za chwilę.", ponow: true });
      }
      const d = (await getDoc(doc(db, kodyRundy(panel, id), s.nr))).data();
      ustaw(d && d.kto === s.kto && typeof d.kod === "string" ? { kod: d.kod } : { blad: "Nie mamy kodu tego zgłoszenia. Kody zadań T-Olimpians zapisują się dopiero, odkąd uczestnik ma odświeżoną stronę.", ponow: true });
    }catch(e){ console.error("Kod:", e); ustaw({ blad: "Nie udało się pobrać kodu. Sprawdź internet.", ponow: true }); }
  }
  function rysujOkno(){
    const l = wszystkie(), s = l.find(x => x.nr === otwarte);
    if(!s) return okno.close();
    const widoczne = l.filter(x => pasuje(x) || x === s), i = widoczne.indexOf(s), x = kody.get(s.nr) || { trwa: true };
    $("#kodTytul").textContent = nazwaZad(s.k);
    $("#kodOpis").innerHTML = `<b>${esc(s.nick)}${imie(s.kto) ? ` (${esc(imie(s.kto))})` : ""}</b><span>${godzina(s.t)}, ${zegarek(s.t - poczatek(konkurs()))} od startu</span>${wynik(s)}<strong>${pkt(s)}</strong>`;
    $("#kodNowsze").disabled = i <= 0; $("#kodStarsze").disabled = i >= widoczne.length - 1;
    $("#kodNowsze").dataset.kod = i > 0 ? widoczne[i - 1].nr : ""; $("#kodStarsze").dataset.kod = i < widoczne.length - 1 ? widoczne[i + 1].nr : "";
    $("#kodKopiuj").hidden = x.kod === undefined;
    const pole = $("#kodTresc"), stan = s.nr + (x.kod !== undefined ? "kod" : x.link ? "link" : x.blad || "trwa");
    if(pole.dataset.stan === stan) return;                    // nowe zgłoszenie na liście nie może przewinąć czytanego kodu na górę
    pole.dataset.stan = stan;
    const kod = (x.kod || "").trimEnd();
    pole.innerHTML = x.kod !== undefined ? `<div class="kod-pole" tabindex="0"><pre aria-hidden="true">${kod.split("\n").map((_, i) => i + 1).join("\n")}</pre><pre><code>${kolory(kod)}</code></pre></div>`
      : x.link ? `<p>To zgłoszenie jest na Codeforces. <a href="${esc(x.link)}" target="_blank" rel="noopener">Otwórz kod na Codeforces</a></p>`
      : x.blad ? `<p>${esc(x.blad)}</p>${x.ponow ? `<button type="button" class="btn-ghost" data-ponow>Spróbuj ponownie</button>` : ""}` : `<p>Wczytuję kod…</p>`;
  }
  function pokaz(nr){
    const s = wszystkie().find(x => x.nr === nr);
    if(!s) return;
    otwarte = nr;
    const x = kody.get(nr);
    if(!x || x.blad) wczytaj(s);
    rysujOkno();
    if(!okno.open) okno.showModal();
  }
  const klikOkna = async e => {
    const b = e.target.closest("button");
    if(!b) return;
    if(b.dataset.kod) pokaz(b.dataset.kod);
    else if("ponow" in b.dataset) pokaz(otwarte);
    else if(b.id === "kodZamknij") okno.close();
    else if(b.id === "kodKopiuj"){ try{ await navigator.clipboard.writeText(kody.get(otwarte).kod); dymek("Kod skopiowany"); }catch(err){ dymek("Nie udało się skopiować"); } }
  };
  const zamknieto = () => { const b = $(`#zgLista [data-kod="${CSS.escape(otwarte)}"]`); otwarte = ""; if(b) b.focus({ preventScroll: true }); };
  const klikListy = e => { const b = e.target.closest("#zgLista [data-kod]"); if(b) pokaz(b.dataset.kod); };
  const zmiana = e => { if(e.target.id === "zgKto") filtr.kto = e.target.value; else if(e.target.id === "zgZad") filtr.z = e.target.value; else return; rysuj(); };
  okno.addEventListener("click", klikOkna); okno.addEventListener("close", zamknieto);
  tresc.addEventListener("click", klikListy); tresc.addEventListener("change", zmiana);

  tresc.innerHTML = "";
  rysuj();
  const blad = e => { console.error("Zgłoszenia:", e); if(wyniki) dymek("Połączenie z bazą przerwane. Odśwież stronę."); else $("#zgLista").innerHTML = `<div class="pusto">Nie udało się wczytać zgłoszeń. Odśwież stronę.</div>`; };
  let odlacz = () => {}, zamkniete = false;
  wczytajZadania(id).then(z => {
    if(zamkniete) return;
    zadania = z;
    odlacz = onSnapshot(wynikiCol(id), s => { wyniki = rozdzielWyniki(s.docs).wyniki; rysuj(); }, blad);
  }).catch(blad);
  return {
    rysuj,
    zamknij(){
      zamkniete = true; odlacz();
      if(okno.open) okno.close();
      okno.removeEventListener("click", klikOkna); okno.removeEventListener("close", zamknieto);
      tresc.removeEventListener("click", klikListy); tresc.removeEventListener("change", zmiana);
    }
  };
}
