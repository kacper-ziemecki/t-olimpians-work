/* T-Olimpians League — czy strona ma pokazać styl „Hala” od razu, bez glitcha (hala.js). Zwykły skrypt w <head>, żeby stary styl nie mignął.
   Od razu: gdy przychodzimy ze strony, która już była w tym stylu (link, przekierowanie, odświeżenie, powrót), i przy ograniczonych animacjach.
   Każde inne wejście (adres, zakładka, inna część serwisu) zaczyna się w stylu klawiatury i dostaje glitch.
   Obrazy nowego stylu pobierają się od razu, razem ze stroną, żeby glitch nie musiał na nie czekać (window.halaObrazy trzyma je w pamięci dla hala.js).
   W sessionStorage „hala” = czy ostatnia strona ligi w tej karcie zdążyła się zamienić. W nowej karcie wpisu nie ma, wtedy wystarczy, że link był na stronie ligi. */
(() => {
  const html = document.documentElement, nawigacja = performance.getEntriesByType("navigation")[0];
  let bylo = null;
  try{ bylo = sessionStorage.getItem("hala"); }catch(e){}
  const zLigi = nawigacja && nawigacja.type !== "navigate" ? bylo === "1" : bylo !== "0" && document.referrer.startsWith(location.origin + "/liga/");
  if(zLigi || matchMedia("(prefers-reduced-motion: reduce)").matches) html.classList.add("hala");
  else{
    let konto = null;
    try{ konto = localStorage.getItem("tol_uczen_hasz"); }catch(e){}
    const tel = matchMedia("(max-width:760px),(max-width:1000px) and (max-aspect-ratio:1/1)").matches ? "-tel" : "";      // jak pionowo w hala.js
    const gosc = !konto && !new URLSearchParams(location.search).has("k") && /^\/liga\/(index\.html)?$/.test(location.pathname);     // górna sekcja i gabloty są tylko u gościa
    window.halaObrazy = ["hala-blacha", "hala-rama", "hala-blacha-czerwona", "hala-rysy", "hala-gabloty-swieca", "hala-tlo", "hala-blacha-ciemna", ...(gosc ? ["hala-film" + tel, "hala-przod" + tel, "hala-gabloty"] : [])]
      .map(n => { const i = new Image(); i.fetchPriority = "low"; i.src = "/img/liga/" + n + ".webp"; return i; });
  }
  const zapisz = () => { try{ sessionStorage.setItem("hala", html.classList.contains("hala") ? "1" : "0"); }catch(e){} };
  addEventListener("pagehide", () => { zapisz(); html.classList.remove("glitch"); });
  /* Wyjście na stronę w stylu klawiatury: tam czeka glitch (motyw/glitch-z-ligi.js), więc przeglądarka robi jedno zdjęcie całej strony, razem z paskiem.
     pageswap jest przed zdjęciem, a pagehide może przyjść już po starcie nowej strony, dlatego wpis „hala” robią oba. */
  addEventListener("pageswap", e => {
    zapisz();
    const cel = e.activation && e.activation.entry && e.activation.entry.url;
    if(cel && html.classList.contains("hala") && !/^\/liga(\/|$)/.test(new URL(cel).pathname)) html.classList.add("glitch");
  });
})();
