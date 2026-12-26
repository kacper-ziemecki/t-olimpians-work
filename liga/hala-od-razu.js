/* T-Olimpians League — czy strona ma pokazać styl „Hala” od razu, bez glitcha (hala.js). Zwykły skrypt w <head>, żeby stary styl nie mignął.
   Od razu: gdy przychodzimy ze strony, która już była w tym stylu (link, przekierowanie, odświeżenie, powrót), i przy ograniczonych animacjach.
   Każde inne wejście (adres, zakładka, inna część serwisu) zaczyna się w stylu klawiatury i dostaje glitch.
   W sessionStorage „hala” = czy ostatnia strona ligi w tej karcie zdążyła się zamienić. W nowej karcie wpisu nie ma, wtedy wystarczy, że link był na stronie ligi. */
(() => {
  const html = document.documentElement, nawigacja = performance.getEntriesByType("navigation")[0];
  let bylo = null;
  try{ bylo = sessionStorage.getItem("hala"); }catch(e){}
  const zLigi = nawigacja && nawigacja.type !== "navigate" ? bylo === "1" : bylo !== "0" && document.referrer.startsWith(location.origin + "/liga/");
  if(zLigi || matchMedia("(prefers-reduced-motion: reduce)").matches) html.classList.add("hala");
  addEventListener("pagehide", () => { try{ sessionStorage.setItem("hala", html.classList.contains("hala") ? "1" : "0"); }catch(e){} });
})();
