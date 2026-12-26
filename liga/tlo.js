/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — ruchome tło prezentacji uczestników i zakończenia konkursu: filmik z AMPPZ na cały ekran, bez dźwięku, w kółko
   Ten sam filmik leci na ekranie w hali, w górnej sekcji strony ligi (hero.js), ale tam jest częścią innego pliku.

   Pliki img/liga/tlo*.mp4 są już przyciemnione, żeby napisy były czytelne i żeby przeglądarka nie musiała tego liczyć.
   Miejsce w filmiku wynika z zegara, więc wszyscy widzą to samo. Gdy filmik się nie wczyta, zostaje obrazek albo zwykłe tło.
   Kto ma w systemie ograniczone animacje albo oszczędzanie danych, widzi sam obrazek.
   ══════════════════════════════════════════════════════════════════ */

const ADRES = "/img/liga/tlo";
export const bezRuchu = () => matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator.connection && navigator.connection.saveData);

/* sam obrazek, gdy ktoś ma ograniczone animacje albo oszczędzanie danych */
function nowyFilm(){
  const v = document.createElement("video");
  v.className = "pr-tlo";
  v.muted = v.loop = v.playsInline = true;
  v.tabIndex = -1;
  v.setAttribute("aria-hidden", "true");
  v.disablePictureInPicture = true;
  v.poster = ADRES + ".jpg";
  if(!bezRuchu()){
    v.preload = "auto";
    v.src = ADRES + (Math.min(innerWidth, innerHeight) < 560 ? "-telefon" : "") + ".mp4";
  }
  return v;
}

let gotowe = null;
/** Zaczyna pobierać filmik. Można zawołać chwilę wcześniej, żeby ruszył od razu. */
export const wczytajTlo = () => gotowe ||= nowyFilm();

/** Wstawia tło do okna prezentacji d; minelo() = sekundy od jej początku. */
export function tlo(d, minelo){
  const v = wczytajTlo();
  gotowe = null;                                                        // następna prezentacja dostanie nowe
  d.prepend(v);
  if(!v.getAttribute("src")) return;
  const graj = () => {
    v.currentTime = Math.max(0, minelo()) % v.duration;
    v.play().catch(() => {});                                           // np. oszczędzanie baterii w iPhonie: zostaje obrazek
  };
  if(v.readyState >= 1) graj();
  else v.addEventListener("loadedmetadata", graj, { once: true });
  d.addEventListener("close", () => { v.pause(); v.removeAttribute("src"); v.load(); }, { once: true });
}
