/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — muzyka do prezentacji uczestników i do zakończenia konkursu

   Gra odtwarzacz YouTube, bez kopii pliku na naszym serwerze. Na życzenie właściciela strony jest niewidoczny (.pr-muzyka w strona.css),
   choć zasady YouTube każą go pokazywać; gdyby YouTube go zablokował, prezentacja idzie dalej bez muzyki.
   Przeglądarka blokuje dźwięk, dopóki ktoś nie kliknie na stronie. Wtedy w nagłówku jest przycisk „Włącz muzykę”.
   Odtwarzacz wczytuje się kilka sekund, więc strona.js woła wczytajMuzyke() pół minuty przed prezentacją: powstaje wtedy
   odtwarzacz w zapasie, który bez dźwięku buforuje początek utworu i czeka. Prezentacja tylko go włącza, więc muzyka rusza od razu.
   ══════════════════════════════════════════════════════════════════ */

const UTWOR = "XsnNpnBQ_aI";              // Apex Legends OST (Main Theme)
const GLOSNOSC = 70, CICHNIE_MS = 5000;

let api = null;
let zapas = null;                         // odtwarzacz przygotowany wcześniej, czeka na graj()
let grajace = 0;                          // ile prezentacji właśnie gra; wtedy nowego zapasu nie robimy

function wczytajApi(){
  return api ||= new Promise((ok, zle) => {
    window.onYouTubeIframeAPIReady = () => ok(window.YT);
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { api = null; s.remove(); zle(new Error("YouTube się nie wczytał")); };
    document.head.appendChild(s);
  });
}

/** Ładuje odtwarzacz YouTube. Zawołane wcześniej sprawia, że muzyka ruszy od razu (można wołać wiele razy). */
export function wczytajMuzyke(){
  const a = wczytajApi();
  if(!zapas && !grajace) zapas = odtwarzacz(true);
  return a;
}

/* Odtwarzacz w niewidocznym pudełku. Zdarzenia YouTube trafiają do o.na, które ustawia graj(), gdy go przejmie.
   wZapasie = najpierw gra bez dźwięku, żeby przeglądarka pobrała początek utworu, potem staje na początku i czeka. */
function odtwarzacz(wZapasie){
  const pudelko = document.createElement("div");
  pudelko.className = "pr-muzyka";
  pudelko.setAttribute("aria-hidden", "true");
  document.body.appendChild(pudelko);
  const o = { pudelko, p: null, gotowy: false, blad: null, czeka: wZapasie, na: {} };
  const zawolaj = (n, x) => { if(o.na[n]) o.na[n](x); };
  o.zniszcz = () => { o.zniszczony = true; if(o.p && o.p.destroy) o.p.destroy(); pudelko.remove(); };
  wczytajApi().then(YT => {
    if(o.zniszczony) return;
    const el = document.createElement("div");
    pudelko.appendChild(el);
    o.p = new YT.Player(el, {
      width: 200, height: 200, videoId: UTWOR, host: "https://www.youtube-nocookie.com",
      playerVars: { autoplay: 0, mute: 1, loop: 1, playlist: UTWOR, playsinline: 1, rel: 0, fs: 0 },
      events: {
        onReady(){
          o.gotowy = true;
          o.p.getIframe().tabIndex = -1;
          if(o.czeka) o.p.playVideo();                                  // bez dźwięku przeglądarka pozwala grać od razu
          zawolaj("gotowy");
        },
        onAutoplayBlocked(){ zawolaj("blokada"); },
        onError(e){ o.blad = "błąd odtwarzacza " + e.data; zawolaj("blad", o.blad); },
        onStateChange(e){
          if(o.czeka && e.data === YT.PlayerState.PLAYING){ o.czeka = false; o.p.pauseVideo(); o.p.seekTo(0, true); return; }
          zawolaj("stan", e.data);
        }
      }
    });
  }).catch(e => { o.blad = e; zawolaj("blad", e); });
  return o;
}

/** Zaczyna grać. odStartu() = sekundy od startu prezentacji, żeby wszyscy słyszeli to samo miejsce utworu.
    stan("gra" | "cisza" | "brak") mówi, co się dzieje. Zwraca { przelacz(), wycisz(), gotowa }; wycisz() = koniec, dźwięk cichnie przez CICHNIE_MS;
    gotowa = Promise: odtwarzacz ruszył albo wiadomo, że nic z tego. Jego start potrafi zatrzymać obraz na pół sekundy, więc dobrze przeczekać je przed animacją.
    Odtwarzacz jest na stronie, a nie w oknie prezentacji, bo gra jeszcze chwilę po jego zamknięciu. */
export function graj(odStartu, stan){
  const o = zapas && !zapas.blad ? zapas : odtwarzacz(false);
  if(zapas && zapas !== o) zapas.zniszcz();
  zapas = null;
  grajace++;
  let koniec = false, zatrzymane = false, zgrane = false, gra = false, juz;
  const gotowa = new Promise(r => { juz = r; });
  const brak = e => { if(!koniec){ console.warn("Muzyka:", e); stop(); stan("brak"); } };
  const limit = setTimeout(() => brak("YouTube nie odpowiada"), 10000);
  function stop(){
    if(zatrzymane) return;
    zatrzymane = koniec = true;
    juz();
    grajace--;
    clearTimeout(limit);
    o.zniszcz();
  }
  function wycisz(){
    if(koniec) return;
    if(!gra) return stop();
    koniec = true;
    const od = performance.now(), z = setInterval(() => {
      const ile = 1 - (performance.now() - od) / CICHNIE_MS;
      if(ile > 0) return o.p.setVolume(Math.round(GLOSNOSC * ile * ile));          // kwadrat, bo ucho słyszy ciszę nierówno
      clearInterval(z);
      stop();
    }, 60);
  }
  /* miejsce w utworze według zegara; długość znamy dopiero, gdy odtwarzacz coś wczytał */
  const tutaj = () => { const d = o.p.getDuration(); return d ? odStartu() % d : odStartu(); };
  function wlacz(){
    if(koniec) return;
    clearTimeout(limit);
    const p = o.p;
    o.czeka = false;
    p.setVolume(GLOSNOSC);
    p.unMute();
    if(Math.abs(p.getCurrentTime() - tutaj()) > 1) p.seekTo(tutaj(), true);
    p.playVideo();
    // przeglądarka bez kliknięcia na stronie nie pozwala na dźwięk; odtwarzacz wtedy po prostu stoi, więc pokazujemy „Włącz muzykę”
    setTimeout(() => { juz(); if(!gra && !koniec) stan("cisza"); }, 1500);
  }
  o.na = {
    gotowy: wlacz,
    blokada(){ stan("cisza"); },
    blad: brak,
    stan(s){
      gra = s === YT.PlayerState.PLAYING;
      if(s === YT.PlayerState.PAUSED) stan("cisza");
      if(!gra) return;
      juz();
      stan("gra");
      if(zgrane) return;
      zgrane = true;
      if(Math.abs(o.p.getCurrentTime() - tutaj()) > 1) o.p.seekTo(tutaj(), true);
    }
  };
  if(o.gotowy) wlacz();
  return { wycisz, gotowa, przelacz(){ if(!o.p || !o.p.playVideo) return; if(gra) o.p.pauseVideo(); else{ zgrane = false; o.p.unMute(); o.p.playVideo(); } } };
}
