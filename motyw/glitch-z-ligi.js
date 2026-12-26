/* T-Olimpians — wejście z ligi (styl „Hala”) na stronę w stylu klawiatury: ten sam glitch co na ligę, tylko w drugą stronę.
   Zwykły skrypt w <head> każdej zielonej strony (motyw/navbar-wstaw.js, progress-app), bo musi zdążyć przed pierwszą klatką.
   Gdy nie przychodzimy z ligi, nic nie robi. Pierwszą połowę, psucie się strony ligi, robi wyjdz() w liga/hala.js.
   Bez przejść między stronami (np. Firefox albo odpowiedź serwera po ponad 4 s) nie ma zdjęcia ligi, wtedy psuje się sama nowa strona. */
(() => {
  const html = document.documentElement, spokojnie = matchMedia("(prefers-reduced-motion: reduce)");
  const styl = document.createElement("style");
  styl.textContent = `@view-transition{navigation:auto;}
html.glitch body,html.glitch body *{view-transition-name:none !important;}
html.glitch::view-transition{background:#08090a;pointer-events:none;}
html.glitch::view-transition-group(*),html.glitch::view-transition-new(hl-plotno){animation:none !important;mix-blend-mode:normal;}
html.glitch::view-transition-old(root),html.glitch::view-transition-new(root){animation:hl-trwa 2.5s linear both !important;mix-blend-mode:normal;}
html.glitch::view-transition-new(root){clip-path:polygon(0 0,0 0,0 0);}
@keyframes hl-trwa{from,to{opacity:1;}}
.hl-plotno{position:fixed;inset:0;z-index:2147483647;width:100vw;height:100vh;pointer-events:none;view-transition-name:hl-plotno;}`;      // 2.5 s = bezpiecznik, zwykle kończy skipTransition() niżej

  /* Skąd przychodzimy: poprzednia strona to liga i zdążyła już przejść w styl „Hala”. Odświeżenie się nie liczy. */
  const zLigi = () => {
    const a = window.navigation && navigation.activation, typ = performance.getEntriesByType("navigation")[0];
    const skad = a ? a.from && a.from.url : typ && typ.type === "navigate" && document.referrer;
    let hala = null;
    try{ hala = sessionStorage.getItem("hala"); }catch(e){}
    return !!skad && hala === "1" && !spokojnie.matches && skad.startsWith(location.origin) && /^\/liga(\/|$)/.test(new URL(skad).pathname);
  };

  let efekty = null, trwa = false;
  const szykuj = () => { document.head.append(styl); efekty = efekty || import("/motyw/glitch.js"); efekty.catch(() => {}); };
  async function glitch(vt){
    if(trwa) return;
    trwa = true;
    const c = document.createElement("canvas");                          // od razu, bo przejście bierze tylko to, co jest na stronie w tej chwili
    c.className = "hl-plotno"; c.width = innerWidth; c.height = innerHeight;
    c.setAttribute("aria-hidden", "true");
    html.classList.add("glitch");
    html.append(c);
    let g = null;
    try{
      const { nowyGlitch } = await efekty;
      if(vt) await vt.ready;
      g = nowyGlitch(html, html, c);
      await g.odslon(!!vt);
    }catch(e){ console.warn("Glitch:", e); }
    finally{
      if(vt){ vt.skipTransition(); await vt.finished.catch(() => {}); }
      if(g) g.koniec();
      c.remove(); styl.remove();
      html.classList.remove("glitch");
      trwa = false;
    }
  }

  if(zLigi()) szykuj();
  if("onpagereveal" in window) addEventListener("pagereveal", e => { if(zLigi()){ szykuj(); glitch(e.viewTransition); } else styl.remove(); });
  else if(styl.isConnected) addEventListener("DOMContentLoaded", () => glitch(null), { once: true });
  /* „Wstecz” przywraca stronę z pamięci bez uruchamiania skryptów, więc zgoda na przejście musi czekać na niej już wcześniej. */
  addEventListener("pagehide", e => { if(e.persisted) document.head.append(styl); });
})();
