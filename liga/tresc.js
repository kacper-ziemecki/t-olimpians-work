/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — treści zadań ze Szkopuła na stronie konkursu

   Plik albo HTML pobiera za nas funkcja netlify/functions/szkopul-tresc.mjs.
     PDF   rysuje pdf.js, strona po stronie, z warstwą tekstu do kopiowania (działa też na telefonach)
     HTML  przechodzi przez listę dozwolonych znaczników; obrazki ze wzorami (także limity) są już w treści, wkleja je funkcja
   ══════════════════════════════════════════════════════════════════ */

const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/";
const SZKOPUL = "https://szkopul.edu.pl/problemset/problem/";

const kartki = new Map();       // id → element; raz wczytana treść zostaje, choć strona konkursu rysuje się od nowa
/** Element z treścią zadania. Wypełnia się sam. */
export function trescSzkopula(id){
  let el = kartki.get(id);
  if(el) return el;
  el = document.createElement("div");
  kartki.set(id, el);
  wczytaj(id, el);
  return el;
}

async function wczytaj(id, el){
  el.className = "kartka pusta";
  el.innerHTML = "<p>Wczytuję treść…</p>";
  try{
    const r = await fetch("/api/szkopul-tresc/" + encodeURIComponent(id) + "?w=2");      // w=2: treść z wklejonymi wzorami, a nie dawna z pamięci przeglądarki
    if(!r.ok) throw new Error("Treść: " + r.status);
    if((r.headers.get("Content-Type") || "").startsWith("application/pdf")) await zPdf(await r.arrayBuffer(), el);
    else{
      const html = oczysc((await r.json()).html, id);
      el.replaceChildren(html);
      el.className = "kartka kartka-html";
    }
  }catch(e){
    console.error(e);
    el.className = "kartka pusta";
    el.innerHTML = `<p>Nie udało się wczytać treści. <button type="button" class="link">Spróbuj ponownie</button></p>`;
    el.querySelector("button").addEventListener("click", () => wczytaj(id, el), { once: true });
  }
}

/* ─ PDF ─ */

let pdfjs = null;
async function zPdf(dane, el){
  pdfjs ||= import(PDFJS + "pdf.min.mjs").then(m => { m.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs"; return m; });
  const P = await pdfjs.catch(e => { pdfjs = null; throw e; });
  const pdf = await P.getDocument({ data: dane, isEvalSupported: false, cMapUrl: PDFJS.replace("legacy/build/", "cmaps/"), cMapPacked: true, standardFontDataUrl: PDFJS.replace("legacy/build/", "standard_fonts/") }).promise;
  const px = Math.min(1900, Math.max(700, el.clientWidth) * Math.min(2, devicePixelRatio || 1) * 1.25), strony = [];
  for(let i = 1; i <= pdf.numPages; i++){
    const strona = await pdf.getPage(i), baza = strona.getViewport({ scale: 1 }), v = strona.getViewport({ scale: px / baza.width });
    const c = document.createElement("canvas"), t = document.createElement("div");
    t.className = "textLayer";
    c.width = Math.floor(v.width); c.height = Math.floor(v.height);
    const g = c.getContext("2d", { willReadFrequently: true });
    await strona.render({ canvasContext: g, viewport: v }).promise;
    await new P.TextLayer({ textContentSource: strona.streamTextContent(), container: t, viewport: baza }).render();
    strony.push({ c, t, baza, druk: zadrukowane(g, c.width, c.height) });
  }
  // marginesy kartki tylko zmniejszałyby tekst, więc je ucinamy: z boków tak samo na każdej stronie
  const pelne = strony.filter(s => s.druk), lewo = Math.min(...pelne.map(s => s.druk[0] / s.c.width)), prawo = Math.max(...pelne.map(s => s.druk[2] / s.c.width));
  if(!pelne.length) throw new Error("Treść: pusty PDF");
  el.className = "kartka";
  el.replaceChildren(...pelne.map(({ c, t, baza, druk }) => {
    const d = document.createElement("div"), ark = document.createElement("div"), M = .035;
    const x = Math.max(0, lewo - M), w = Math.min(1, prawo + M) - x, y = Math.max(0, druk[1] / c.width - M), h = Math.min(c.height / c.width, druk[3] / c.width + M) - y;
    d.className = "strona-pdf"; ark.className = "ark";
    d.style.aspectRatio = w + " / " + h;
    ark.style.cssText = `width:${100 / w}%;margin:${-100 * y / w}% 0 0 ${-100 * x / w}%`;
    ark.append(c, t);
    d.append(ark);
    new ResizeObserver(() => { if(ark.clientWidth) ark.style.setProperty("--scale-factor", ark.clientWidth / baza.width); }).observe(ark);
    return d;
  }));
}
/** Najmniejszy prostokąt [x0, y0, x1, y1] ze wszystkim, co nie jest białe, albo null. */
function zadrukowane(g, w, h){
  const p = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for(let y = 0, i = 0; y < h; y++) for(let x = 0; x < w; x++, i++) if((p[i] & 0xf0f0f0) !== 0xf0f0f0){
    if(x < x0) x0 = x;
    if(x > x1) x1 = x;
    if(y < y0) y0 = y;
    y1 = y;
  }
  return x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1];
}

/* ─ HTML ─ */

const DOBRE = new Set("P DIV SPAN H1 H2 H3 H4 B STRONG I EM U TT CODE PRE SUP SUB BR HR UL OL LI DL DT DD TABLE THEAD TBODY TR TD TH IMG CENTER BLOCKQUOTE".split(" "));
const PRECZ = new Set("SCRIPT STYLE FORM BUTTON INPUT SELECT TEXTAREA IFRAME OBJECT EMBED LINK META TEMPLATE NOSCRIPT SVG MATH TITLE".split(" "));
/** Wzór, którego nie udało się wkleić, ładuje się ze Szkopuła: próbujemy trzy razy, a potem w jego miejscu widać napis zamiast pustki. */
function pilnuj(img, adres, proba = 1){
  img.addEventListener("error", () => {
    if(proba > 2){ img.alt = "[wzór się nie wczytał, zobacz treść na Szkopule]"; return; }
    setTimeout(() => { pilnuj(img, adres, proba + 1); img.src = adres + "?proba=" + proba; }, 1500 * proba);
  }, { once: true });
}
/** Przepisuje tylko dozwolone znaczniki, bez atrybutów. Z nieznanych zostaje sam tekst. */
function oczysc(html, id){
  const dok = new DOMParser().parseFromString(html, "text/html"), wynik = document.createDocumentFragment();
  const skad = dok.querySelector('.nav-content > div[width] > div, .nav-content > div[width]');
  if(!skad) throw new Error("Treść: nieznany układ strony");
  const przepisz = (z, dokad) => {
    for(const n of z.childNodes){
      if(n.nodeType === 3) dokad.append(n.data);
      else if(n.nodeType === 1 && !PRECZ.has(n.tagName.toUpperCase())){
        if(!DOBRE.has(n.tagName)){ przepisz(n, dokad); continue; }
        const e = document.createElement(n.tagName);
        if(n.tagName === "IMG"){
          const u = new URL(n.getAttribute("src") || "", SZKOPUL + id + "/site/"), wklejony = /^data:image\/(png|gif|jpeg);base64,/.test(u.href);
          if(!wklejony && u.origin !== "https://szkopul.edu.pl") continue;
          e.referrerPolicy = "no-referrer"; e.alt = n.getAttribute("alt") || "";
          if(!wklejony) pilnuj(e, u.href);
          e.src = u.href;
        }
        for(const a of ["colspan", "rowspan"]) if(/^\d{1,2}$/.test(n.getAttribute(a) || "")) e.setAttribute(a, n.getAttribute(a));
        przepisz(n, e);
        dokad.append(e);
      }
    }
  };
  przepisz(skad, wynik);
  return wynik;
}
