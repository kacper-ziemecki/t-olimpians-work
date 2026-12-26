/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — animowane tła banera

   Zawodnik wybiera tło na /liga/#tlo (oknoTla). Zastępuje ono zdjęcie na jego karcie, ale tylko na stronach ligi:
   progress-app nic o nim nie wie i dalej pokazuje zdjęcie. Tła widzą i mogą zakładać także konta otwarte.
   Pliki: img/liga/banery/<id>.mp4 (pętla 480×640 bez dźwięku) i <id>.webp (plakat, czyli jej pierwsza klatka).

   DANE (zapis i odtwarzanie pola na karcie: konto.js)
     training_items_<hasz>_liga/tlo           { id, t }  wybór zawodnika, źródło prawdy; id "" = bez animacji
     training_items_liga_<liga>/<id karty>    pole tlo = to samo id, bo tylko kartę widzą inni
   Z bazy może przyjść cokolwiek, więc liczy się tylko id z listy TLA.

   Rysowanie: zTlem() i zTlami() wstawiają na kartę plakat zamiast zdjęcia, a baner rysuje jak zwykle banerHTML (progress-app/baner.js).
   Każdy plakat, który pojawi się na banerze, sam zamienia się w film (ozywTla), więc prezentacja, podium i podglądy nic o tym nie wiedzą.
   ══════════════════════════════════════════════════════════════════ */

import { banerHTML } from "/progress-app/baner.js";

export const TLA = [
  { id: "reaktor", nazwa: "Rdzeń reaktora" },
  { id: "syrena", nazwa: "Syrena" },
  { id: "turbina", nazwa: "Turbina" },
  { id: "tryby", nazwa: "Tryby" },
  { id: "czarna-dziura", nazwa: "Czarna dziura" },
  { id: "brama", nazwa: "Brama pancerna" },
  { id: "burza", nazwa: "Burza" },
  { id: "zorza", nazwa: "Zorza polarna" },
  { id: "zamiec", nazwa: "Zamieć" },
  { id: "kineskop", nazwa: "Kineskop" },
  { id: "klawiatura", nazwa: "Klawiatura" },
  { id: "plyta-glowna", nazwa: "Płyta główna" },
  { id: "radar", nazwa: "Radar" },
  { id: "serwerownia", nazwa: "Serwerownia" }
];
const KATALOG = "/img/liga/banery/", plakat = id => KATALOG + id + ".webp";
const jest = id => TLA.some(t => t.id === id);

/** Wybrane tło z dokumentów zawodnika (wejdz w konto.js) albo "". */
export const idTla = dokumenty => { const t = dokumenty && dokumenty.tlo; return t && jest(t.id) ? t.id : ""; };
/** Karta z plakatem w miejscu zdjęcia; nieznane id zostawia ją bez zmian. */
export const zTlem = (karta, id) => jest(id) ? { ...karta, tlo: id, baner: plakat(id), film: "" } : karta;
/** To samo dla wyniku ranking(docs): czystaKarta() w baner.js gubi pole tlo, więc bierzemy je z surowych kart. */
export function zTlami(karty, docs){
  const tla = new Map(docs.map(d => [d.id, d.data().tlo]));
  return karty.map(k => zTlem(k, tla.get(k.id)));
}

/* ─ filmy ─ */

/** Same plakaty: ograniczony ruch w systemie albo oszczędzanie danych w telefonie. */
const bezFilmow = () => matchMedia("(prefers-reduced-motion:reduce)").matches || !!(navigator.connection && navigator.connection.saveData);

const adresy = new Map(), plakaty = new Map();      // id → Promise<adres blob:>, id → wczytany obrazek
function adres(id){
  if(!adresy.has(id)){
    const p = fetch(KATALOG + id + ".mp4").then(r => { if(!r.ok) throw new Error("HTTP " + r.status); return r.blob(); }).then(b => URL.createObjectURL(b));
    p.catch(() => adresy.delete(id));               // następna próba pobierze od nowa
    adresy.set(id, p);
  }
  return adresy.get(id);
}
/** Pobiera tła z kart z wyprzedzeniem, jak przygotujFilmy w progress-app/film.js. */
export function przygotujTla(karty){
  for(const { tlo } of karty) if(jest(tlo)){
    if(!plakaty.has(tlo)) plakaty.set(tlo, Object.assign(new Image(), { src: plakat(tlo) }));
    if(!bezFilmow()) adres(tlo).catch(() => {});
  }
}

const filmy = new Map();                            // <video> → { id, widac }
const naEkranie = new IntersectionObserver(l => { for(const x of l){ const s = filmy.get(x.target); if(s){ s.widac = x.isIntersecting; graj(x.target); } } });
/* pod otwartym oknem nic nie gra, bo i tak tego nie widać */
function naWierzchu(v){ const okno = [...document.querySelectorAll("dialog:modal")].pop(); return !okno || okno.contains(v); }

async function graj(v){
  const s = filmy.get(v), moze = () => filmy.has(v) && s.widac && !document.hidden && naWierzchu(v);
  if(!moze()) return v.pause();
  try{
    if(!v.src){
      const url = await adres(s.id);
      if(!moze()) return;
      v.src ||= url;
    }
    await v.play();
  }catch(e){ if(!/Abort|NotAllowed/.test(e.name)) console.warn("Tło:", e); }      // bez sieci i przy oszczędzaniu baterii zostaje plakat
}
/** Kładzie film na plakacie; pojawia się, gdy naprawdę gra. wolne = filmy ze skasowanych banerów: po przerysowaniu gra ten sam, od tej samej klatki. */
function dolozFilm(img, wolne = []){
  const id = img.getAttribute("src").slice(KATALOG.length, -5);
  let v = wolne.find(x => !x.isConnected && filmy.get(x).id === id);
  if(!v){
    v = document.createElement("video");
    v.className = img.className + " tl-film";
    v.muted = v.loop = v.playsInline = v.disablePictureInPicture = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.preload = "none";
    v.addEventListener("playing", () => v.classList.add("gra"), { once: true });
    filmy.set(v, { id, widac: false });
    naEkranie.observe(v);
  }
  img.after(v);
  graj(v);
}
function zwolnij(v){
  filmy.delete(v);
  naEkranie.unobserve(v);
  v.pause(); v.removeAttribute("src"); v.load();    // bez tego przeglądarka trzyma dekoder
}

/* w panelu admina lista ma setki banerów, więc tam zostają plakaty */
const PLAKAT = `img.bn-foto[src^="${KATALOG}"]:not(.kb-baner *)`;
function zmiany(l){
  const nowe = l.flatMap(m => [...m.addedNodes]).filter(n => n.nodeType === 1 && n.isConnected).flatMap(n => n.matches(PLAKAT) ? [n] : [...n.querySelectorAll(PLAKAT)]);
  const wolne = [...filmy.keys()].filter(v => !v.isConnected);
  if(nowe.length && !bezFilmow()) for(const img of nowe) if(!(img.nextElementSibling && img.nextElementSibling.matches(".tl-film"))) dolozFilm(img, wolne);
  for(const v of wolne) if(!v.isConnected) zwolnij(v);
  if(l.some(m => m.type === "attributes")) filmy.forEach((_, v) => graj(v));      // otworzyło się albo zamknęło okno
}
/** Od teraz plakaty na banerach zamieniają się w filmy. Woła się raz, na starcie strony. */
export function ozywTla(){
  new MutationObserver(zmiany).observe(document, { childList: true, subtree: true, attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", () => filmy.forEach((_, v) => graj(v)));
}

/* ─ okno wyboru ─ */

const LIMIT_MS = 15000;      // Firestore bez sieci nie zgłasza błędu, tylko czeka

/** karta = moja karta bez tła, id = obecne tło, opis = zdanie pod podglądem, zapisz(id) = zapis do bazy, który przy błędzie rzuca wyjątek. */
export function oknoTla({ karta, id, opis, zapisz }){
  const d = document.createElement("dialog");
  d.className = "pf tl-okno";
  d.setAttribute("aria-labelledby", "tlTytul");
  const kafel = (t, obraz) => `<label class="tl-kafel"><input type="radio" name="tlo" value="${t.id}"${t.id === id ? " checked" : ""}><span class="tl-obraz">${obraz}</span><b>${t.nazwa}</b></label>`;
  d.innerHTML = `<form class="pf-okno">
      <header class="pf-gora"><h2 id="tlTytul">Animowane tło</h2></header>
      <div class="tl-srodek">
        <aside class="tl-podglad"><div class="tl-baner"></div><p>${opis}</p></aside>
        <div class="tl-siatka" role="radiogroup" aria-labelledby="tlTytul">${kafel({ id: "", nazwa: "Bez animacji" }, karta.baner ? `<img class="tl-plakat" src="${karta.baner}" alt="">` : `<i class="tl-brak"></i>`)}
          ${TLA.map(t => kafel(t, `<img class="tl-plakat" src="${plakat(t.id)}" alt="" loading="lazy">`)).join("")}</div>
      </div>
      <footer class="pf-dol"><div class="pf-msg" role="status"></div><div class="pf-guziki"><button type="button" class="btn-ghost">Zamknij</button><button class="btn-primary">Zapisz</button></div></footer>
    </form>`;
  const f = d.querySelector("form"), siatka = d.querySelector(".tl-siatka"), msg = d.querySelector(".pf-msg"), [zamknij, tak] = d.querySelectorAll("button");
  const napis = (t, zle) => { msg.textContent = t; msg.classList.toggle("err", !!zle); };
  const pokaz = () => { d.querySelector(".tl-baner").innerHTML = banerHTML(zTlem(karta, f.tlo.value)); };

  /* na kafelkach gra najwyżej jeden film: pod myszą albo zaznaczony z klawiatury */
  const podglad = el => {
    const img = el && el.querySelector(`.tl-plakat[src^="${KATALOG}"]`);
    for(const v of siatka.querySelectorAll("video")) if(!img || !img.parentNode.contains(v)) v.remove();
    if(img && !img.nextElementSibling && !bezFilmow()) dolozFilm(img);
  };
  siatka.addEventListener("pointerover", e => { if(e.pointerType === "mouse") podglad(e.target.closest(".tl-kafel")); });
  siatka.addEventListener("pointerleave", () => podglad(null));
  siatka.addEventListener("focusin", e => { if(e.target.matches(":focus-visible")) podglad(e.target.closest(".tl-kafel")); });
  siatka.addEventListener("focusout", () => podglad(null));
  siatka.addEventListener("change", () => { pokaz(); napis(""); });

  zamknij.addEventListener("click", () => d.close());
  d.addEventListener("close", () => d.remove());
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if(tak.disabled) return;
    const nowe = f.tlo.value;
    if(nowe === id) return d.close();
    tak.disabled = siatka.inert = true; tak.textContent = "Zapisywanie…"; napis("");
    let zegar = 0;
    try{
      await Promise.race([zapisz(nowe), new Promise((_, nie) => { zegar = setTimeout(() => nie(new Error("Baza nie odpowiada")), LIMIT_MS); })]);
      d.close();
    }catch(err){
      console.error("Tło:", err);
      tak.disabled = siatka.inert = false; tak.textContent = "Zapisz";
      napis(err.doOsoby ? err.message : "Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.", true);
    }finally{ clearTimeout(zegar); }
  });
  document.body.append(d);
  pokaz();
  d.showModal();
  f.querySelector(":checked").focus();
}
