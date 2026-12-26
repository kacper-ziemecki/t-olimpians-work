/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — kulisy prezentacji: sceny szykują się, zanim ktoś je zobaczy

   Gdy scena wchodzi na ekran prosto z HTML-a, przeglądarka musi w tej samej chwili rozkodować zdjęcia, złożyć ramki banerów, a przy pierwszej
   wizycie jeszcze skompilować program karty graficznej dla każdego efektu. To razem 0,3–1,5 s, więc wjazd się zacinał.
   Dlatego następna scena powstaje chwilę wcześniej za kulisami: w oknie tej samej wielkości, bez animacji i prawie przezroczystym
   (opacity .01, bo zupełnie niewidocznych rzeczy przeglądarka nie rysuje). Na scenę wchodzą potem te same, gotowe elementy.
   proba() robi to samo ze wszystkimi scenami po kolei już w poczekalni, gdzie krótki przestój nikomu nie przeszkadza.
   ══════════════════════════════════════════════════════════════════ */

/* Programy karty graficznej zostają w pamięci przeglądarki do jej aktualizacji, więc wystarczy jedna pełna próba na wersję. Numer przed nią trzeba podnieść, gdy dojdą nowe efekty. */
const PROBA = "tol_proba", WERSJA = "1 " + (/(Chrome|Firefox|Version)\/\d+/.exec(navigator.userAgent) || [""])[0];
/** Czy ta przeglądarka ma już próbę za sobą. */
export const poProbie = () => { try{ return localStorage.getItem(PROBA) === WERSJA; }catch(e){ return true; } };

/* w karcie w tle nie ma klatek, więc nie czekamy na nie dłużej niż chwilę */
const klatka = () => new Promise(r => { const t = setTimeout(r, 200); requestAnimationFrame(() => { clearTimeout(t); r(); }); });

/** Czeka, aż przeglądarka nadąży z rysowaniem (kilka klatek z rzędu bez przestoju): co najmniej min, najwyżej maks ms; dalej() = false przerywa. */
export async function spokoj(min, maks, dalej = () => true){
  const od = performance.now();
  let p = od, dobre = 0;
  while(p - od < maks && (dobre < 4 || p - od < min) && dalej()){
    await klatka();
    const t = performance.now();
    dobre = t - p < 45 ? dobre + 1 : 0;
    p = t;
  }
}

/** Stawia scenę za kulisami. gdzie = okno prezentacji albo <body>; klasy i scena = takie, jakie ma mieć okno, gdy scena wejdzie. Zwraca element dla naScene(). */
export function zaKulisami(gdzie, klasy, scena, html){
  const el = document.createElement("div"), s = gdzie.querySelector(":scope > .pr-scena");
  el.className = klasy + " pr-kulisy";
  el.dataset.scena = scena;
  el.inert = true;
  el.setAttribute("aria-hidden", "true");
  if(s) el.style.padding = `${s.offsetTop}px 0 ${Math.max(0, gdzie.clientHeight - s.offsetTop - s.offsetHeight)}px`;      // tyle miejsca, ile zostawia nagłówek i pasek na dole
  el.innerHTML = `<div class="pr-scena">${html}</div>`;
  gdzie.append(el);
  return el;
}
/** Przenosi gotowe elementy zza kulis na scenę; od tej chwili biegną ich animacje. */
export function naScene(scena, el){
  scena.replaceChildren(...el.firstChild.childNodes);
  el.remove();
}

/** Trzy karty do próby: dwie prawdziwe i jedna bez zdjęcia i bez ramki, bo taki baner rysuje się innymi efektami. */
export const kartyProby = karty => [karty[0], { ...(karty[1] || karty[0]), baner: "", film: "", tlo: "", ramka: "" }, karty[2] || karty[0]];
/** Próba: każda scena po kolei staje na chwilę za kulisami. sceny = [klasy, scena, html, ile ms co najmniej]; dalej(ms) = czy zdąży się jeszcze coś, co trwa ms; false przerywa od razu. */
export async function proba(sceny, dalej){
  for(const [klasy, scena, html, min = 250] of sceny){
    if(!dalej(min + 1250)) return;
    const el = zaKulisami(document.body, klasy, scena, html);
    try{ await spokoj(min, min + 1250, () => dalej(0)); }finally{ el.remove(); }
  }
  if(!dalej(0)) return;
  try{ localStorage.setItem(PROBA, WERSJA); }catch(e){}
}
