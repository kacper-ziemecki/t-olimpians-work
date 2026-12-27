/* Strona do wyboru wersji prezentacji rundy łączonej: wymyśleni uczestnicy i wyniki, bez bazy. Zniknie po wyborze.
   Do zdjęć: #start=brama&t=12000&stoj (chwila pokazu w ms, zegar stoi) albo #koniec=wieza&t=… */
import { LIGI, ODZNAKI } from "/progress-app/baner.js";
import { zTlem, TLA } from "/liga/tla.js";
import { teraz, LACZONA } from "/liga/konkursy.js";
import { prezentacjaLaczona } from "/liga/laczona/start.js";
import { zakonczenieLaczonej } from "/liga/laczona/koniec.js";

const NICKI = "kubak07 Marysia Tomek_Dev alicja.w bartekk Lena2010 PiotrekG zosia_c Adas maks1 Hania.K oliwier wojtas_ NataliaP Kuba.exe franek12 Ewa_99 dawidos julka.m Szymon_T emi.cpp Antek helenka Mateusz.B iga_ Leon404 kaja Stasiu ninaa Igor.K blazejek ola_s Karol2009 majka_ Filip.Z ania.codes Witek zuzia11 Oskar_P marta.j rafal00 Pola tymon_ Klara.W Borys gabi_x Janek.N laura Artur_M Sara.L michal7 Dorota nikodem_ Iza.B Patryk ela_k Hubert.S wika Eryk.02 jagoda_ Olek.R Basia robert_c Mila Ignacy.T kinga_ Seba lidka.p Ksawery ula__ Norbert.W asia_z Gustaw ada.k Czarek inka_7 Lucjan.P roza Remik_J tola".split(" ");
const RAMKI = ["", "smok-ruch", "", "sztorm-ruch", "gruba", "orbita-ruch", "", "miasto-ruch", "waz-ruch", "", "skarbiec-ruch", "oczy-ruch"], ODZ = ODZNAKI.map(o => o.id), los = (n, m) => { const x = Math.sin(n * 91.7) * 43758.5; return Math.floor((x - Math.floor(x)) * m); };
let kto = 0;
const osoba = (liga, i) => { const n = kto++, r = 200 + LIGI.findIndex(l => l.id === liga) * 320 + 260 - i * 23 - los(n, 12);
  return zTlem({ id: "o" + n, nick: NICKI[n % NICKI.length], kolor: "", ramka: RAMKI[(n * 5) % RAMKI.length], baner: "", film: "", liga, rating: r, t: n, miejsce: i + 1,
    odznaki: [0, 1, 2].slice(0, 1 + los(n + 7, 3)).map(j => ODZ[los(n * 3 + j, ODZ.length)]), staty: [{ n: "Najwyższy rating", w: String(r + 40) }, { n: "Rozegrane konkursy", w: String(3 + los(n, 20)) }, { n: "Rozwiązane zadania", w: String(40 + los(n + 3, 400)) }] }, n % 6 === 4 ? "" : TLA[los(n + 2, TLA.length)].id); };

function runda(){
  const lig = +document.querySelector("#lig").value, ile = +document.querySelector("#osob").value, wybrane = { 2: ["srebro", "zloto"], 3: ["braz", "zloto", "predator"], 6: LIGI.map(l => l.id) }[lig];
  kto = 0;
  const n = lig * ile, prez = LACZONA.intro + LACZONA.final + lig * LACZONA.liga + n * (n > 40 ? 1300 : n > 20 ? 2600 : 4500), minuty = { braz: 90, srebro: 120, zloto: 120, platyna: 150, master: 180, predator: 180 };
  const kon = teraz() + 300000;
  return wybrane.map(id => ({ liga: LIGI.find(l => l.id === id), karty: Array.from({ length: ile }, (_, i) => osoba(id, i)),
    k: { id: "p-" + id, grupa: "r--podglad", nazwa: "Runda świąteczna", liga: id, start: kon - minuty[id] * 60000 - prez, minuty: minuty[id], prez, punktacja: id === "predator" ? "icpc" : "oi", liczy: "", ile: 3 + los(id.length, 3), wersja: 1 } }));
}
/** Wymyślone wyniki: [{ k, zadania, ludzie, wyniki }] tak jak G.dane() w laczona.js. */
async function wyniki(ligi){
  const { tablicaKonkursu } = await import("/liga/konkursy.js"), NAZWY = ["Kafelki", "Most nad rzeką", "Latarnie", "Podróż Bajtka", "Szyfr", "Wyścig"];
  return ligi.map((l, a) => {
    const zadania = Array.from({ length: l.k.ile }, (_, i) => ({ k: "z" + i, z: "tol", id: "z" + i, lit: "ABCDEF"[i], nazwa: NAZWY[(i + a) % 6] })), pocz = l.k.start + l.k.prez, w = new Map();
    l.karty.forEach((o, i) => w.set(o.id, { nick: o.nick, zgl: {} }));
    l.karty.forEach((o, i) => zadania.forEach((z, j) => {
      const szansa = los(i * 7 + j * 3 + a, 100), proby = 1 + los(i + j * 5 + a, 3);
      if(szansa < 18) return;
      for(let p = 1; p <= proby; p++) w.get(o.id).zgl[j + "-" + p] = { k: z.k, t: pocz + l.k.minuty * 60000 * Math.min(.97, (j + .25 + p * .22 + los(i * 11 + j + p, 100) / 260) / zadania.length), p: p === proby ? szansa > 45 ? 100 : 20 + los(i + j, 7) * 10 : los(i + p + j, 6) * 10, w: p === proby && szansa > 45 ? "OK" : "WA" };
    }));
    return { k: l.k, zadania, wyniki: w, ludzie: tablicaKonkursu(l.k, zadania, null, l.karty, w) };
  });
}
let pokaz = null;
async function pusc(wersja, start, od = 0, stoj = false){
  const l = runda(), ja = l[1].karty[1].id;
  if(start){
    l[1].k.start = teraz() - od;
    pokaz = prezentacjaLaczona(l[1].k, l, ja, wersja);
    ster(ms => { l[1].k.start -= ms; });
  }else{
    let przes = od;
    const od0 = teraz(), T = await wyniki(l);
    pokaz = zakonczenieLaczonej(T, ja, () => od0 - przes, "calosc", () => {}, wersja);
    ster(ms => { przes += ms; });
  }
  if(stoj){ const t = Date.now(); Date.now = () => t; }
}
function ster(przesun){
  const d = document.querySelector("dialog[open]"), s = document.createElement("div");
  s.className = "pg-ster";
  s.innerHTML = `<button type="button" data-o="-10000">−10 s</button><button type="button" data-o="10000">+10 s</button><button type="button" data-o="0">Zamknij podgląd</button>`;
  s.addEventListener("click", e => { const o = e.target.dataset.o; e.stopPropagation(); if(o === "0") return pokaz.zamknij(); if(o){ przesun(+o); pokaz.tik(); } });
  d.append(s);
}
document.addEventListener("click", e => { const b = e.target.closest("[data-start],[data-koniec]"); if(b) pusc(b.dataset.start || b.dataset.koniec, !!b.dataset.start); });
const h = new URLSearchParams(location.hash.slice(1));
for(const p of ["lig", "osob"]) if(h.has(p)) document.querySelector("#" + p).value = h.get(p);
if(h.has("start") || h.has("koniec")) pusc(h.get("start") || h.get("koniec"), h.has("start"), +h.get("t") || 0, h.has("stoj"));
window.gotowe = true;
