/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — panel konkursów ligi (liga/admin.html)

   Wchodzi się tym samym kluczem co do panelu uczniów (progress-app/admin.html); lista uczniów też jest stamtąd.
     #            lista konkursów
     #nowy        nowy konkurs        #kopia=<id>   nowy na wzór starego
     #edytuj=<id> zmiana konkursu     (po starcie nie da się już zmienić ligi ani godziny)
     #laczona     nowa runda łączona: kilka lig naraz, każda z własnymi zadaniami, zasadami i czasem, ale ze wspólnym końcem (admin-laczona.js);
                  #edytuj i #kopia działają też z id takiej rundy („r--…”)
     #rating=<id> rating po konkursie: podgląd zmian, naliczenie i cofnięcie (wzór w liga/rating.js)
     #zgloszenia=<id>  wszystkie zgłoszenia rundy z kodami, na żywo (liga/admin-zgloszenia.js)
     #konta       lista przewinięta do kont gotowych na rundy: banery uczniów i kont otwartych (liga/konto.js), zmiana ligi, blokowanie
   W trakcie rundy przy konkursie jest guzik „Powiadomienie”: wiadomość wyskakuje każdemu, kto ma otwartą stronę rundy (liga/powiadomienia.js).
   Zapisany konkurs sam pokazuje się uczniom tej ligi na liście postępów i w /liga/.
   Zadania dobiera się jak na vjudge: z OIJ i OI (Szkopuł), z zadań T-Olimpians i z Codeforces, także przez wklejenie linku.
   Zadania dodatkowe to osobna, nieobowiązkowa lista: pokazują się w rundzie tylko temu, kto zdobył 100 punktów za każde zwykłe (liga/maks.js).
   Zadania z OI i OIJ filtruje się po etapie, trudności i edycji, a wszystkie listy z trudnością sortuje po niej albo po dacie.
   Zadania z dnia próbnego mają oznaczenie, które widzi tylko admin.
   Przy każdym zadaniu widać, kto już je robił (liga/zrobione.js): Szkopuł, listy postępów i wcześniejsze konkursy. O kontach otwartych wiemy ze Szkopuła i z konkursów.
   ══════════════════════════════════════════════════════════════════ */

import { collection, deleteField, doc, getDoc, getDocs, onSnapshot, runTransaction, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  db, PANEL_ID_RE, PANEL_META_ID, panelIdFromKey, panelCollection, panelMetaRef, savedPanelId, savePanelId, forgetPanelId, ligaCollection, kodyRundy
} from "/progress-app/uczniowie.js";
import { LIGI, ligaOf, esc, karta, czystyProfil, faktyZ, banerHTML, pokazBaner, dopiszKarte, skasujKarty, idKarty, kartyLigiCol, kartaLigiRef, ranking } from "/progress-app/baner.js";
import { MIN_OSOB, czystaHistoria, zeStartem, policzRating } from "/liga/rating.js";
import { kluczZLinku, ktoCoRobil } from "/liga/zrobione.js";
import { kontaCol, kontoRef, przeniesDoLigi } from "/liga/konto.js";
import { LATWOSC, dzialy, krokiTematu, wczytajTol } from "/liga/zadania-tol.js";
import { stanWspolnego } from "/liga/wyniki-zewnetrzne.js";
import { otworzZgloszenia } from "/liga/admin-zgloszenia.js";
import { grupyZ, fazaGrupy, startGrupy, koniecGrupy, wierszGrupy, godzinyLig, ulozPlan, planHTML } from "/liga/admin-laczona.js";
import { idTla, zTlem, zTlami, ozywTla } from "/liga/tla.js";
import { mistrzostwaCol, czysteMistrzostwa, chwila, fazaMistrzostw } from "/liga/mistrz/dane.js";
import { startMistrzostw, wierszMistrzostw, zaproszenieMistrzostw, dokumentyMistrzostw, edytorMistrzostw, widokWalk } from "/liga/mistrz/admin.js";
import {
  teraz, ustawZegar, konkursyCol, konkursRef, zadaniaRef, wynikiCol, wynikRef, RATING, POWIADOMIENIA, MAX_POWIADOMIENIE, czystePowiadomienia, rozdzielWyniki, tablicaKonkursu, adresKonkursu, noweId, czystyKonkurs, czysteZadania, kluczZadania, ADRES, MAX_ZADAN, MAX_DODATKOWYCH, PUNKTACJE, LICZY,
  czyGrupa, czyMistrz, nowaGrupa, idCzesci, wlasnaNazwa, tempoLaczonej, minutyPrezentacji, faza, koniec, dlugoscPrezentacji, plural, ileZadan, ileDodatkowych, ileOsob, ileTrwa, zaIle, kiedy, godzina
} from "/liga/konkursy.js";

const $ = s => document.querySelector(s);
const tresc = $("#tresc");

let panel = null;            // ID panelu (skrót klucza)
let konkursy = null;         // [konkurs]; null = wczytuje się
let walki = [];              // walki mistrzostw, czyli konkursy z polem mistrz (konkursy.js)
let mistrzostwa = [];        // mistrzostwa (mistrz/dane.js); ich edytor i lista walk są w mistrz/admin.js
let widokMistrzostw = null;  // otwarta lista walk: { id, zamknij }
let uczniowie = new Map();   // hasz → { idK, imie, liga, szkopul, zrobione: Set, proby: Set, dokumenty, wpis }
let konta = new Map();       // id karty → { imie: nick, liga, t, historia, blokada, szkopul, zrobione: Set, proby: Set, tol: Set | null } kont otwartych; ich haszy nie znamy
let karty = null;            // id karty → karta ligi (baner) ze wszystkich lig; null = wczytuje się, false = błąd
let uczniowieSa = false, uczniowieBlad = false;
let robili = null, robiliBlad = false;   // klucz zadania → Map(hasz ucznia albo id karty → zrobione?), gdy otwarty jest edytor; null = wczytuje się
let ed = null;               // otwarty edytor: { id, stary, zadania: [...], dodatkowe: [...], zmiana }; w rundzie łączonej (laczona: true) jest jeszcze liga i czesci, patrz edytorLaczonej(); w mistrzostwach mistrz: true
let kontoSzk = null;         // czy działa wspólne konto na Szkopule: { ok, powod }; null = sprawdzamy
let widokRatingu = null;     // otwarty podgląd ratingu: { k, ludzie, zmiany }
let widokZgloszen = null;    // otwarta lista zgłoszeń: { id, rysuj, zamknij }
/* temat i latwosc dotyczą zadań T-Olimpians: temat = tid z zadania-tol.js, "" = wszystkie, null = jeszcze nie wybrany; ostatni = temat, do którego wracamy po wyczyszczeniu wyszukiwania */
let szukaj = { z: "oij", tekst: "", etapy: [], od: "", do: "", edOd: "", edDo: "", sort: "nowe", ukryj: false, ile: 30, temat: null, ostatni: "", latwosc: "" };
const zrodla = {};           // oij | oi | tol | cf → [zadanie] (wczytywane przy pierwszym użyciu)

let dymekZegar = 0;
function dymek(t){
  const d = $("#dymek");
  d.textContent = t; d.classList.add("on");
  clearTimeout(dymekZegar);
  dymekZegar = setTimeout(() => d.classList.remove("on"), 3200);
}
function zapytaj(tytul, opis, tak){
  const o = $("#okno");
  $("#oknoTytul").textContent = tytul; $("#oknoTresc").textContent = opis; $("#oknoTak").textContent = tak;
  o.returnValue = "";
  o.showModal();
  return new Promise(r => o.addEventListener("close", () => r(o.returnValue === "tak"), { once: true }));
}

/* ═══ LOGOWANIE ═══ */

const logowanie = (blad = "") => { tresc.innerHTML = `<section class="obudowa komunikat"><h1>Konkursy ligi</h1><p>Wpisz klucz admina, ten sam co do panelu uczniów.</p>
  <form id="klucz"><input type="password" name="klucz" autocomplete="current-password" aria-label="Klucz admina" required>
    <label class="ptaszek"><input type="checkbox" name="pamietaj" checked> Zapamiętaj na tym urządzeniu</label>
    <button class="btn-primary">Wejdź</button>${blad ? `<p class="blad" role="alert">${esc(blad)}</p>` : ""}</form></section>`; };

(async function start(){
  ustawZegar();
  ozywTla();
  const id = savedPanelId();
  if(!id) return logowanie();
  try{
    if((await getDoc(panelMetaRef(id))).exists()) return otworz(id);
    forgetPanelId();
    logowanie("Zapamiętany panel już nie istnieje. Wpisz klucz.");
  }catch(e){ console.error(e); logowanie("Nie udało się połączyć z bazą. Sprawdź internet i odśwież stronę."); }
})();

function otworz(id){
  panel = id;
  onSnapshot(konkursyCol(), s => {
    const l = s.docs.map(d => czystyKonkurs(d.id, d.data(), true)).filter(Boolean);
    konkursy = l.filter(k => !k.mistrz); walki = l.filter(k => k.mistrz);
    if(widokZgloszen && l.some(k => k.id === widokZgloszen.id)) widokZgloszen.rysuj();
    else if(!ed && !widokRatingu && !widokMistrzostw) trasa();
  }, e => { console.error(e); tresc.innerHTML = `<div class="pusto">Nie udało się wczytać konkursów. Odśwież stronę.</div>`; });
  onSnapshot(mistrzostwaCol(), s => {
    const pierwsze = !mistrzostwa.length;
    mistrzostwa = s.docs.map(d => czysteMistrzostwa(d.id, d.data())).filter(Boolean);
    if(naLiscie()) pierwsze && czyMistrz(location.hash.split("=")[1]) ? trasa() : lista();      // link prosto do edycji albo do walk
  }, e => { console.error("Mistrzostwa:", e); dymek("Nie udało się wczytać mistrzostw. Odśwież stronę."); });
  stanWspolnego().then(s => { kontoSzk = s; if(naLiscie()) lista(); rysujKontoSzk(); });
  Promise.all([wczytajUczniow(), wczytajKarty()]).then(() => { if(location.hash === "#konta") doKont(); });      // dopiero teraz strona ma pełną wysokość
  addEventListener("hashchange", trasa);
  setInterval(() => { if(naLiscie() && !document.hidden) lista(); }, 30000);
}
const naLiscie = () => !!konkursy && !ed && !widokRatingu && !widokZgloszen && !widokMistrzostw;
async function wczytajUczniow(){
  try{
    const [p, o] = await Promise.all([getDocs(collection(db, panelCollection(panel))), getDocs(kontaCol())]), l = p.docs.filter(d => d.id !== PANEL_META_ID && !d.data().removedAt);
    const zbior = v => new Set(Array.isArray(v) ? v : []);
    const nowi = new Map(await Promise.all(l.map(async d => {
      const x = Object.fromEntries((await getDocs(collection(db, ligaCollection(d.id)))).docs.map(y => [y.id, y.data()]));
      const z = x.szkopul || {};
      return [d.id, { idK: await idKarty(d.id), imie: String(d.data().name || "Uczeń"), liga: x.liga && ligaOf(x.liga.liga) ? x.liga.liga : "", wpis: d.data(), szkopul: !!z.login, zrobione: zbior(z.zrobione), proby: zbior(z.proby), dokumenty: x }];
    })));
    konta = new Map(o.docs.map(d => [d.id, d.data()]).filter(([, x]) => typeof x.nick === "string")
      .map(([id, x]) => [id, x, x.zadania || {}]).map(([id, x, z]) => [id, { imie: x.nick, liga: ligaOf(x.liga) ? x.liga : "", t: Number(x.t) || 0, historia: czystaHistoria(x), blokada: x.blokada === true, szkopul: !!x.zadania, zrobione: zbior(z.zrobione), proby: zbior(z.proby), tol: Array.isArray(x.tol) ? zbior(x.tol) : null }]));
    uczniowie = nowi; uczniowieSa = true; uczniowieBlad = false;
  }catch(e){ console.error("Uczniowie:", e); uczniowieBlad = true; }
  if(ed){ rysujLigi(); rysujWybrane(); rysujWyniki(); wczytajZrobione(ed); }
  rysujKonta();
  if(widokZgloszen) widokZgloszen.rysuj();          // teraz znamy już imiona uczniów
}
/* listy postępów i wyniki konkursów czytamy dopiero w edytorze, bo tylko tam są potrzebne */
async function wczytajZrobione(moj){
  if(!uczniowieSa) return;             // wczytajUczniow() zawoła nas, gdy skończy
  const w = await ktoCoRobil(uczniowie, konta, [...konkursy, ...walki].filter(k => !moj.id || k.id !== moj.id && k.grupa !== moj.id && k.mistrz !== moj.id));
  if(ed !== moj) return;
  robili = w.robili; robiliBlad = w.blad;
  rysujWybrane(); rysujWyniki();
}
const zLigi = id => [...uczniowie.values()].filter(u => u.liga === id);
const otwarteZLigi = id => [...konta.values()].filter(u => u.liga === id && !u.blokada);
/* uczniowie, którzy wybrali ligę, zanim powstały karty, i od tego czasu nie weszli na listę postępów */
async function dopiszKarty(liga){
  for(const [hash, u] of uczniowie) if(u.liga === liga) await dopiszKarte(hash, u.imie, u.dokumenty);
}

/* ═══ LISTA ═══ */

function trasa(){
  if(!konkursy) return;
  const [co, id] = location.hash.slice(1).split("="), k = konkursy.find(x => x.id === id), m = mistrzostwa.find(x => x.id === id), w = walki.find(x => x.id === id), l = grupyZ(konkursy).get(id) || [];
  ed = null; widokRatingu = null;
  if(widokZgloszen){ widokZgloszen.zamknij(); widokZgloszen = null; }
  if(widokMistrzostw){ widokMistrzostw.zamknij(); widokMistrzostw = null; }
  if(co === "nowy") edytor(null);
  else if(co === "mistrzostwa" || co === "edytuj" && m) otworzEdytorMistrzostw(m || null);
  else if(co === "walki" && m) widokMistrzostw = widokWalk(id, { tresc, dymek, zapytaj });
  else if(co === "laczona") edytorLaczonej([]);
  else if((co === "edytuj" || co === "kopia") && l.length) edytorLaczonej(l, co === "kopia");
  else if(co === "edytuj" && k && k.grupa) edytorLaczonej(grupyZ(konkursy).get(k.grupa), false, k.liga);
  else if((co === "edytuj" || co === "kopia") && k) edytor(k, co === "kopia");
  else if(co === "rating" && k && faza(k) === "koniec") rating(k);
  else if(co === "zgloszenia" && (k || w) && faza(k || w) !== "przed"){
    let ostatni = k || w;                                  // gdy konkurs zniknie z bazy, okno zdąży się jeszcze zamknąć
    widokZgloszen = { id, ...otworzZgloszenia(tresc, { panel, dymek, konkurs: () => ostatni = [...konkursy, ...walki].find(x => x.id === id) || ostatni, imie: idK => ([...uczniowie.values()].find(u => u.idK === idK) || {}).imie || "" }) };
  }
  else{ lista(); if(co === "konta") doKont(); }
}
/* edytor mistrzostw korzysta z tej samej wyszukiwarki zadań: ed.zadania to zadania walki wybranej na liście */
function otworzEdytorMistrzostw(m){
  robili = null; robiliBlad = false;
  edytorMistrzostw(m, {
    tresc, dymek, zapytaj, zadaniaHTML, doBazy, ktoRobil, ed: () => ed, ludzie: () => uczniowieSa && karty ? gotowi() : null, rysujZadania: () => { rysujWybrane(); rysujWyniki(); }, znalezione: () => pasujace,
    koniec(moj, napis){ dopiszKarty(moj.liga).catch(e => console.error("Karty:", e)); if(ed === moj){ ed = null; location.hash = ""; trasa(); } dymek(napis); }
  }, x => { ed = x; }).then(moj => { if(moj && ed === moj){ rysujKontoSzk(); wczytajZrobione(moj); wczytajProby(moj); } });
}
const doKont = () => { const el = $("#kontaSekcja"); if(el) el.scrollIntoView(); };
function lista(){
  // runda łączona jest na liście jednym wpisem: { start, faza, id, czesci }, a zwykły konkurs: { start, faza, k }
  const t = teraz(), wpisy = [...konkursy.filter(k => !k.grupa).map(k => ({ start: k.start, faza: faza(k, t), k })), ...[...grupyZ(konkursy)].map(([id, czesci]) => ({ start: startGrupy(czesci), faza: fazaGrupy(czesci, t), id, czesci })), ...mistrzostwa.map(m => ({ start: startMistrzostw(m), faza: fazaMistrzostw(chwila(m, t)), m }))];
  const jest = f => wpisy.filter(w => f(w.faza)).sort((a, b) => a.start - b.start);
  const grupa = (tytul, l) => l.length ? `<h2>${tytul}</h2><ul class="konkursy">${l.map(({ k, id, czesci, m }) => {
    if(m) return wierszMistrzostw(m);
    if(czesci) return wierszGrupy(id, czesci, t);
    const f = faza(k, t), liga = ligaOf(k.liga);
    const stan = f === "przed" ? zaIle(k.start - t) : f === "koniec" ? "" : f === "trwa" ? "do " + new Date(koniec(k)).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }) : "właśnie rusza";
    return `<li${f === "przed" || f === "koniec" ? "" : ` class="trwa"`}><img src="/img/rangi/klawisz-${liga.id}.svg" alt="Liga ${liga.nazwa}"><div><b>${esc(k.nazwa)}</b>
      <small>${esc([kiedy(k.start), ileTrwa(k.minuty), ileZadan(k.ile) + (k.dodatkowe ? " + " + ileDodatkowych(k.dodatkowe) : ""), stan].filter(Boolean).join(" · "))}</small></div>
      <div class="akcje">${f === "przed" || f === "koniec" ? "" : `<button type="button" class="btn-primary" data-powiadom="${k.id}">Powiadomienie</button>`}${f === "przed" ? "" : `<a class="btn-ghost" href="#zgloszenia=${k.id}">Zgłoszenia</a>`}<a class="btn-ghost" href="${adresKonkursu(k.id)}" target="_blank">${f === "koniec" ? "Wyniki" : "Otwórz"}</a>${k.ukryjRanking && f === "trwa" ? `<a class="btn-ghost" href="${adresKonkursu(k.id)}&amp;admin" target="_blank">Ranking na żywo</a>` : ""}${f === "koniec" ? `<a class="${k.rating ? "btn-ghost" : "btn-primary"}" href="#rating=${k.id}">${k.rating ? "Rating" : "Nalicz rating"}</a>` : `<a class="btn-ghost" href="#edytuj=${k.id}">Edytuj</a>`}
        <button type="button" class="btn-ghost" data-link="${k.id}">${f === "koniec" ? "Kopiuj link" : "Kopiuj zaproszenie"}</button><a class="btn-ghost" href="#kopia=${k.id}">Powtórz</a><button type="button" class="btn-ghost usun" data-usun="${k.id}">Usuń</button></div></li>`;
  }).join("")}</ul>` : "";
  // konta są niżej w osobnym miejscu: odświeżanie listy konkursów nie rysuje ich od nowa
  if(!$("#listaKonkursow")){
    tresc.innerHTML = `<div id="listaKonkursow"></div><section class="obudowa" id="kontaSekcja">${KONTA_HTML}</section>`;
    filtrKont = { tekst: "", kto: "" };
    rysujKonta();
  }
  $("#listaKonkursow").innerHTML = `<section class="obudowa"><div class="tytul"><h1>Konkursy ligi</h1><div class="akcje"><a class="btn-ghost" href="#konta">Konta i banery</a><a class="btn-ghost" href="#laczona">Runda łączona</a><a class="btn-ghost" href="#mistrzostwa">Mistrzostwa</a><a class="btn-primary" href="#nowy">Nowy konkurs</a></div></div><p id="kontoSzk"></p>
    ${wpisy.length ? grupa("Teraz", jest(f => f !== "przed" && f !== "koniec")) + grupa("Nadchodzące", jest(f => f === "przed")) + grupa("Zakończone", jest(f => f === "koniec").reverse())
      : `<div class="pusto">Nie ma jeszcze żadnego konkursu. Po utworzeniu pokaże się uczniom wybranej ligi.</div>`}</section>`;
  rysujKontoSzk();
}
/* zadania ze Szkopuła wysyła w trakcie rundy jedno konto (netlify/functions/liga-szkopul.mjs); bez niego nikt ich nie wyśle */
const KONTO_SZK = {
  brak: "Konto T-Olimpians na Szkopule nie jest ustawione, więc w rundach nikt nie wyśle zadań ze Szkopuła. W Netlify, w Environment variables, dodaj SZKOPUL_LOGIN i SZKOPUL_HASLO, a potem wdróż stronę jeszcze raz.",
  haslo: "Szkopuł nie przyjmuje loginu albo hasła konta T-Olimpians, więc w rundach nikt nie wyśle zadań ze Szkopuła. Popraw SZKOPUL_LOGIN i SZKOPUL_HASLO w Netlify i wdróż stronę jeszcze raz.",
  siec: "Nie udało się sprawdzić konta T-Olimpians na Szkopule. Odśwież stronę za chwilę."
};
function rysujKontoSzk(){
  const el = $("#kontoSzk");
  if(!el) return;
  el.hidden = !kontoSzk;
  if(!kontoSzk) return;
  el.className = kontoSzk.ok ? "nota" : "blad";
  el.textContent = kontoSzk.ok ? "Konto T-Olimpians na Szkopule działa." : KONTO_SZK[kontoSzk.powod] || KONTO_SZK.siec;
}
const W_DNIU = ["w niedzielę", "w poniedziałek", "we wtorek", "w środę", "w czwartek", "w piątek", "w sobotę"];
/** Gotowa wiadomość do wysłania zawodnikom; po konkursie nie ma już na co zapraszać, więc zostaje sam link do wyników. */
const data = t => new Date(t).toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
const naRunde = nazwa => /^runda\s+\d/i.test(nazwa) ? nazwa.replace(/^runda/i, "rundę") : "rundę „" + nazwa + "”";      // „Runda 5” → „na rundę 5”
function zaproszenieGrupy(id, l){
  const link = location.origin + adresKonkursu(id), f = fazaGrupy(l, teraz()), kon = koniecGrupy(l);
  if(f === "koniec") return link;
  return `Zapraszamy na ${naRunde(l[0].runda)}, ${f === "przed" ? `która odbędzie się ${W_DNIU[new Date(kon).getDay()]} ${data(kon)}` : "która właśnie trwa"}. Każda liga ma swoje zadania i swoją godzinę startu:\n\n${godzinyLig(l)}\n\nLink do rundy: ${link}`;
}
function zaproszenie(k){
  const link = location.origin + adresKonkursu(k.id), f = faza(k), dla = "dla ligi " + ligaOf(k.liga).nazwa;
  if(f === "koniec") return link;
  const runda = naRunde(k.nazwa);
  const kiedyJest = f === "przed" ? `, która odbędzie się ${W_DNIU[new Date(k.start).getDay()]} ${data(k.start)} o ${godzina(k.start)} ${dla}`
    : ` ${dla}, która właśnie ` + (f === "trwa" ? `trwa (do ${data(koniec(k))}, ${godzina(koniec(k))})` : "się zaczyna");
  return `Zapraszamy na ${runda}${kiedyJest}.\n\nLink do rundy: ${link}`;
}
/** l = [konkurs] albo wszystkie ligi rundy łączonej. */
async function usun(l){
  const k = l[0], trwa = l.some(x => !["przed", "koniec"].includes(faza(x)));
  if(!await zapytaj("Usunąć „" + k.runda + "”?", (trwa ? "Ten konkurs właśnie trwa. " : "") + (l.length > 1 ? "Znikną zadania, wyniki i kody wszystkich lig. " : "Znikną też jego zadania, wyniki i kody. ") + (l.some(x => x.rating) ? "Rating za ten konkurs zostanie uczniom, chyba że najpierw go cofniesz. " : "") + "Tego nie da się cofnąć.", l.length > 1 ? "Usuń całą rundę" : "Usuń konkurs")) return;
  try{
    const w = (await Promise.all(l.flatMap(x => [getDocs(collection(db, kodyRundy(panel, x.id))), getDocs(wynikiCol(x.id))]))).flatMap(x => x.docs);
    for(let i = 0; i < w.length; i += 400){
      const b = writeBatch(db);
      w.slice(i, i + 400).forEach(d => b.delete(d.ref));
      await b.commit();
    }
    const b = writeBatch(db);
    for(const x of l){ b.delete(zadaniaRef(x.id)); b.delete(konkursRef(x.id)); }
    await b.commit();
    dymek(l.length > 1 ? "Runda usunięta" : "Konkurs usunięty");
  }catch(e){ console.error(e); dymek("Nie udało się usunąć. Spróbuj ponownie."); }
}

async function usunMistrzostwa(m){
  if(!await zapytaj("Usunąć „" + m.nazwa + "”?", "Znikną drabinka, wyniki, zadania, zgłoszenia i kody wszystkich walk. Tego nie da się cofnąć.", "Usuń mistrzostwa")) return;
  try{
    const l = await dokumentyMistrzostw(m, id => collection(db, kodyRundy(panel, id)));
    for(let i = 0; i < l.length; i += 400){ const b = writeBatch(db); l.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit(); }      // same mistrzostwa są na końcu, więc przerwane usuwanie można powtórzyć
    dymek("Mistrzostwa usunięte");
  }catch(e){ console.error(e); dymek("Nie udało się usunąć. Spróbuj ponownie."); }
}
/** Id konkursu albo rundy łączonej → jej konkursy. */
const rundaZ = id => czyGrupa(id) ? grupyZ(konkursy).get(id) || [] : konkursy.filter(k => k.id === id);

/* ═══ POWIADOMIENIA W TRAKCIE RUNDY ═══ */

let powiadamiane = [];       // konkursy, których okno jest otwarte: jeden albo wszystkie trwające z rundy łączonej (kto jeszcze nie wystartował, i tak by powiadomienia nie zobaczył)
const trwajace = l => l.filter(k => !["przed", "koniec"].includes(faza(k)));
function oknoPowiadomien(l){
  powiadamiane = l;
  $("#powDo").textContent = (l.length > 1 ? l[0].runda : l[0].nazwa) + ", " + (l.length > 1 ? "ligi: " : "liga ") + l.map(k => ligaOf(k.liga).nazwa).join(", ") + ". Wyskoczy każdemu, kto ma otwartą stronę rundy.";
  $("#powWyslane").innerHTML = "";
  ilePowiadomienie();
  $("#powiadom").showModal();
  $("#powTekst").focus();
  const wyslane = new Map();                                   // id konkursu → jego powiadomienia; to samo w kilku ligach pokazujemy raz
  const odlacz = l.map(k => onSnapshot(wynikRef(k.id, POWIADOMIENIA), s => {
    wyslane.set(k.id, czystePowiadomienia(s.data()));
    const l = [...new Map([...wyslane.values()].flat().map(p => [p.id, p])).values()].sort((a, b) => b.t - a.t);
    $("#powWyslane").innerHTML = l.length ? `<h3>Wysłane</h3><ul>${l.map(p => `<li><time>${godzina(p.t)}</time><span>${esc(p.tekst)}</span><button type="button" class="kl usun" data-wycofaj="${esc(p.id)}">Wycofaj</button></li>`).join("")}</ul>` : "";
  }, e => { console.error("Powiadomienia:", e); $("#powWyslane").innerHTML = `<p class="blad">Nie udało się wczytać wysłanych powiadomień.</p>`; }));
  $("#powiadom").addEventListener("close", () => { powiadamiane = []; odlacz.forEach(f => f()); }, { once: true });
}
function ilePowiadomienie(){ $("#powIle").textContent = $("#powTekst").value.length + " z " + MAX_POWIADOMIENIE + " znaków"; }
const zapiszWpis = (l, id, wpis) => { const b = writeBatch(db); for(const k of l) b.set(wynikRef(k.id, POWIADOMIENIA), { wpisy: { [id]: wpis } }, { merge: true }); return b.commit(); };
$("#powTekst").maxLength = MAX_POWIADOMIENIE;
$("#powTekst").addEventListener("input", ilePowiadomienie);
$("#powTekst").addEventListener("keydown", e => { if(e.key === "Enter" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); $("#powForm").requestSubmit(); } });
$("#powZamknij").addEventListener("click", () => $("#powiadom").close());
$("#powForm").addEventListener("submit", async e => {
  e.preventDefault();
  const l = trwajace(powiadamiane.map(k => konkursy.find(x => x.id === k.id)).filter(Boolean)), tekst = $("#powTekst").value.replace(/\s+/g, " ").trim(), b = $("#powWyslij");
  if(!tekst || b.disabled) return;
  if(!l.length) return dymek("Ta runda już nie trwa, więc nikt by tego nie zobaczył.");
  b.disabled = true;
  try{
    await zapiszWpis(l, teraz().toString(36) + "-" + Math.random().toString(36).slice(2, 7), { t: teraz(), tekst });
    $("#powTekst").value = ""; ilePowiadomienie();
    dymek("Powiadomienie wysłane");
  }catch(err){ console.error("Powiadomienie:", err); dymek("Nie udało się wysłać. Spróbuj ponownie."); }
  b.disabled = false;
});
$("#powWyslane").addEventListener("click", async e => {
  const b = e.target.closest("[data-wycofaj]");
  if(!b || !powiadamiane.length) return;
  b.disabled = true;
  try{ await zapiszWpis(powiadamiane, b.dataset.wycofaj, deleteField()); dymek("Powiadomienie wycofane"); }
  catch(err){ console.error("Powiadomienie:", err); b.disabled = false; dymek("Nie udało się wycofać. Spróbuj ponownie."); }
});

/* ═══ KONTA I BANERY ═══ */

/* Gotowy na rundę = ma wybraną ligę. Baner bierzemy z karty ligi, czyli dokładnie to, co zobaczą inni na starcie. */
const KONTA_HTML = `<div class="tytul"><div><h2>Konta gotowe na rundy</h2><p class="nota" id="ileKont"></p></div></div>
  <div class="kb-filtry"><input type="search" id="szukajKonta" placeholder="Szukaj imienia albo nicku" aria-label="Szukaj imienia albo nicku" autocomplete="off" spellcheck="false">
    <div class="zakladki" role="group" aria-label="Które konta">${[["", "Wszyscy"], ["uczen", "Uczniowie"], ["otwarte", "Z zewnątrz"]].map(([id, n]) => `<button type="button" data-kto="${id}" aria-selected="${!id}" aria-pressed="${!id}">${n}</button>`).join("")}</div></div>
  <div id="konta"><div class="pusto">Ładowanie…</div></div>`;

async function wczytajKarty(){
  try{
    const l = await Promise.all(LIGI.map(x => getDocs(kartyLigiCol(x.id))));
    karty = new Map(l.flatMap(s => zTlami(ranking(s.docs), s.docs)).map(k => [k.id, k]));
  }catch(e){ console.error("Karty:", e); karty = false; }
  rysujKonta();
  if(ed && ed.mistrz) ed.rysujLudzi();
}
/** Wszyscy, którzy mają wybraną ligę: { id, imie, kto, liga, karta, rundy, t }. */
function gotowi(){
  const bylo = new Set(), l = [];
  const dodaj = (id, u, kto, zapas) => {
    bylo.add(id);
    const karta = karty.get(id) || (u.liga ? zTlem(ranking([{ id, data: zapas }])[0], idTla(u.dokumenty)) : null);
    if(karta && karta.liga) l.push({ id, kto, imie: u.imie, liga: karta.liga, karta, t: u.t, rundy: kto === "uczen" ? czystaHistoria(u.dokumenty.liga).length : u.historia.length });
  };
  for(const [hash, u] of uczniowie) dodaj(u.idK, u, "uczen", () => karta(czystyProfil(u.dokumenty.profil, u.imie), faktyZ(u.dokumenty, null)));
  for(const [id, u] of konta) if(u.blokada) bylo.add(id);
    else dodaj(id, u, "otwarte", () => ({ nick: u.imie, liga: u.liga, rating: u.historia.length ? u.historia[u.historia.length - 1].po : 0 }));
  // karta bez konta w żadnym spisie (np. ktoś usunięty z panelu) też wystartuje, więc ją pokazujemy
  for(const [id, k] of karty) if(!bylo.has(id)) l.push({ id, kto: "", imie: k.nick, liga: k.liga, karta: k, rundy: null });
  return l.sort((a, b) => b.karta.rating - a.karta.rating || a.imie.localeCompare(b.imie, "pl"));
}
let osoby = new Map();       // id karty → wpis z gotowi(), żeby powiększyć baner po kliknięciu
let filtrKont = { tekst: "", kto: "" };

function rysujKonta(){
  const el = $("#konta");
  if(!el) return;
  if(uczniowieBlad || karty === false){ el.innerHTML = `<div class="pusto">Nie udało się wczytać kont. Odśwież stronę.</div>`; return; }
  if(!uczniowieSa || !karty) return;
  const l = gotowi(), n = kto => l.filter(x => x.kto === kto).length;
  osoby = new Map(l.map(x => [x.id, x]));
  $("#ileKont").textContent = l.length ? ileOsob(l.length) + [[n("uczen"), "z listy uczniów"], [n("otwarte"), "z zewnątrz"], [n(""), "bez konta w spisie"]].filter(x => x[0]).map(x => ", " + x[0] + " " + x[1]).join("") : "";
  const opis = x => [{ uczen: "Uczeń", otwarte: "Z zewnątrz" }[x.kto] || "Nie ma w spisie", x.rundy === null ? "" : x.rundy + " " + plural(x.rundy, "runda", "rundy", "rund"), x.kto === "otwarte" && x.t ? "od " + new Date(x.t).toLocaleDateString("pl-PL") : ""].filter(Boolean).join(" · ");
  const wyborLigi = (id, imie, liga) => `<select data-przenies="${esc(id)}" aria-label="Liga: ${esc(imie)}">${liga ? "" : `<option value="" selected>Wybierz ligę</option>`}${LIGI.map(g => `<option value="${g.id}"${g.id === liga ? " selected" : ""}>${g.nazwa}</option>`).join("")}</select>`;
  const bez = [...uczniowie.values()].filter(u => !osoby.has(u.idK)).sort((a, b) => a.imie.localeCompare(b.imie, "pl")), zablokowane = [...konta].filter(([, u]) => u.blokada);
  el.innerHTML = (l.length ? `<div class="kb-ligi">` + LIGI.map(g => {
      const w = l.filter(x => x.liga === g.id);
      return w.length ? `<section class="kb-liga" style="--lk:${g.kolor}"><h3><img src="/img/rangi/klawisz-${g.id}.svg" alt="">${g.nazwa} <span>${w.length}</span></h3><ul class="kb-lista">${w.map(x => `<li data-kto="${x.kto}" data-szukaj="${esc((x.imie + " " + x.karta.nick).toLowerCase())}">
        <button type="button" class="kb-baner" data-baner="${esc(x.id)}" aria-label="Powiększ baner: ${esc(x.karta.nick)}">${banerHTML({ ...x.karta, film: "" })}</button>
        <div><b>${esc(x.imie)}</b><small>${opis(x)}</small>${x.kto ? wyborLigi(x.id, x.imie, x.liga) : ""}${x.kto === "otwarte" ? `<button type="button" class="kl usun" data-blokada="${esc(x.id)}">Zablokuj</button>` : ""}</div></li>`).join("")}</ul></section>` : "";
    }).join("") + `</div><div class="pusto" id="niktKont" hidden>Nikt nie pasuje do tego wyszukiwania.</div>` : `<div class="pusto">Nikt nie wybrał jeszcze ligi.</div>`)
    + (bez.length ? `<section class="kb-reszta"><h3>Uczniowie bez wybranej ligi <span>${bez.length}</span></h3><ul>${bez.map(u => `<li><b>${esc(u.imie)}</b>${wyborLigi(u.idK, u.imie, "")}</li>`).join("")}</ul><p class="nota">Bez ligi nie wystartują w rundzie. Wybierz im ligę tutaj albo poczekaj, aż zrobią to sami na <a href="/liga/" target="_blank">stronie ligi</a>.</p></section>` : "")
    + (zablokowane.length ? `<section class="kb-reszta"><h3>Zablokowane konta <span>${zablokowane.length}</span></h3><ul>${zablokowane.map(([id, u]) => `<li><b>${esc(u.imie)}</b><button type="button" class="kl" data-blokada="${esc(id)}">Odblokuj</button></li>`).join("")}</ul></section>` : "");
  filtrujKonta();
}
/* filtr tylko chowa banery, bo rysowanie wszystkich zdjęć od nowa przy każdej literze by się zacinało */
function filtrujKonta(){
  const t = filtrKont.tekst.trim().toLowerCase(), wszystkie = [...tresc.querySelectorAll(".kb-lista li")];
  for(const li of wszystkie) li.hidden = !li.dataset.szukaj.includes(t) || !!filtrKont.kto && li.dataset.kto !== filtrKont.kto;
  for(const x of tresc.querySelectorAll(".kb-liga")) x.hidden = !x.querySelector("li:not([hidden])");
  if($("#niktKont")) $("#niktKont").hidden = wszystkie.some(li => !li.hidden);
  for(const b of tresc.querySelectorAll("[data-kto]:is(button)")) for(const c of ["aria-selected", "aria-pressed"]) b.setAttribute(c, b.dataset.kto === filtrKont.kto);
}
/* wybór ligi przy koncie; bez potwierdzenia wystarczyłaby strzałka na klawiaturze, żeby kogoś przenieść */
async function przenies(el){
  const id = el.dataset.przenies, cel = ligaOf(el.value), [hash, u] = [...uczniowie].find(([, x]) => x.idK === id) || ["", konta.get(id)];
  const wroc = () => { el.value = el.querySelector("[selected]").value; el.disabled = false; };
  if(!cel || !u) return wroc();
  if(!await zapytaj("Przenieść „" + u.imie + "” do ligi " + cel.nazwa + "?", "Będzie startować w rundach tej ligi. Rating i historia rund zostają.", "Przenieś")) return wroc();
  el.disabled = true;
  try{
    await przeniesDoLigi({ hash, idK: id, imie: u.imie, dokumenty: u.dokumenty }, cel.id);
    u.liga = cel.id;
    if(u.dokumenty) u.dokumenty.liga = { ...u.dokumenty.liga, liga: cel.id };
    if(karty.has(id)) karty.set(id, { ...karty.get(id), liga: cel.id });
    dymek(u.imie + ": liga " + cel.nazwa);
    rysujKonta();
  }catch(e){ console.error("Zmiana ligi:", e); wroc(); dymek(e.doOsoby ? e.message : "Nie udało się zmienić ligi. Spróbuj ponownie."); }
}
async function zmienBlokade(id){
  const u = konta.get(id), blokada = !u.blokada;
  if(blokada && !await zapytaj("Zablokować „" + u.imie + "”?", "Konto zniknie z rankingu ligi i nie wystartuje w żadnej rundzie. Możesz je później odblokować.", "Zablokuj")) return;
  try{
    const b = writeBatch(db);
    b.set(kontoRef(id), { blokada }, { merge: true });
    if(blokada) skasujKarty(b, id);              // po odblokowaniu kartę odtwarza wejście na konto (wejdz w konto.js)
    await b.commit();
    u.blokada = blokada;
    if(blokada) karty.delete(id);
    dymek(blokada ? "Konto zablokowane" : "Konto odblokowane");
    rysujKonta();
  }catch(e){ console.error("Blokada:", e); dymek("Nie udało się zapisać. Spróbuj ponownie."); }
}

/* ═══ RATING ═══ */

/** Błąd, którego treść pokazujemy adminowi wprost. */
const stop = t => Object.assign(new Error(t), { doAdmina: true });
/* gdzie leży historia ratingu: u ucznia w jego lidze, w koncie otwartym pod id karty (hasza nie znamy); null = nie ma go w żadnym spisie */
const historiaRef = u => u.hash ? doc(db, ligaCollection(u.hash), "liga") : konta.has(u.id) ? kontoRef(u.id) : null;

async function rating(k){
  const moj = widokRatingu = { k, ludzie: [], zmiany: [] };
  const glowa = `<div class="tytul"><div><h1>Rating</h1><p class="nota">${esc(k.nazwa)} · liga ${ligaOf(k.liga).nazwa}</p></div><a class="btn-ghost" href="#">Wróć do listy</a></div>`;
  const pokaz = html => { if(widokRatingu === moj) tresc.innerHTML = `<section class="obudowa">${glowa}${html}</section>`; };
  pokaz(`<div class="pusto">Ładowanie…</div>`);
  try{
    await wczytajUczniow();            // świeży spis: ktoś mógł założyć konto tuż przed rundą
    if(!uczniowieSa || uczniowieBlad) throw new Error("brak listy uczniów");
    const [zad, wyn, kar] = await Promise.all([getDoc(zadaniaRef(k.id)), getDocs(wynikiCol(k.id)), getDocs(kartyLigiCol(k.liga))]);
    const { sklad, rating: zapisany, wyniki } = rozdzielWyniki(wyn.docs), karty = ranking(kar.docs);
    const tab = zeStartem(tablicaKonkursu(k, czysteZadania(zad.data()), sklad, karty, wyniki));
    const hasze = new Map([...uczniowie].map(([h, u]) => [u.idK, h]));
    // zablokowane konta się nie liczą, a kogoś, kogo nie ma już w żadnym spisie, liczymy jako rywala, ale nic mu nie zapisujemy
    moj.ludzie = await Promise.all(tab.filter(x => k.rating || !(konta.get(x.id) || {}).blokada).map(async x => {
      const u = { id: x.id, nick: x.nick, miejsce: x.miejsce, suma: x.suma, hash: hasze.get(x.id) || "" }, ref = historiaRef(u);
      return { ...u, zapis: !!ref, historia: ref ? czystaHistoria((await getDoc(ref)).data()) : [] };
    }));
    if(k.rating && zapisany) moj.zmiany = moj.ludzie.map(u => ({ id: u.id, ...zapisany[u.id] })).filter(z => Number.isFinite(z.po));
    else if(moj.ludzie.length >= MIN_OSOB) moj.zmiany = policzRating(k, koniec(k), moj.ludzie);
  }catch(e){ console.error("Rating:", e); return pokaz(`<div class="pusto">Nie udało się wczytać wyników. Odśwież stronę.</div>`); }
  if(!k.rating && moj.ludzie.length < MIN_OSOB)
    return pokaz(`<div class="pusto">Do ratingu potrzeba co najmniej dwóch osób, które wysłały rozwiązanie. W tym konkursie ${moj.ludzie.length ? "była jedna" : "nie było nikogo"}.</div>`);

  const zm = new Map(moj.zmiany.map(z => [z.id, z]));
  const wczesniej = k.rating ? [] : konkursy.filter(x => x.liga === k.liga && !x.rating && x.id !== k.id && koniec(x) < koniec(k));
  const swieze = !k.rating && teraz() - koniec(k) < 600000;
  pokaz(`<div class="tabela"><table><thead><tr><th>#</th><th class="l">Uczestnik</th><th>${k.punktacja === "icpc" ? "Zadania" : "Punkty"}</th><th>Przed</th><th>Zmiana</th><th>Po</th></tr></thead><tbody>${moj.ludzie.map(u => {
      const z = zm.get(u.id), d = z ? z.po - z.przed : 0;
      return `<tr><td>${u.miejsce}</td><th scope="row" class="l">${esc(u.nick)}${u.zapis ? "" : `<small>nie ma już tego konta, bez zapisu</small>`}</th><td>${u.suma}</td>${z ? `<td>${z.przed}</td><td class="${d < 0 ? "zle" : "ok"}"><b>${d < 0 ? "−" : "+"}${Math.abs(d)}</b></td><td class="suma">${z.po}</td>` : "<td>–</td><td>–</td><td>–</td>"}</tr>`;
    }).join("")}</tbody></table></div>
    ${swieze ? `<p class="uwaga">Konkurs skończył się przed chwilą. Ostatnie rozwiązania mogą się jeszcze oceniać, więc poczekaj parę minut.</p>` : ""}
    ${wczesniej.length ? `<p class="uwaga">Wcześniejsze konkursy tej ligi nie mają jeszcze ratingu: ${esc(wczesniej.map(x => x.nazwa).join(", "))}. Jeśli mają się liczyć, zacznij od najstarszego.</p>` : ""}
    <p class="nota">Liczone jak na Codeforces. Liczą się osoby, które wysłały choć jedno rozwiązanie. Każdy zaczyna od zera i przez pierwsze sześć konkursów dochodzi do swojego poziomu, dlatego na początku rating szybko rośnie.</p>
    <div class="guziki">${k.rating ? `<button type="button" class="btn-ghost usun" data-cofnij>Cofnij rating</button>` : `<button type="button" class="btn-primary" data-nalicz>Nalicz rating</button>`}</div>`);
}
/** Karty w lidze pokazują rating innym, więc zmieniamy je razem z historią. Wszystkie odczyty idą przed zapisami. */
async function czytajLudzi(tr, ludzie){
  return Promise.all(ludzie.filter(u => u.zapis).map(async u => {
    const d = (await tr.get(historiaRef(u))).data();
    if(!d || d.usuniete) return null;
    const karta = ligaOf(d.liga) ? kartaLigiRef(d.liga, u.id) : null;
    return { ...u, historia: czystaHistoria(d), karta: karta && (await tr.get(karta)).exists() ? karta : null };
  })).then(l => l.filter(Boolean));
}
function zapiszHistorie(tr, u, historia){
  tr.update(historiaRef(u), { historia });
  if(u.karta) tr.update(u.karta, { rating: historia.length ? historia[historia.length - 1].po : 0 });
}
async function naliczRating({ k, ludzie }){
  await runTransaction(db, async tr => {
    const d = (await tr.get(konkursRef(k.id))).data();
    if(!d) throw stop("Ten konkurs został usunięty.");
    if(d.rating) throw stop("Rating za ten konkurs jest już naliczony.");
    const swieze = await czytajLudzi(tr, ludzie), po = new Map(swieze.map(u => [u.id, u])), t = koniec(k);
    const nowszy = swieze.find(u => u.historia.some(h => h.t > t));
    if(nowszy) throw stop(nowszy.nick + " ma już rating za późniejszy konkurs. Najpierw cofnij tamten.");
    const zmiany = policzRating(k, t, ludzie.map(u => po.get(u.id) || u)), zapis = {};
    for(const z of zmiany){
      const u = po.get(z.id);
      if(!u) continue;
      zapiszHistorie(tr, u, [...u.historia, z.wpis]);
      zapis[z.id] = { przed: z.przed, po: z.po };
    }
    tr.set(wynikRef(k.id, RATING), { t: teraz(), zmiany: zapis });
    tr.update(konkursRef(k.id), { rating: teraz() });
  });
}
async function cofnijRating({ k, ludzie }){
  await runTransaction(db, async tr => {
    const l = (await czytajLudzi(tr, ludzie)).filter(u => u.historia.some(h => h.k === k.id));
    const nowszy = l.find(u => u.historia[u.historia.length - 1].k !== k.id);
    if(nowszy) throw stop(nowszy.nick + " ma już rating za późniejszy konkurs. Najpierw cofnij tamten.");
    for(const u of l) zapiszHistorie(tr, u, u.historia.slice(0, -1));
    tr.delete(wynikRef(k.id, RATING));
    tr.update(konkursRef(k.id), { rating: 0 });
  });
}
async function zmienRating(b, co, udane){
  const w = widokRatingu;
  b.disabled = true;
  try{
    await co(w);
    dymek(udane);
    wczytajUczniow(); wczytajKarty();          // banery pod listą mają od razu pokazać nowy rating
    if(widokRatingu === w){ widokRatingu = null; location.hash = ""; trasa(); }
  }catch(e){
    console.error("Rating:", e);
    b.disabled = false;
    dymek(e.doAdmina ? e.message : "Nie udało się zapisać ratingu. Spróbuj ponownie.");
  }
}

/* ═══ EDYTOR ═══ */

const dw = x => String(x).padStart(2, "0");
const dzien = d => d.getFullYear() + "-" + dw(d.getMonth() + 1) + "-" + dw(d.getDate());

/* części wspólne dla zwykłego konkursu i dla rundy łączonej (tam dotyczą ligi z otwartej zakładki) */
const zasadyHTML = k => `<fieldset><legend>Punktacja</legend><div class="punktacja">${Object.entries(PUNKTACJE).map(([id, p]) => `<label><input type="radio" name="punktacja" value="${id}" ${id === (k.punktacja || "oi") ? "checked" : ""}><span><b>${p.nazwa}</b>${p.opis}</span></label>`).join("")}</div></fieldset>
      <fieldset><legend>Które zgłoszenie się liczy</legend><div class="punktacja">${Object.entries(LICZY).map(([id, p]) => `<label><input type="radio" name="liczy" value="${id}" ${id === (k.liczy || "najlepsze") ? "checked" : ""}><span><b>${p.nazwa}</b>${p.opis}</span></label>`).join("")}</div></fieldset>
      <fieldset><legend>Co uczestnicy widzą w trakcie</legend><div class="punktacja">
        <label><input type="checkbox" id="eBezPunktow" ${k.ukryjPunkty ? "checked" : ""}><span><b>Ukryj punkty</b>Po wysłaniu widać tylko wynik testów przykładowych. Punkty i ranking odsłonią się na koniec. Zadania ze Szkopuła wysyła konto T-Olimpians, więc tam też nikt nie zobaczy wyniku. Uwaga: Codeforces dalej pokazuje pełny wynik na swojej stronie.</span></label>
        <label><input type="checkbox" id="eBezRankingu" ${k.ukryjRanking ? "checked" : ""}><span><b>Ukryj ranking</b>Nikt nie wie, kto prowadzi, aż do prezentacji na koniec. Ty widzisz ranking w panelu przez „Ranking na żywo”.</span></label></div></fieldset>`;
const czasHTML = (minuty, zablokowany, napis = "Czas na zadania (min)") => `<div><label for="eMin">${napis}</label><input type="number" id="eMin" min="5" max="20160" step="5" value="${minuty}" ${zablokowany ? "disabled" : ""}></div>
        ${zablokowany ? "" : `<div class="szybkie" aria-label="Gotowe czasy">${[60, 90, 120, 180, 300].map(m => `<button type="button" class="kl" data-min="${m}">${ileTrwa(m)}</button>`).join("")}</div>`}`;
const zadaniaHTML = () => `<section class="obudowa"><h2>Zadania</h2><div id="wybrane"></div>
      <h3 class="dod-tytul">Zadania dodatkowe</h3><p class="nota">Nieobowiązkowe. Kto zdobędzie 100 punktów za każde zadanie z listy powyżej, zobaczy gratulacje, a zaraz po nich te zadania, także gdy punkty są ukryte. Pozostali dowiedzą się o nich, gdy ktoś wyśle pierwsze rozwiązanie, bo w rankingu przybędzie kolumna. Punkty za nie liczą się jak za inne.</p><div id="wybraneDod"></div></section>
    <section class="obudowa szukanie"><h2>Dodaj zadania</h2>
      <div class="zakladki" role="tablist">${[["oij", "OIJ"], ["oi", "OI"], ["tol", "T-Olimpians"], ["cf", "Codeforces"]].map(([z, n]) => `<button type="button" role="tab" data-zrodlo="${z}" aria-selected="${z === szukaj.z}">${n}</button>`).join("")}</div>
      <div class="pola filtry"><div class="szeroko"><label for="sTekst">Szukaj albo wklej link do zadania</label><input type="search" id="sTekst" autocomplete="off" spellcheck="false" value="${esc(szukaj.tekst)}"></div>
        <div class="tl-wybor" data-tol><label for="sTemat">Temat</label><select id="sTemat"></select></div>
        <div data-rating><label for="sSort">Kolejność</label><select id="sSort">${Object.entries(KOLEJNOSC).map(([id, n]) => `<option value="${id}" ${id === szukaj.sort ? "selected" : ""}>${n}</option>`).join("")}</select></div></div>
      <div class="pola filtry">
        <div class="klawisze" role="group" aria-labelledby="etapN" data-olimpiada><b id="etapN">Etap</b><div>${[[1, "I etap"], [2, "II etap"], [3, "III etap"], [0, "Inne"]].map(([e, n]) => `<button type="button" class="kl" data-etap="${e}">${n}</button>`).join("")}</div></div>
        <div class="waskie" data-olimpiada><label for="sEdOd">Od edycji</label><select id="sEdOd"></select></div>
        <div class="waskie" data-olimpiada><label for="sEdDo">Do edycji</label><select id="sEdDo"></select></div></div>
      <div class="pola filtry">
        <div class="klawisze" role="group" aria-labelledby="poziomN" data-olimpiada><b id="poziomN">Trudność</b><div>${POZIOMY.map((n, i) => `<button type="button" class="kl" data-poziom="${i}">${n}</button>`).join("")}</div></div>
        <div class="klawisze" role="group" aria-labelledby="latwoscN" data-tol><b id="latwoscN">Trudność</b><div>${Object.entries(LATWOSC).map(([id, n]) => `<button type="button" class="kl" data-latwosc="${id}">${n}</button>`).join("")}</div></div>
        <div class="waskie" data-rating><label for="sOd">Trudność od</label><input type="number" id="sOd" step="100" min="0" value="${esc(szukaj.od)}"></div>
        <div class="waskie" data-rating><label for="sDo">do</label><input type="number" id="sDo" step="100" min="0" value="${esc(szukaj.do)}"></div></div>
      <label class="ptaszek" id="ukryjL"><input type="checkbox" id="sUkryj" ${szukaj.ukryj ? "checked" : ""}> Ukryj zadania, które ktoś z tej ligi już robił</label>
      <p class="nota" id="skadWiem"></p><p id="kontoSzk"></p>
      <div id="wyniki"></div></section>`;

async function edytor(k, kopia = false){
  const moj = ed = { id: k && !kopia ? k.id : null, stary: k && !kopia ? k : null, zadania: [], dodatkowe: [], zmiana: false };
  let zad = [];
  if(k){
    tresc.innerHTML = `<div class="pusto">Ładowanie…</div>`;
    try{ zad = czysteZadania((await getDoc(zadaniaRef(k.id))).data()); }
    catch(e){ console.error(e); if(ed === moj) tresc.innerHTML = `<div class="pusto">Nie udało się wczytać zadań tego konkursu. Odśwież stronę.</div>`; return; }
    if(ed !== moj) return;
  }
  ed.zadania = zad.filter(z => !z.dod); ed.dodatkowe = zad.filter(z => z.dod);
  robili = null; robiliBlad = false;
  const po = ed.stary && faza(ed.stary) !== "przed";
  const d = k && !kopia ? new Date(k.start) : new Date(new Date(teraz() + 86400000).setHours(17, 0, 0, 0));
  const liga = k ? k.liga : "";
  tresc.innerHTML = `<form id="edytor" novalidate>
    <section class="obudowa"><div class="tytul"><h1>${ed.id ? "Edycja konkursu" : "Nowy konkurs"}</h1><a class="btn-ghost" href="#">Wróć do listy</a></div>
      ${po ? `<p class="nota">Ten konkurs już się zaczął, więc ligi i godziny nie da się zmienić. Resztę możesz poprawić, uczniowie zobaczą to od razu.</p>` : ""}
      <label for="eNazwa">Nazwa</label><input type="text" id="eNazwa" maxlength="80" placeholder="np. Runda 1" value="${esc(k ? k.nazwa : "")}">
      <fieldset ${po ? "disabled" : ""}><legend>Liga</legend><div class="ligi" id="ligi">${LIGI.map(l => `<label style="--lk:${l.kolor}"><input type="radio" name="liga" value="${l.id}" ${l.id === liga ? "checked" : ""}>
        <img src="/img/rangi/klawisz-${l.id}.svg" alt=""><b>${l.nazwa}</b><small data-ilu="${l.id}"></small></label>`).join("")}</div></fieldset>
      <p class="nota" id="ktoStartuje"></p>
      <div class="pola"><div><label for="eDzien">Dzień</label><input type="date" id="eDzien" value="${dzien(d)}" ${po ? "disabled" : ""}></div>
        <div><label for="eGodz">Godzina</label><input type="time" id="eGodz" value="${dw(d.getHours())}:${dw(d.getMinutes())}" ${po ? "disabled" : ""}></div>
        ${czasHTML(k ? k.minuty : 120)}</div>
      ${zasadyHTML(k || {})}
      <label for="eOpis">Opis dla uczestników (nieobowiązkowy)</label><textarea id="eOpis" rows="3" maxlength="600" placeholder="np. Można korzystać z własnych notatek">${esc(k ? k.opis : "")}</textarea></section>

    ${zadaniaHTML()}
    <div class="zapis obudowa"><button class="btn-primary" id="eZapisz">${ed.id ? "Zapisz zmiany" : "Utwórz konkurs"}</button><p id="eInfo" role="status" aria-live="polite"></p></div></form>`;
  rysujLigi(); rysujWybrane(); rysujWyniki(); ustawUkrywanie(); rysujKontoSzk();
  wczytajZrobione(moj);
  wczytajProby(moj);
}

/* ─ runda łączona ─
   ed = { laczona: true, id: "r--…" | null, stare: [konkurs] (zapisane części), liga (otwarta zakładka), zmiana,
          czesci: Map(liga → { wl (czy liga bierze udział), stary: konkurs | null, minuty, punktacja, liczy, ukryjPunkty, ukryjRanking, zadania, dodatkowe }), prezAuto }
   ed.zadania i ed.dodatkowe to zadania ligi z otwartej zakładki, więc lista i wyszukiwarka działają tak samo jak w zwykłym konkursie.
   Zasady przepisujemy z pól do części przy każdej zmianie, bo pola są tylko dla jednej ligi naraz. */

const wlaczone = () => LIGI.map(l => [l.id, ed.czesci.get(l.id)]).filter(([, c]) => c.wl);
/** Czy ta liga już wystartowała (wtedy jej start i prezentacja są nie do ruszenia). */
const zaczeta = c => { const k = c.stary && konkursy.find(x => x.id === c.stary.id); return !!k && faza(k) !== "przed"; };
const ileWLidze = id => zLigi(id).length + otwarteZLigi(id).length;

async function edytorLaczonej(stare, kopia = false, liga = ""){
  const moj = ed = { laczona: true, id: stare.length && !kopia ? stare[0].grupa : null, stare: kopia ? [] : stare, liga: "", zmiana: false, prezAuto: !stare.length, czesci: new Map(),
    get zadania(){ return this.liga ? this.czesci.get(this.liga).zadania : []; }, get dodatkowe(){ return this.liga ? this.czesci.get(this.liga).dodatkowe : []; } };
  tresc.innerHTML = `<div class="pusto">Ładowanie…</div>`;
  let zad;
  try{ zad = await Promise.all(stare.map(async k => czysteZadania((await getDoc(zadaniaRef(k.id))).data()))); }
  catch(e){ console.error(e); if(ed === moj) tresc.innerHTML = `<div class="pusto">Nie udało się wczytać zadań tej rundy. Odśwież stronę.</div>`; return; }
  if(ed !== moj) return;
  for(const l of LIGI){
    const i = stare.findIndex(k => k.liga === l.id), k = stare[i];
    ed.czesci.set(l.id, { wl: !!k, nazwa: k ? wlasnaNazwa(k) : "", stary: k && !kopia ? k : null, trwa: k ? k.trwa : 120, punktacja: k ? k.punktacja : "oi", liczy: k ? k.liczy : "najlepsze", ukryjPunkty: !!k && k.ukryjPunkty, ukryjRanking: !!k && k.ukryjRanking,
      zadania: k ? zad[i].filter(z => !z.dod) : [], dodatkowe: k ? zad[i].filter(z => z.dod) : [] });
  }
  ed.liga = liga || (stare.length ? stare[0].liga : "");
  robili = null; robiliBlad = false;
  const k = stare[0], po = ed.stare.some(x => faza(x) !== "przed"), kon = k && !kopia ? new Date(koniec(k)) : new Date(new Date(teraz() + 86400000).setHours(20, 0, 0, 0));
  tresc.innerHTML = `<form id="edytor" novalidate>
    <section class="obudowa"><div class="tytul"><div><h1>${ed.id ? "Edycja rundy łączonej" : "Runda łączona"}</h1><p class="nota">Kilka lig naraz. Każda ma swoje zadania, zasady i czas, a wszystkie kończą w tej samej chwili.</p></div><a class="btn-ghost" href="#">Wróć do listy</a></div>
      ${po ? `<p class="uwaga">Ta runda już trwa, więc lig ani dnia nie da się zmienić. Możesz przesunąć wspólny koniec: ligom, które już piszą, zmieni się czas na zadania, a pozostałym godzina startu.</p>` : ""}
      <label for="eNazwa">Wspólna nazwa</label><input type="text" id="eNazwa" maxlength="80" placeholder="np. Runda 1" value="${esc(k ? k.runda : "")}">
      <fieldset ${po ? "disabled" : ""}><legend>Ligi w tej rundzie</legend><div class="ligi" id="ligi">${LIGI.map(l => `<label style="--lk:${l.kolor}"><input type="checkbox" name="ligi" value="${l.id}" ${ed.czesci.get(l.id).wl ? "checked" : ""}>
        <img src="/img/rangi/klawisz-${l.id}.svg" alt=""><b>${l.nazwa}</b><small data-ilu="${l.id}"></small></label>`).join("")}</div></fieldset>
      <p class="nota" id="ktoStartuje"></p>
      <fieldset id="nazwyLig"></fieldset>
      <div class="pola"><div><label for="eDzien">Dzień</label><input type="date" id="eDzien" value="${dzien(kon)}" ${po ? "disabled" : ""}></div>
        <div><label for="eGodz">Wspólny koniec</label><input type="time" id="eGodz" value="${dw(kon.getHours())}:${dw(kon.getMinutes())}"></div>
        <div><label for="ePrez">Prezentacja na początku (min)</label><input type="number" id="ePrez" min="1" max="30" value="${k ? Math.round(k.prez / 60000) : 1}"></div></div>
      <p class="nota" id="ilePrez"></p>
      <div id="plan"></div>
      <label for="eOpis">Opis dla uczestników (nieobowiązkowy)</label><textarea id="eOpis" rows="3" maxlength="600" placeholder="np. Można korzystać z własnych notatek">${esc(k ? k.opis : "")}</textarea></section>

    <div class="lg-zakladki" id="zakladkiLig" role="tablist" aria-label="Liga, którą ustawiasz"></div>
    <div id="czescLigi"><section class="obudowa" id="zasady"></section>
    ${zadaniaHTML()}</div>
    <div class="zapis obudowa"><button class="btn-primary" id="eZapisz">${ed.id ? "Zapisz zmiany" : "Utwórz rundę"}</button><p id="eInfo" role="status" aria-live="polite"></p></div></form>`;
  rysujCzesc(); rysujLigi(); rysujNazwy(); rysujKontoSzk();
  wczytajZrobione(moj);
  wczytajProby(moj);
}
/** Pola z własną nazwą każdej ligi. Rysowane tylko przy zmianie wyboru lig, żeby pisanie nie gubiło kursora. */
function rysujNazwy(){
  const l = wlaczone(), el = $("#nazwyLig");
  el.hidden = !l.length;
  el.innerHTML = `<legend>Własne nazwy lig (nieobowiązkowe)</legend><div class="lg-nazwy">${l.map(([id, c]) => `<label style="--lk:${ligaOf(id).kolor}"><img src="/img/rangi/klawisz-${id}.svg" alt=""><b>${ligaOf(id).nazwa}</b>
    <input type="text" maxlength="80" data-nazwa-ligi="${id}" value="${esc(c.nazwa)}"></label>`).join("")}</div><p class="nota">Pod tą nazwą liga widzi swoją rundę w terminarzu, na stronie konkursu i na wykresie ratingu. Puste pole to wspólna nazwa.</p>`;
  podpowiedzNazwy();
}
const podpowiedzNazwy = () => { for(const el of tresc.querySelectorAll("[data-nazwa-ligi]")) el.placeholder = $("#eNazwa").value.trim() || "Wspólna nazwa"; };
/** Zakładka ligi: jej czas, zasady i zadania. */
function rysujCzesc(){
  const c = ed.czesci.get(ed.liga), l = ligaOf(ed.liga);
  $("#czescLigi").hidden = !c;
  if(!c) return;
  $("#zasady").innerHTML = `<h2>Zasady: ${l.nazwa}</h2><div class="pola">${czasHTML(c.trwa, zaczeta(c), "Czas rundy (min)")}</div><p class="nota">${zaczeta(c) ? "Ta liga już pisze. Jej czas zmienisz, przesuwając wspólny koniec." : "Razem z prezentacją, od której runda się zaczyna."}</p>
    ${zasadyHTML(c)}${wlaczone().length > 1 ? `<button type="button" class="kl" data-zasady-wszedzie>Ustaw te same zasady we wszystkich ligach</button>` : ""}`;
  $("#wybrane").previousElementSibling.textContent = "Zadania: " + l.nazwa;
  tresc.querySelector(".szukanie h2").textContent = "Dodaj zadania: " + l.nazwa;
  rysujWybrane(); rysujWyniki(); ustawUkrywanie();
}
function zapamietajZasady(){
  const c = ed.czesci.get(ed.liga);
  if(!c) return;
  if(!zaczeta(c)) c.trwa = Math.round(+$("#eMin").value) || 0;
  Object.assign(c, { punktacja: $('#edytor input[name="punktacja"]:checked').value, liczy: $('#edytor input[name="liczy"]:checked').value, ukryjPunkty: $("#eBezPunktow").checked, ukryjRanking: $("#eBezRankingu").checked });
}
function przelaczLige(id, wl){
  ed.czesci.get(id).wl = wl;
  if(wl) ed.liga = id;
  else if(ed.liga === id) ed.liga = (wlaczone()[0] || [""])[0];
  rysujCzesc(); rysujLigi(); rysujNazwy();
}
const koniecRundy = () => new Date($("#eDzien").value + "T" + $("#eGodz").value).getTime();
const planRundy = () => ulozPlan(koniecRundy(), Math.round(+$("#ePrez").value) * 60000, wlaczone().map(([liga, c]) => ({ liga, trwa: c.trwa, stala: zaczeta(c) ? c.stary : null })));
/** Wszystko, co zależy od wyboru lig, godzin i liczby zadań: kto startuje, długość prezentacji, plan startów i zakładki. */
function rysujLaczona(){
  if(!$("#plan")) return;
  const l = wlaczone(), n = l.reduce((s, [id]) => s + ileWLidze(id), 0), sa = uczniowieSa && !uczniowieBlad;
  if(ed.prezAuto && sa && l.length) $("#ePrez").value = minutyPrezentacji(n, l.length);
  $("#ktoStartuje").textContent = uczniowieBlad ? "Nie udało się wczytać uczniów, więc nie wiem, kto jest w której lidze. Odśwież stronę."
    : l.length < 2 ? "Zaznacz przynajmniej dwie ligi. Wystartują w nich wszyscy, ligę każdy wybiera sobie sam."
    : !sa ? "Wczytuję uczniów…" : n ? "Razem " + ileOsob(n) + ". Na starcie każdej ligi pokażą się wszyscy, od najłatwiejszej ligi do najtrudniejszej." : "Nikt nie jest jeszcze w tych ligach.";
  const prez = Math.round(+$("#ePrez").value) * 60000, sek = (tempoLaczonej(prez, n, l.length).osoba / 1000).toFixed(1).replace(".", ",").replace(",0", "");
  $("#ilePrez").textContent = !sa || !n || l.length < 2 || !(prez > 0) ? "Ta sama prezentacja otwiera rundę każdej ligi i wlicza się w jej czas." : `Ta sama prezentacja otwiera rundę każdej ligi i wlicza się w jej czas. Każdy uczestnik jest na ekranie ok. ${sek} s.`;
  $("#plan").innerHTML = l.length ? planHTML(planRundy(), koniecRundy()) : "";
  $("#zakladkiLig").hidden = !l.length;
  $("#zakladkiLig").innerHTML = l.map(([id, c]) => `<button type="button" role="tab" data-czesc="${id}" aria-selected="${id === ed.liga}" style="--lk:${ligaOf(id).kolor}"><img src="/img/rangi/klawisz-${id}.svg" alt=""><span><b>${ligaOf(id).nazwa}</b><small${c.zadania.length ? "" : ` class="brak"`}>${c.zadania.length ? ileZadan(c.zadania.length) + (c.dodatkowe.length ? " + " + c.dodatkowe.length : "") : "brak zadań"}</small></span></button>`).join("");
}
async function zapiszLaczona(){
  const info = (t, zle, liga) => { if(liga && liga !== ed.liga){ ed.liga = liga; rysujCzesc(); rysujLaczona(); } const el = $("#eInfo"); el.textContent = t; el.className = zle ? "blad" : ""; };
  const usuniete = ed.stare.filter(k => !konkursy.some(x => x.id === k.id));
  if(usuniete.length) return info("Ta runda została w międzyczasie usunięta.", true);
  zapamietajZasady();
  const nazwa = $("#eNazwa").value.trim(), opis = $("#eOpis").value.trim(), kon = koniecRundy(), minPrez = Math.round(+$("#ePrez").value), l = wlaczone(), plan = planRundy(), t = teraz();
  if(!nazwa){ $("#eNazwa").focus(); return info("Wpisz wspólną nazwę rundy.", true); }
  if(l.length < 2) return info("Zaznacz przynajmniej dwie ligi.", true);
  if(!Number.isFinite(kon)) return info("Ustaw dzień i godzinę końca.", true);
  if(kon < t + 60000) return info("Ta godzina końca już minęła. Ustaw późniejszą.", true);
  if(!(minPrez >= 1 && minPrez <= 30)) return info("Prezentacja musi trwać od 1 do 30 minut.", true);
  for(const [i, [id, c]] of l.entries()){
    const p = plan[i], n = "Liga " + ligaOf(id).nazwa + ": ";
    if(!(p.minuty >= 5 && p.trwa <= 20160)) return info(n + (p.zaczeta ? "po tej zmianie miałaby mniej niż 5 minut na zadania." : `runda musi trwać od ${minPrez + 5} minut (prezentacja i 5 minut na zadania) do 14 dni.`), true, id);
    if(!p.zaczeta && p.start < t + 30000) return info(n + `musiałaby zacząć o ${godzina(p.start)}, a ta godzina już minęła. Przesuń wspólny koniec albo daj jej mniej czasu.`, true, id);
    if(!c.zadania.length) return info(n + "dodaj przynajmniej jedno zadanie.", true, id);
    if([...c.zadania, ...c.dodatkowe].some(z => !z.nazwa.trim())) return info(n + "jedno z zadań nie ma nazwy.", true, id);
  }
  const moj = ed, grupa = ed.id || nowaGrupa(nazwa), b = writeBatch(db), zapisz = l => l.map(z => doBazy({ ...z, nazwa: z.nazwa.trim() }));
  for(const [i, [liga, c]] of l.entries()){
    const p = plan[i], id = c.stary ? c.stary.id : idCzesci(grupa, liga);
    const wspolne = { nazwa: c.nazwa.trim() || nazwa, runda: nazwa, opis, trwa: p.trwa, minuty: p.minuty, punktacja: c.punktacja, liczy: c.liczy, ukryjPunkty: c.ukryjPunkty, ukryjRanking: c.ukryjRanking, ile: c.zadania.length, dodatkowe: c.dodatkowe.length, wersja: t };
    if(p.zaczeta) b.update(konkursRef(id), wspolne);
    else b.set(konkursRef(id), { ...wspolne, liga, grupa, start: p.start, prez: minPrez * 60000, utworzono: c.stary ? c.stary.utworzono : t });
    b.set(zadaniaRef(id), { lista: zapisz(c.zadania), dodatkowe: zapisz(c.dodatkowe) });
  }
  // liga odznaczona przed startem: nie ma jeszcze żadnych wyników, więc znika sam konkurs z zadaniami
  for(const k of ed.stare) if(!l.some(([id]) => id === k.liga)){ b.delete(konkursRef(k.id)); b.delete(zadaniaRef(k.id)); }
  const przycisk = $("#eZapisz");
  przycisk.disabled = true;
  info("Zapisuję…");
  try{ await b.commit(); }
  catch(e){ console.error(e); przycisk.disabled = false; return info("Nie udało się zapisać rundy. Spróbuj ponownie.", true); }
  (async () => { for(const [id] of l) await dopiszKarty(id); })().catch(e => console.error("Karty:", e));
  if(ed === moj){ ed = null; location.hash = ""; trasa(); }
  dymek(moj.id ? "Zapisano zmiany" : "Runda utworzona. Uczniowie już ją widzą.");
}

/* w rankingu widać punkty, więc ukryte punkty ukrywają go zawsze */
function ustawUkrywanie(){
  const r = $("#eBezRankingu"), zmusza = $("#eBezPunktow").checked;
  if(zmusza && !r.disabled) r.dataset.bylo = r.checked ? "1" : "";
  if(!zmusza && r.disabled) r.checked = !!r.dataset.bylo;
  else if(zmusza) r.checked = true;
  r.disabled = zmusza;
}
const wybranaLiga = () => { if(ed.laczona || ed.mistrz) return ed.liga; const r = $('#edytor input[name="liga"]:checked'); return r ? r.value : ""; };

function rysujLigi(){
  if(ed && ed.mistrz) return ed.rysujLudzi && ed.rysujLudzi();
  for(const el of tresc.querySelectorAll("[data-ilu]")){
    el.textContent = uczniowieSa ? ileOsob(zLigi(el.dataset.ilu).length + otwarteZLigi(el.dataset.ilu).length) : "";
  }
  if(ed && ed.laczona) return rysujLaczona();
  const el = $("#ktoStartuje"), l = wybranaLiga();
  if(!el) return;
  const kto = zLigi(l), o = otwarteZLigi(l).length, n = kto.length + o;
  el.textContent = uczniowieBlad ? "Nie udało się wczytać uczniów, więc nie wiem, kto jest w której lidze. Odśwież stronę."
    : !l ? "Wystartują wszyscy z wybranej ligi. Ligę każdy wybiera sobie sam."
    : !uczniowieSa ? "Wczytuję uczniów…"
    : !n ? "Nikt nie jest jeszcze w tej lidze."
    : `Startują: ${[kto.map(u => u.imie).join(", "), o ? ileOsob(o) + " z kont otwartych" : ""].filter(Boolean).join(" i ")}. Prezentacja banerów potrwa ok. ${Math.round(dlugoscPrezentacji(n) / 1000)} s, a czas na zadania liczy się dopiero po niej.`;
}
/** Kto robił to zadanie: { zrobione, proby, spoza } (imiona uczniów i nicki kont otwartych). Dwa pierwsze to wybrana liga, a bez wybranej ligi wszyscy. Zablokowane konta nie startują, więc się nie liczą. */
function ktoRobil(z){
  const r = { zrobione: [], proby: [], spoza: [] }, liga = wybranaLiga();
  for(const [hash, ok] of (robili && robili.get(kluczZadania(z))) || []){
    const u = uczniowie.get(hash) || konta.get(hash);
    if(u && !u.blokada) (liga && u.liga !== liga ? r.spoza : ok ? r.zrobione : r.proby).push(u.imie + (liga && u.liga !== liga && !ok ? " (próba)" : ""));
  }
  return r;
}
const wymien = l => l.slice(0, 15).join(", ") + (l.length > 15 ? " i jeszcze " + ileOsob(l.length - 15) : "");
const robilHTML = z => {
  const r = ktoRobil(z), t = (klasa, opis, l) => l.length ? `<em class="${klasa}">${opis}: ${esc(wymien(l))}</em>` : "";
  const h = t("robione", "Zrobione", r.zrobione) + t("probowane", "Próbowane", r.proby) + t("spoza", "Spoza ligi", r.spoza);
  return h && `<span class="kto-robil">${h}</span>`;
};
/** Zdanie nad listą zadań: skąd bierzemy te imiona i o kim wiadomo mniej. */
function skadWiem(){
  if(uczniowieBlad) return "Nie udało się wczytać uczniów, więc nie wiem, kto które zadanie robił. Odśwież stronę.";
  if(!robili) return "Sprawdzam, kto które zadanie już robił…";
  if(szukaj.z === "tol") return skadWiemTol();
  const liga = wybranaLiga(), bez = [...uczniowie.values()].filter(u => (!liga || u.liga === liga) && !u.szkopul).map(u => u.imie);
  const nieznane = [...konta.values()].filter(u => (liga ? u.liga === liga : u.liga) && !u.blokada && !u.szkopul).map(u => u.imie);
  return (robiliBlad ? "Nie udało się wczytać części danych, więc przy niektórych zadaniach może brakować imion. " : "")
    + "Przy zadaniach widać, kto już je robił: według Szkopuła, odhaczonych zadań na listach postępów i wcześniejszych konkursów."
    + (bez.length ? " Bez połączonego Szkopuła: " + bez.join(", ") + "." : "")
    + (nieznane.length ? " Konta z zewnątrz, których zadań ze Szkopuła jeszcze nie znamy: " + wymien(nieznane) + ". Dopiszą się, gdy wejdą na /liga/ i połączą Szkopuł." : "");
}

function skadWiemTol(){
  const liga = wybranaLiga(), nieznane = [...konta.values()].filter(u => (liga ? u.liga === liga : u.liga) && !u.blokada && !u.tol).map(u => u.imie);
  return (robiliBlad ? "Nie udało się wczytać części danych, więc przy niektórych zadaniach może brakować imion. " : "")
    + "Przy zadaniach widać, kto już je zrobił: na stronie T-Olimpians po zalogowaniu na konto, na liście postępów albo we wcześniejszych konkursach."
    + (nieznane.length ? " Konta z zewnątrz, których zadań stąd jeszcze nie znamy: " + wymien(nieznane) + ". Dopiszą się, gdy wejdą na /liga/." : "");
}

/* ─ dzień próbny ─
   Pole „proba” w zadania-oi.json i zadania-oij.json: true = zadanie z dnia próbnego, null = nie wiadomo (dawne OIG bez zachowanych tabel wyników), brak pola = zadanie z zawodów.
   Nie zapisujemy go w konkursie, bo zadania konkursu czytają też uczestnicy; przy zapisanych zadaniach szukamy go od nowa na listach. */
const probaZadania = z => {
  if(z.z !== "szkopul") return;
  for(const s of ["oi", "oij"]){ const x = Array.isArray(zrodla[s]) && zrodla[s].find(x => x.id === z.id); if(x) return x.proba; }
};
const probaHTML = z => { const p = probaZadania(z); return p ? `<em class="proba">Dzień próbny</em>` : p === null ? `<em class="proba-nw">nie wiadomo, czy z dnia próbnego</em>` : ""; };
async function wczytajProby(moj){
  if(!(moj.czesci ? [...moj.czesci.values()] : moj.mistrz ? [{ zadania: Object.values(moj.zad).flat(), dodatkowe: [] }] : [moj]).some(x => [...x.zadania, ...x.dodatkowe].some(z => z.z === "szkopul"))) return;
  await Promise.allSettled([zrodlo("oi"), zrodlo("oij")]);
  if(ed === moj) rysujWybrane();
}

function rysujWybrane(){
  if(!$("#wybrane")) return;
  const spis = (co, od) => `<ol class="wybrane">${ed[co].map((z, i) => `<li><b>${String.fromCharCode(65 + od + i)}</b>
      <div><input type="text" value="${esc(z.nazwa)}" data-nazwa="${i}" data-co="${co}" maxlength="120" aria-label="Nazwa zadania ${String.fromCharCode(65 + od + i)}"><small><a href="${esc(ADRES[z.z](z.id))}" target="_blank" rel="noopener">${esc(z.skad || "Zadanie")}</a>${probaHTML(z)}${robilHTML(z)}</small></div>
      <span><button type="button" class="kl" data-gora="${i}" data-co="${co}" aria-label="Wyżej" ${i ? "" : "disabled"}>↑</button><button type="button" class="kl" data-dol="${i}" data-co="${co}" aria-label="Niżej" ${i < ed[co].length - 1 ? "" : "disabled"}>↓</button><button type="button" class="kl" data-wyjmij="${i}" data-co="${co}">Usuń</button></span></li>`).join("")}</ol>`;
  $("#wybrane").innerHTML = ed.zadania.length ? spis("zadania", 0) : `<div class="pusto">Wybierz zadania z listy poniżej. Uczniowie zobaczą je dopiero po prezentacji.</div>`;
  $("#wybraneDod").innerHTML = ed.dodatkowe.length ? spis("dodatkowe", ed.zadania.length) : `<div class="pusto">Bez zadań dodatkowych. Dodasz je z listy poniżej przyciskiem „Dodatkowe”.</div>`;
}

/* ─ skąd zadania ─ */

const rzymska = n => { let s = ""; for(const [v, r] of [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while(n >= v){ s += r; n -= v; } return s; };
const pobierz = async url => { const r = await fetch(url); if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); };
/* edycja I OI to 1993/1994, a I OIJ (wtedy OIG) to 2006/2007 */
const rokSzkolny = (z, n) => { const r = n + (z === "oi" ? 1992 : 2005); return r + "/" + (r + 1); };
/* data służy tylko do sortowania: nowsza edycja później, a w edycji kolejne etapy po sobie */
const olimpiada = (nazwa, l) => l.map(x => ({
  z: "szkopul", etap: x.stage || 0, edycja: x.year, lata: rokSzkolny(nazwa.toLowerCase(), x.year), data: x.year * 10 + (x.stage || 0), id: (/\/problem\/([^/]+)/.exec(x.url) || [])[1], nazwa: x.name.replace(/^Zadanie /, ""), rating: x.rating, tagi: x.tags || [], proba: x.proba,
  skad: rzymska(x.year) + " " + nazwa + (x.stage ? ", etap " + x.stage : "")
})).filter(x => x.id);
const WCZYTAJ = {
  oij: async () => olimpiada("OIJ", await pobierz("/zadania-oij.json")),
  oi: async () => olimpiada("OI", await pobierz("/zadania-oi.json")),
  tol: () => wczytajTol(pobierz),
  cf: async () => {
    const d = await pobierz("https://codeforces.com/api/problemset.problems");
    return d.result.problems.filter(p => p.contestId && /^[A-Z]\d?$/.test(p.index)).map(p => ({ z: "cf", id: p.contestId + "/" + p.index, nazwa: p.name, data: p.contestId, rating: p.rating || 0, tagi: p.tags || [], skad: "Codeforces " + p.contestId + p.index }));
  }
};
async function zrodlo(z){
  if(Array.isArray(zrodla[z])) return zrodla[z];
  if(!zrodla[z]) zrodla[z] = WCZYTAJ[z]().then(l => (zrodla[z] = l), e => { delete zrodla[z]; throw e; });
  return zrodla[z];
}
/** To, co trafia do bazy: bez pól z wyszukiwarki, a przy T-Olimpians z treścią (podpowiedź zostaje w zadaniach tematycznych). */
function doBazy(z){
  const t = z.zrodlo, w = { z: z.z, id: z.id, nazwa: z.nazwa, skad: z.skad || "" };
  if(z.z !== "tol") return w;
  if(!t) return { ...w, czas: z.czas, pamiec: z.pamiec, testy: z.testy, tresc: z.tresc, wejscie: z.wejscie, wyjscie: z.wyjscie, ograniczenia: z.ograniczenia, przyklady: z.przyklady };   // z zapisanego konkursu
  return { ...w, czas: t.time_limit || "", pamiec: t.memory_limit || "", testy: t.tests_count, tresc: t.statement || [], wejscie: t.input_format || [], wyjscie: t.output_format || [],
    ograniczenia: t.constraints || [], przyklady: (t.examples || []).map(e => ({ we: e.input || "", wy: e.output || "" })) };
}
/** Link → zadanie. Szkopuł spoza list OI/OIJ też działa, tylko nazwę trzeba dopisać samemu. */
async function zLinku(t){
  const klucz = kluczZLinku(t), z = klucz.slice(0, klucz.indexOf(":")), id = klucz.slice(z.length + 1);
  if(z === "szkopul"){
    const [a, b] = await Promise.all([zrodlo("oij"), zrodlo("oi")]);
    return [...a, ...b].find(x => x.id === id) || { z, id, nazwa: "Zadanie ze Szkopuła", skad: "Szkopuł", tagi: [] };
  }
  if(z === "cf"){
    const l = await zrodlo("cf").catch(() => []);
    return l.find(x => x.id === id) || { z, id, nazwa: "Zadanie z Codeforces", skad: "Codeforces " + id.replace("/", ""), tagi: [] };
  }
  if(z === "tol") return (await zrodlo("tol")).find(x => x.id === id) || null;
  return null;
}

const norma = s => String(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "");

/* ─ filtry i kolejność ─ */

const KOLEJNOSC = { nowe: "Od najnowszych", stare: "Od najstarszych", latwe: "Od najłatwiejszych", trudne: "Od najtrudniejszych" };
const POZIOMY = ["Łatwe", "Średnie", "Trudne", "Bardzo trudne"];
const PROGI = { oi: [3800, 4500, 5200], oij: [1900, 2500, 3100] };      // ostatnia trudność poziomu; te same progi co w zadania-oi-oij.html
const zakresPoziomu = (z, i) => ({ od: i ? String(PROGI[z][i - 1] + 1) : "", do: i < 3 ? String(PROGI[z][i]) : "" });
/** Numer poziomu, który dokładnie odpowiada wpisanym „od” i „do”, albo -1. */
const wybranyPoziom = () => PROGI[szukaj.z] ? POZIOMY.findIndex((_, i) => { const p = zakresPoziomu(szukaj.z, i); return p.od === szukaj.od && p.do === szukaj.do; }) : -1;
const poziomZadania = z => { const i = PROGI[szukaj.z].findIndex(x => z.rating <= x); return POZIOMY[i < 0 ? 3 : i].toLowerCase(); };
const saFiltry = () => { const s = szukaj; return !!(s.tekst.trim() || (s.z === "tol" ? s.latwosc : s.od || s.do) || PROGI[s.z] && (s.etapy.length || s.edOd || s.edDo)); };
function ustawZakres(p){ szukaj.od = $("#sOd").value = p.od; szukaj.do = $("#sDo").value = p.do; }
function zmienZrodlo(z){
  const poziom = wybranyPoziom();
  if(z === szukaj.z) return;
  // „Trudne” w OI i w OIJ to inne liczby, a edycje mają inną numerację
  Object.assign(szukaj, { z, ile: 30, edOd: "", edDo: "" });
  if(z !== "oij") szukaj.etapy = szukaj.etapy.filter(Boolean);
  if(poziom >= 0) ustawZakres(PROGI[z] ? zakresPoziomu(z, poziom) : { od: "", do: "" });
  rysujWyniki();
}
function wyczyscFiltry(){
  Object.assign(szukaj, { tekst: "", etapy: [], edOd: "", edDo: "", ile: 30, latwosc: "" });
  $("#sTekst").value = "";
  tematDlaTekstu();
  ustawZakres({ od: "", do: "" });
  rysujWyniki();
}
/** Szukamy zawsze we wszystkich tematach naraz (potem można zawęzić), a po skasowaniu tekstu wracamy do tematu sprzed szukania. */
function tematDlaTekstu(){
  const s = szukaj;
  if(s.tekst.trim()){ if(s.temat) s.ostatni = s.temat; s.temat = ""; }
  else if(!s.temat) s.temat = s.ostatni || null;
}
function rysujFiltry(){
  const s = szukaj, poziom = wybranyPoziom();
  for(const x of tresc.querySelectorAll("[data-rating]")) x.hidden = s.z === "tol";
  for(const x of tresc.querySelectorAll("[data-olimpiada]")) x.hidden = !PROGI[s.z];
  for(const x of tresc.querySelectorAll("[data-tol]")) x.hidden = s.z !== "tol";
  for(const b of tresc.querySelectorAll("[data-latwosc]")) b.setAttribute("aria-pressed", b.dataset.latwosc === s.latwosc);
  if(s.z === "tol" && Array.isArray(zrodla.tol)){
    const el = $("#sTemat");
    if(!el.options.length) el.innerHTML = `<option value="">Wszystkie tematy</option>` + dzialy(zrodla.tol).map(d => `<optgroup label="${esc(d.dzial)}">${d.tematy.map(t => `<option value="${esc(t.tid)}">${esc(t.temat)}</option>`).join("")}</optgroup>`).join("");
    if(s.temat === null) s.temat = zrodla.tol[0].tid;
    el.value = s.temat;
  }
  for(const b of tresc.querySelectorAll("[data-zrodlo]")) b.setAttribute("aria-selected", b.dataset.zrodlo === s.z);
  for(const b of tresc.querySelectorAll("[data-etap]")){ b.setAttribute("aria-pressed", s.etapy.includes(+b.dataset.etap)); if(b.dataset.etap === "0") b.hidden = s.z !== "oij"; }
  for(const b of tresc.querySelectorAll("[data-poziom]")) b.setAttribute("aria-pressed", +b.dataset.poziom === poziom);
  if(!PROGI[s.z] || !Array.isArray(zrodla[s.z])) return;
  const edycje = [...new Set(zrodla[s.z].map(z => z.edycja))].sort((a, b) => b - a);
  for(const [id, pole, brak] of [["#sEdOd", "edOd", "najstarszej"], ["#sEdDo", "edDo", "najnowszej"]]){
    const el = $(id);
    if(el.dataset.z !== s.z){
      el.dataset.z = s.z;
      el.innerHTML = `<option value="">${brak}</option>` + edycje.map(n => `<option value="${n}">${rzymska(n)} (${rokSzkolny(s.z, n)})</option>`).join("");
    }
    el.value = s[pole];
  }
}
function posortuj(l){
  const s = szukaj.sort, znak = s === "nowe" || s === "trudne" ? -1 : 1, wgDaty = s === "nowe" || s === "stare";
  return l.sort((a, b) => wgDaty ? znak * (a.data - b.data) || a.rating - b.rating
    : !a.rating - !b.rating || znak * (a.rating - b.rating) || b.data - a.data);      // bez podanej trudności zawsze na końcu
}

let rysowanie = 0;
async function rysujWyniki(){
  const el = $("#wyniki"), nr = ++rysowanie;
  if(!el) return;
  $("#skadWiem").textContent = skadWiem();
  const s = szukaj, link = /^https?:\/\//.test(s.tekst.trim());
  rysujFiltry();
  let l;
  if(!Array.isArray(zrodla[s.z]) || link) el.innerHTML = `<div class="pusto">Ładowanie…</div>`;
  try{
    if(link){ const z = await zLinku(s.tekst.trim()); l = z ? [z] : []; }
    else{
      const slowa = norma(s.tekst).split(/\s+/).filter(Boolean), od = +s.od || 0, po = +s.do || Infinity, olimp = !!PROGI[s.z];
      const edycje = [+s.edOd || 0, +s.edDo || Infinity].sort((a, b) => a - b);      // odwrotnie wybrane „od” i „do” też działają
      l = (await zrodlo(s.z)).filter(z => {
        if(s.z === "tol" ? s.latwosc && z.poziom !== s.latwosc : z.rating < od || z.rating > po) return false;
        if(olimp && (s.etapy.length && !s.etapy.includes(z.etap) || z.edycja < edycje[0] || z.edycja > edycje[1])) return false;
        const opis = z.opis ||= norma([z.nazwa, z.skad, z.dzial, z.temat, z.krok, z.proba ? "dzień próbny" : "", z.lata || "", z.tagi.join(" "), z.id].join(" "));
        return slowa.every(x => opis.includes(x));
      });
      if(s.z !== "tol") posortuj(l);
    }
  }catch(e){
    console.error("Zadania:", e);
    if(nr === rysowanie) el.innerHTML = `<div class="pusto">Nie udało się wczytać zadań. <button type="button" class="link" data-ponow>Spróbuj ponownie</button></div>`;
    return;
  }
  if(nr !== rysowanie) return;
  rysujFiltry();                       // lista edycji jest znana dopiero po wczytaniu zadań
  const jest = new Set((ed.mistrz ? Object.values(ed.zad).flat() : [...ed.zadania, ...ed.dodatkowe]).map(kluczZadania));
  if(s.z === "tol" && !link) return rysujTol(el, l, jest);
  delete el.dataset.widok;
  pasujace = l;
  const przed = l.length;
  if(s.ukryj && !link) l = l.filter(z => { const r = ktoRobil(z); return !r.zrobione.length && !r.proby.length; });
  const ukryte = przed - l.length;
  const probnych = l.filter(z => z.proba).length, czysc = !link && saFiltry() ? ` <button type="button" class="link" data-czysc>Wyczyść filtry</button>` : "";
  el.innerHTML = !l.length ? `<div class="pusto">${link ? "Nie rozpoznaję tego linku. Działają linki do zadań ze Szkopuła, Codeforces i zadań tematycznych T-Olimpians." : ukryte ? "Wszystkie pasujące zadania ktoś z tej ligi już robił." : "Nic nie pasuje do wyszukiwania."}${czysc}</div>`
    : `<p class="nota">${ileZadan(l.length)}${ukryte ? `, a ${ukryte} ${plural(ukryte, "ukryte", "ukryte", "ukrytych")}, bo ktoś już robił` : ""}${probnych ? ` · ${probnych} z dnia próbnego` : ""}${czysc && " ·" + czysc}</p>
      <ul class="znalezione">${l.slice(0, s.ile).map(z => wierszHTML(z, jest, z.temat ? [z.dzial, z.temat, z.krok, LATWOSC[z.poziom]] : [z.skad, z.lata, z.rating ? "trudność " + z.rating + (z.lata && PROGI[s.z] ? " (" + poziomZadania(z) + ")" : "") : "", z.tagi.slice(0, 4).join(", ")])).join("")}</ul>
      ${l.length > s.ile ? `<button type="button" class="btn-ghost" data-wiecej>Pokaż więcej</button>` : ""}`;
  znalezione = new Map(l.slice(0, s.ile).map(z => [kluczZadania(z), z]));
}
let znalezione = new Map(), pasujace = [];      // pokazane na liście i wszystkie, które pasują do filtrów
const wierszHTML = (z, jest, opis) => `<li><div><b>${esc(z.nazwa)}</b>${z.proba ? " " + probaHTML(z) : ""}<small>${esc(opis.filter(Boolean).join(" · "))}${z.proba ? "" : probaHTML(z)}${robilHTML(z)}</small></div>
        <a href="${esc(ADRES[z.z](z.id))}" target="_blank" rel="noopener">Treść</a>${jest.has(kluczZadania(z)) ? `<span class="jest">Dodane</span>` : `<span><button type="button" class="kl zielony" data-dodaj="${esc(kluczZadania(z))}" data-co="zadania">Dodaj</button><button type="button" class="kl" data-dodaj="${esc(kluczZadania(z))}" data-co="dodatkowe">Dodatkowe</button></span>`}</li>`;

/** Zadania T-Olimpians: po lewej spis działów i tematów, po prawej wybrany temat krok po kroku albo zadania ze wszystkich tematów (szukanie).
    l = zadania pasujące do tekstu i trudności, w kolejności z zadania-tol.js. */
function rysujTol(el, l, jest){
  const s = szukaj, filtry = saFiltry(), robiacy = new Map(l.map(z => [z, ktoRobil(z)]));
  const zrobione = l => l.filter(z => robiacy.get(z).zrobione.length).length, wTemacie = l => s.temat ? l.filter(z => z.tid === s.temat) : l;
  const wolne = s.ukryj ? l.filter(z => { const r = robiacy.get(z); return !r.zrobione.length && !r.proby.length; }) : l;
  pasujace = wTemacie(l);
  const moje = wTemacie(wolne), ukryte = pasujace.length - moje.length, tematy = new Map();
  for(const z of wolne){ if(!tematy.has(z.tid)) tematy.set(z.tid, []); tematy.get(z.tid).push(z); }

  // przy odświeżeniu tego samego widoku zostają rozwinięte kroki, przewinięcie spisu i zaznaczony klawisz
  const widok = JSON.stringify([s.temat, s.tekst, s.latwosc, s.ukryj]), byly = el.dataset.widok === widok ? [...el.querySelectorAll("details")] : [], otwarte = byly.length ? new Set(byly.filter(d => d.open).map(d => d.dataset.krok)) : null;
  const spis = el.querySelector(".tl-spis"), gora = spis ? spis.scrollTop : 0, fokus = el.contains(document.activeElement) ? document.activeElement.dataset.temat : undefined;
  el.dataset.widok = widok;

  const klawisz = (tid, nazwa, l) => { const n = zrobione(l); return `<button type="button" data-temat="${esc(tid)}" aria-pressed="${s.temat === tid}" aria-label="${esc(nazwa)}: ${ileZadan(l.length)}${n ? ", zrobione przez kogoś: " + n : ""}"><span>${esc(nazwa)}</span>${n ? `<em>✓ ${n}</em>` : ""}<b>${l.length}</b></button>`; };
  const lewa = klawisz("", filtry ? "Wszystkie pasujące" : "Wszystkie tematy", wolne) + dzialy(zrodla.tol).map(d => {
    const t = d.tematy.filter(t => tematy.has(t.tid) || t.tid === s.temat);
    return t.length ? `<h3>${esc(d.dzial)}</h3>` + t.map(t => klawisz(t.tid, t.temat, tematy.get(t.tid) || [])).join("") : "";
  }).join("");

  const n = zrobione(moje), czysc = filtry ? ` · <button type="button" class="link" data-czysc>Wyczyść filtry</button>` : "", ten = zrodla.tol.find(z => z.tid === s.temat);
  const licznik = `${ileZadan(moje.length)}${n ? `, ${n} ktoś już zrobił` : ""}${ukryte ? `, a ${ukryte} ${plural(ukryte, "ukryte", "ukryte", "ukrytych")}, bo ktoś już robił` : ""}`;
  const pokazane = ten ? moje : moje.slice(0, s.ile);
  const prawa = !moje.length ? `<div class="pusto">${ukryte ? "Wszystkie pasujące zadania ktoś z tej ligi już robił." : "Nic nie pasuje do wyszukiwania."}${czysc.replace(" · ", " ")}</div>`
    : ten ? krokiTematu(moje).map((k, i) => { const n = zrobione(k.zadania); return `<details data-krok="${esc(k.kid)}" ${(otwarte ? otwarte.has(k.kid) : filtry || s.ukryj || !i) ? "open" : ""}><summary><span>${esc(k.krok)}</span>${n ? `<em>✓ ${n}</em>` : ""}<b>${ileZadan(k.zadania.length)}</b></summary><ul class="znalezione">${k.zadania.map(z => wierszHTML(z, jest, [LATWOSC[z.poziom]])).join("")}</ul></details>`; }).join("")
    : dzialy(pokazane).flatMap(d => d.tematy.map(t => `<h4><small>${esc(d.dzial)}</small>${esc(t.temat)}</h4><ul class="znalezione">${t.zadania.map(z => wierszHTML(z, jest, [z.krok, LATWOSC[z.poziom]])).join("")}</ul>`)).join("")
      + (moje.length > s.ile ? `<button type="button" class="btn-ghost" data-wiecej>Pokaż więcej</button>` : "");
  el.innerHTML = `<div class="tl"><nav class="tl-spis" aria-label="Działy i tematy">${lewa}</nav>
    <div class="tl-temat"><header>${ten ? `<small>${esc(ten.dzial)}</small>` : ""}<h3>${ten ? esc(ten.temat) : filtry ? "Pasujące zadania" : "Wszystkie zadania"}</h3>${moje.length ? `<p class="nota">${licznik}${czysc}${ten ? ` · <button type="button" class="link" data-kroki>Rozwiń albo zwiń kroki</button>` : ""}</p>` : ""}</header>${prawa}</div></div>`;
  znalezione = new Map(pokazane.map(z => [kluczZadania(z), z]));
  el.querySelector(".tl-spis").scrollTop = gora;
  if(fokus !== undefined) el.querySelector(`[data-temat="${CSS.escape(fokus)}"]`)?.focus({ preventScroll: true });
}
function wybierzTemat(tid){
  Object.assign(szukaj, { temat: tid, ostatni: tid || szukaj.ostatni, ile: 30 });
  rysujWyniki().then(() => { const el = $("#wyniki"); if(el && el.getBoundingClientRect().top < 80) el.scrollIntoView({ block: "start" }); });
}

/* ─ zapis ─ */

async function zapiszKonkurs(){
  const info = (t, zle) => { const el = $("#eInfo"); el.textContent = t; el.className = zle ? "blad" : ""; };
  const stary = ed.stary && konkursy.find(x => x.id === ed.id), po = !!stary && faza(stary) !== "przed";
  if(ed.stary && !stary) return info("Ten konkurs został w międzyczasie usunięty.", true);
  const nazwa = $("#eNazwa").value.trim(), liga = po ? stary.liga : wybranaLiga(), minuty = Math.round(+$("#eMin").value), opis = $("#eOpis").value.trim();
  const start = po ? stary.start : new Date($("#eDzien").value + "T" + $("#eGodz").value).getTime(), punktacja = $('#edytor input[name="punktacja"]:checked').value, liczy = $('#edytor input[name="liczy"]:checked').value;
  if(!nazwa){ $("#eNazwa").focus(); return info("Wpisz nazwę konkursu.", true); }
  if(!liga) return info("Wybierz ligę.", true);
  if(!Number.isFinite(start)) return info("Ustaw dzień i godzinę.", true);
  if(!po && start < teraz() + 30000) return info("Ta godzina już minęła. Ustaw późniejszą.", true);
  if(!(minuty >= 5 && minuty <= 20160)) return info("Czas na zadania musi mieć od 5 minut do 14 dni.", true);
  if(!ed.zadania.length) return info("Dodaj przynajmniej jedno zadanie.", true);
  if([...ed.zadania, ...ed.dodatkowe].some(z => !z.nazwa.trim())) return info("Jedno z zadań nie ma nazwy.", true);

  const moj = ed, id = ed.id || noweId(nazwa), b = writeBatch(db), przycisk = $("#eZapisz");
  const wspolne = { nazwa, minuty, opis, punktacja, liczy, ukryjPunkty: $("#eBezPunktow").checked, ukryjRanking: $("#eBezRankingu").checked, ile: ed.zadania.length, dodatkowe: ed.dodatkowe.length, wersja: teraz() }, zapisz = l => l.map(z => doBazy({ ...z, nazwa: z.nazwa.trim() }));
  przycisk.disabled = true;
  info("Zapisuję…");
  try{
    // po starcie tylko podmieniamy pola, żeby nie skasować długości prezentacji
    if(po) b.update(konkursRef(id), wspolne);
    else b.set(konkursRef(id), { ...wspolne, liga, start, utworzono: stary ? stary.utworzono : teraz() });
    b.set(zadaniaRef(id), { lista: zapisz(ed.zadania), dodatkowe: zapisz(ed.dodatkowe) });
    await b.commit();
  }catch(e){
    console.error(e);
    przycisk.disabled = false;
    return info("Nie udało się zapisać konkursu. Spróbuj ponownie.", true);
  }
  dopiszKarty(liga).catch(e => console.error("Karty:", e));
  if(ed === moj){ ed = null; location.hash = ""; trasa(); }
  dymek(moj.id ? "Zapisano zmiany" : "Konkurs utworzony. Uczniowie już go widzą.");
}

/* ═══ ZDARZENIA ═══ */

$("#logoutBtn").addEventListener("click", async () => {
  if(ed && ed.zmiana && !await zapytaj("Wyjść bez zapisywania?", "Zmiany w tym konkursie przepadną.", "Wyjdź")) return;
  if(ed) ed.zmiana = false;
  forgetPanelId();
  location.href = location.pathname;
});
const zmieniono = () => { if(!ed) return; ed.zmiana = true; if(ed.laczona) rysujLaczona(); if(ed.mistrz) ed.odswiez(); };
addEventListener("beforeunload", e => { if(ed && ed.zmiana) e.preventDefault(); });

tresc.addEventListener("submit", async e => {
  e.preventDefault();
  if(e.target.id === "edytor") return ed.mistrz ? ed.zapisz() : ed.laczona ? zapiszLaczona() : zapiszKonkurs();
  const raw = e.target.klucz.value.trim(), pamietaj = e.target.pamietaj.checked;
  e.target.querySelector("button").disabled = true;
  try{
    const id = PANEL_ID_RE.test(raw.toLowerCase()) ? raw.toLowerCase() : await panelIdFromKey(raw);
    if(!(await getDoc(panelMetaRef(id))).exists()) return logowanie("Nie ma panelu z takim kluczem.");
    savePanelId(id, pamietaj);
    tresc.innerHTML = `<div class="pusto">Ładowanie…</div>`;
    otworz(id);
  }catch(err){ console.error(err); logowanie("Nie udało się połączyć z bazą. Sprawdź internet."); }
});
tresc.addEventListener("click", async e => {
  const a = e.target.closest('a[href^="#"]');
  if(a && ed && ed.zmiana){
    e.preventDefault();
    if(await zapytaj("Wyjść bez zapisywania?", "Zmiany w tym konkursie przepadną.", "Wyjdź")){ ed = null; location.hash = a.getAttribute("href"); trasa(); }
    return;
  }
  if(a && a.getAttribute("href") === "#"){ e.preventDefault(); location.hash = ""; return; }
  const b = e.target.closest("button");
  if(!b) return;
  const d = b.dataset, przesun = (i, o) => { const l = ed[d.co]; [l[i], l[i + o]] = [l[i + o], l[i]]; zmieniono(); rysujWybrane(); };
  if(d.link){
    const k = konkursy.find(x => x.id === d.link), l = grupyZ(konkursy).get(d.link), m = mistrzostwa.find(x => x.id === d.link);
    try{ await navigator.clipboard.writeText(m ? zaproszenieMistrzostw(m) : l ? zaproszenieGrupy(d.link, l) : zaproszenie(k)); dymek((m ? fazaMistrzostw(chwila(m)) : l ? fazaGrupy(l, teraz()) : faza(k)) === "koniec" ? "Link skopiowany" : "Zaproszenie skopiowane"); }
    catch(err){ dymek("Nie udało się skopiować"); }
  }
  else if(d.powiadom){ const l = trwajace(rundaZ(d.powiadom)); if(l.length) oknoPowiadomien(l); else lista(); }
  else if(d.blokada) zmienBlokade(d.blokada);
  else if(d.baner){
    const x = osoby.get(d.baner);
    pokazBaner({ tytul: x.imie, opis: "Liga " + ligaOf(x.liga).nazwa + " · rating " + x.karta.rating, karta: x.karta });
  }
  else if("kto" in d){ filtrKont.kto = d.kto; filtrujKonta(); }
  else if(d.usun) czyMistrz(d.usun) ? usunMistrzostwa(mistrzostwa.find(x => x.id === d.usun)) : usun(rundaZ(d.usun));
  else if("nalicz" in d) zmienRating(b, naliczRating, "Rating naliczony");
  else if("cofnij" in d){
    if(await zapytaj("Cofnąć rating?", "Uczniowie wrócą do ratingu sprzed tego konkursu. Możesz go potem naliczyć od nowa.", "Cofnij rating")) zmienRating(b, cofnijRating, "Rating cofnięty");
  }
  else if(d.min){ $("#eMin").value = d.min; if(ed.laczona) zapamietajZasady(); zmieniono(); }
  else if(d.czesc){ zapamietajZasady(); ed.liga = d.czesc; rysujCzesc(); rysujLaczona(); }
  else if("zasadyWszedzie" in d){
    zapamietajZasady();
    const { punktacja, liczy, ukryjPunkty, ukryjRanking } = ed.czesci.get(ed.liga);
    for(const [, c] of wlaczone()) Object.assign(c, { punktacja, liczy, ukryjPunkty, ukryjRanking });
    zmieniono(); dymek("Zasady ustawione we wszystkich ligach");
  }
  else if(d.zrodlo) zmienZrodlo(d.zrodlo);
  else if(d.etap){ const e = +d.etap, l = szukaj.etapy; szukaj.etapy = l.includes(e) ? l.filter(x => x !== e) : [...l, e]; szukaj.ile = 30; rysujWyniki(); }
  else if(d.poziom){ ustawZakres(+d.poziom === wybranyPoziom() ? { od: "", do: "" } : zakresPoziomu(szukaj.z, +d.poziom)); szukaj.ile = 30; rysujWyniki(); }
  else if("temat" in d) wybierzTemat(d.temat);
  else if(d.latwosc){ szukaj.latwosc = szukaj.latwosc === d.latwosc ? "" : d.latwosc; szukaj.ile = 30; rysujWyniki(); }
  else if("kroki" in d){ const l = [...tresc.querySelectorAll(".tl details")], otworz = l.some(x => !x.open); for(const x of l) x.open = otworz; }
  else if("czysc" in d) wyczyscFiltry();
  else if("wiecej" in d){ szukaj.ile += 60; rysujWyniki(); }
  else if("ponow" in d) rysujWyniki();
  else if(d.dodaj){
    if(ed.max && ed.zadania.length >= ed.max) return dymek("Walka może mieć najwyżej " + ed.max + " zadań");
    if(d.co === "zadania" && ed.zadania.length >= MAX_ZADAN) return dymek("Konkurs może mieć najwyżej " + MAX_ZADAN + " zadań");
    if(d.co === "dodatkowe" && ed.dodatkowe.length >= MAX_DODATKOWYCH) return dymek("Konkurs może mieć najwyżej " + MAX_DODATKOWYCH + " zadań dodatkowych");
    ed[d.co].push({ ...znalezione.get(d.dodaj) });
    zmieniono(); rysujWybrane();
    b.parentElement.outerHTML = `<span class="jest">Dodane</span>`;
  }
  else if(d.wyjmij){ ed[d.co].splice(+d.wyjmij, 1); zmieniono(); rysujWybrane(); rysujWyniki(); }
  else if(d.gora) przesun(+d.gora, -1);
  else if(d.dol) przesun(+d.dol, 1);
});
tresc.addEventListener("change", e => { if(e.target.dataset.przenies) przenies(e.target); });
let szukajZegar = 0;
tresc.addEventListener("input", e => {
  const t = e.target;
  if(t.dataset.nazwa){ ed[t.dataset.co][+t.dataset.nazwa].nazwa = t.value; zmieniono(); return; }
  if(t.id === "szukajKonta"){ filtrKont.tekst = t.value; filtrujKonta(); return; }
  const pole = { sTekst: "tekst", sOd: "od", sDo: "do" }[t.id];
  if(pole){ szukaj[pole] = t.value; szukaj.ile = 30; if(pole === "tekst") tematDlaTekstu(); clearTimeout(szukajZegar); szukajZegar = setTimeout(rysujWyniki, 180); }
  else if(t.id === "sTemat") wybierzTemat(t.value);
  else if(t.tagName === "SELECT" && t.closest(".szukanie")){ szukaj[{ sSort: "sort", sEdOd: "edOd", sEdDo: "edDo" }[t.id]] = t.value; szukaj.ile = 30; rysujWyniki(); }
  else if(t.id === "sUkryj"){ szukaj.ukryj = t.checked; rysujWyniki(); }
  else if(t.closest("#edytor") && ed.mistrz) ed.zmiana = true;                    // resztę robi mistrz/admin.js
  else if(t.closest("#edytor") && ed.laczona){
    if(t.name === "ligi") przelaczLige(t.value, t.checked);
    else if(t.dataset.nazwaLigi) ed.czesci.get(t.dataset.nazwaLigi).nazwa = t.value;
    else if(t.id === "eNazwa") podpowiedzNazwy();
    else if(t.closest("#zasady")){ if(t.id === "eBezPunktow") ustawUkrywanie(); zapamietajZasady(); }
    else if(t.id === "ePrez") ed.prezAuto = false;
    zmieniono();
  }
  else if(t.closest("#edytor")){ zmieniono(); if(t.id === "eBezPunktow") ustawUkrywanie(); if(t.name === "liga"){ rysujLigi(); rysujWybrane(); rysujWyniki(); } }
});
tresc.addEventListener("keydown", e => { if(e.key === "Enter" && e.target.matches("#sTekst,#sOd,#sDo,[data-nazwa]")) e.preventDefault(); });      // Enter w wyszukiwarce nie zapisuje konkursu
