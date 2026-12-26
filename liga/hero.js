/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — film i muzyka w górnej sekcji strony gościa (/liga/ bez konta)

   Film: ekran w hali z filmikiem z AMPPZ, razem ze światłem, które rzuca na ściany i podłogę (img/liga/hala-film*.mp4), bez dźwięku, w kółko.
   Na nim leży nieruchoma hala (hala-przod*.webp w hala.css). Światło jest w filmie, bo liczone na żywo w przeglądarce zacinało stronę.
   Rusza razem ze stylem „Hala”; przed glitchem jest nieruchomy obrazek. Skrypt, który składa ten film: liga/hala-film.mjs.
   Muzyka: sound/liga-hero.mp3.
   Przeglądarki nie pozwalają na dźwięk, dopóki ktoś nie kliknie na stronie, więc muzyka próbuje ruszyć od razu,
   a jak się nie uda, rusza po pierwszym kliknięciu albo klawiszu. Obok jest przycisk, a wyciszenie zapamiętujemy.
   Gdy sekcja zniknie z ekranu albo karta z widoku, muzyka cichnie i film staje; po powrocie grają dalej.
   ══════════════════════════════════════════════════════════════════ */

import { bezRuchu } from "/liga/tlo.js";
import { pionowo, poWlaczeniu } from "/liga/hala.js";

const UTWOR = "/sound/liga-hero.mp3", GLOSNOSC = .5, NARASTA_MS = 900, PAMIEC = "liga-muzyka";
const cisza = () => { try{ return localStorage.getItem(PAMIEC) === "0"; }catch(e){ return false; } };
const zapamietaj = gra => { try{ gra ? localStorage.removeItem(PAMIEC) : localStorage.setItem(PAMIEC, "0"); }catch(e){} };

/** Film do hali: osobny kadr na telefon. Bez pliku (ograniczone animacje, oszczędzanie danych) zostaje pierwsza klatka. */
function filmHali(){
  const v = document.createElement("video");
  v.className = "hl-film";
  v.muted = v.loop = v.playsInline = v.disablePictureInPicture = true;
  v.tabIndex = -1;
  v.setAttribute("aria-hidden", "true");
  v.preload = "auto";
  return v;
}

let posprzataj = null;
/** Ożywia sekcję (element z [data-muzyka] w środku). Wywołane z null albo inną sekcją sprząta po poprzedniej. */
export function hero(sekcja){
  if(posprzataj) posprzataj();
  posprzataj = null;
  if(!sekcja) return;

  const film = filmHali(), guzik = sekcja.querySelector("[data-muzyka]"), napis = guzik.querySelector("span");
  const audio = new Audio(), koniec = new AbortController(), na = { signal: koniec.signal };
  audio.preload = "none";
  audio.loop = true;
  audio.src = UTWOR;
  audio.volume = 0;
  sekcja.prepend(film);

  let chce = !cisza(), widac = false, gra = false, zegar = 0;
  function kadr(){
    const plik = "/img/liga/hala-film" + (pionowo.matches ? "-tel" : "");
    film.poster = plik + ".webp";
    if(!bezRuchu()) setTimeout(() => { if(!koniec.signal.aborted){ film.src = plik + ".mp4"; odswiez(); } }, document.documentElement.classList.contains("glitch") ? 1000 : 0);      // w trakcie glitchu karta graficzna i tak ma co robić
  }

  function podpisz(){
    guzik.dataset.muzyka = gra ? "gra" : "cisza";
    napis.textContent = gra ? "Wycisz" : "Włącz muzykę";
  }
  /* płynnie do głośności cel, potem opcjonalnie koniecznie */
  function glosnosc(cel, potem){
    clearInterval(zegar);
    const z = audio.volume, od = performance.now();
    zegar = setInterval(() => {
      const ile = Math.min(1, (performance.now() - od) / NARASTA_MS);
      audio.volume = z + (cel - z) * ile;
      if(ile === 1){ clearInterval(zegar); if(potem) potem(); }
    }, 40);
  }
  async function odswiez(){
    const ma = widac && !document.hidden;
    if(ma && film.getAttribute("src")) film.play().catch(() => {});       // np. oszczędzanie baterii w iPhonie: zostaje obrazek
    else film.pause();
    if(ma && chce){
      if(gra) return;
      gra = true;
      try{ await audio.play(); }
      catch(e){                                                           // jeszcze bez kliknięcia: czekamy na nie
        gra = false;
        if(e.name !== "NotAllowedError" && e.name !== "AbortError") console.warn("Muzyka:", e);
        return podpisz();
      }
      if(!gra) return;                                                    // wyciszone, zanim plik się wczytał
      glosnosc(GLOSNOSC);
    }else if(gra){
      gra = false;
      glosnosc(0, () => audio.pause());
    }
    podpisz();
  }

  guzik.addEventListener("click", () => { chce = !gra; zapamietaj(chce); odswiez(); }, na);
  for(const n of ["click", "keydown"]) addEventListener(n, e => { if(!guzik.contains(e.target)) odswiez(); }, na);
  document.addEventListener("visibilitychange", odswiez, na);
  const oko = new IntersectionObserver(([x]) => { widac = x.isIntersecting; odswiez(); }, { rootMargin: "-90px 0px 0px" });
  oko.observe(sekcja);
  podpisz();
  poWlaczeniu(() => { if(koniec.signal.aborted) return; kadr(); pionowo.addEventListener("change", kadr, na); });

  posprzataj = () => {
    koniec.abort();
    oko.disconnect();
    gra = chce = false;
    glosnosc(0, () => { audio.pause(); audio.removeAttribute("src"); });
    film.pause();
    film.removeAttribute("src");
    film.load();
  };
}
