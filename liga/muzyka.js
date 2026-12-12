/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — muzyka do prezentacji uczestników i do zakończenia konkursu

   Gra odtwarzacz YouTube, bez kopii pliku na naszym serwerze. Na życzenie właściciela strony jest niewidoczny (.pr-muzyka w strona.css),
   choć zasady YouTube każą go pokazywać; gdyby YouTube go zablokował, prezentacja idzie dalej bez muzyki.
   Przeglądarka blokuje dźwięk, dopóki ktoś nie kliknie na stronie. Wtedy w nagłówku jest przycisk „Włącz muzykę”.
   ══════════════════════════════════════════════════════════════════ */

const UTWOR = "XsnNpnBQ_aI";              // Apex Legends OST (Main Theme)
const GLOSNOSC = 70, CICHNIE_MS = 5000;

let api = null;
/** Ładuje odtwarzacz YouTube. Można zawołać wcześniej, żeby muzyka ruszyła od razu. */
export function wczytajMuzyke(){
  return api ||= new Promise((ok, zle) => {
    window.onYouTubeIframeAPIReady = () => ok(window.YT);
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { api = null; s.remove(); zle(new Error("YouTube się nie wczytał")); };
    document.head.appendChild(s);
  });
}

/** Zaczyna grać. odStartu() = sekundy od startu prezentacji, żeby wszyscy słyszeli to samo miejsce utworu.
    stan("gra" | "cisza" | "brak") mówi, co się dzieje. Zwraca { przelacz(), wycisz() }; wycisz() = koniec, dźwięk cichnie przez CICHNIE_MS.
    Odtwarzacz jest na stronie, a nie w oknie prezentacji, bo gra jeszcze chwilę po jego zamknięciu. */
export function graj(odStartu, stan){
  const pudelko = document.createElement("div");
  pudelko.className = "pr-muzyka";
  pudelko.setAttribute("aria-hidden", "true");
  document.body.appendChild(pudelko);
  let p = null, koniec = false, zgrane = false, gra = false;
  const brak = e => { if(!koniec){ console.warn("Muzyka:", e); stop(); stan("brak"); } };
  const limit = setTimeout(() => brak("YouTube nie odpowiada"), 10000);
  function stop(){
    koniec = true;
    clearTimeout(limit);
    if(p && p.destroy) p.destroy();
    pudelko.remove();
  }
  function wycisz(){
    if(koniec) return;
    if(!gra) return stop();
    koniec = true;
    const od = performance.now(), z = setInterval(() => {
      const ile = 1 - (performance.now() - od) / CICHNIE_MS;
      if(ile > 0) return p.setVolume(Math.round(GLOSNOSC * ile * ile));          // kwadrat, bo ucho słyszy ciszę nierówno
      clearInterval(z);
      stop();
    }, 60);
  }
  wczytajMuzyke().then(YT => {
    if(koniec) return;
    const el = document.createElement("div");
    pudelko.appendChild(el);
    p = new YT.Player(el, {
      width: 200, height: 200, videoId: UTWOR, host: "https://www.youtube-nocookie.com",
      playerVars: { autoplay: 1, loop: 1, playlist: UTWOR, playsinline: 1, rel: 0, fs: 0, start: Math.floor(odStartu()) },
      events: {
        onReady(){ clearTimeout(limit); p.getIframe().tabIndex = -1; p.setVolume(GLOSNOSC); },
        onAutoplayBlocked(){ stan("cisza"); },
        onError(e){ brak("błąd odtwarzacza " + e.data); },
        onStateChange(e){
          gra = e.data === YT.PlayerState.PLAYING;
          if(e.data === YT.PlayerState.PAUSED) stan("cisza");
          if(!gra) return;
          stan("gra");
          if(zgrane) return;
          zgrane = true;
          const ma = odStartu() % (p.getDuration() || Infinity);
          if(Math.abs(p.getCurrentTime() - ma) > 1) p.seekTo(ma, true);
        }
      }
    });
  }).catch(brak);
  return { wycisz, przelacz(){ if(!p || !p.playVideo) return; if(gra) p.pauseVideo(); else{ zgrane = false; p.playVideo(); } } };
}
