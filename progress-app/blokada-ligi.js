/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — „Liga” w pasku listy postępów, póki uczeń nie połączył konta Szkopuł

   Zamiast linku jest wtedy wygaszony klawisz z kłódką. Kliknięty przewija do sekcji „Liga i zawody”, przyciemnia resztę strony
   i pokazuje dymek ze strzałką przy formularzu logowania do Szkopuła. Dymek nie blokuje strony: można od razu pisać w formularzu.
   Wygląd: motyw/pasek.css (klawisz), liga.css (dymek). Wywołuje to index.html przy każdej zmianie danych ucznia.
   ══════════════════════════════════════════════════════════════════ */

const link = document.getElementById("navLiga"), klawisz = document.getElementById("navLigaBlok");
const ODSTEP = 18;                 // między dymkiem a formularzem; mieści się tu strzałka

let dymek = null, dziura = null;   // otwarty dymek i jasne miejsce, w którym jest formularz

/** tak = uczeń nie połączył jeszcze konta Szkopuł
    zapamietaj = następnym razem index.html pokaże kłódkę od pierwszej klatki, zanim przyjdą dane; w podglądzie z panelu admina nie */
export function zablokujLige(tak, zapamietaj = true){
  link.hidden = tak;
  klawisz.hidden = !tak;
  if(zapamietaj) try{ tak ? localStorage.setItem("tol_liga_blok", "1") : localStorage.removeItem("tol_liga_blok"); }catch(e){}
  if(!tak) zamknij();
}

/* formularz logowania; w podglądzie z panelu admina i podczas synchronizacji go nie ma, wtedy cała sekcja */
const cel = () => document.getElementById("lgForm") || document.getElementById("ligaBody");

function ustaw(){
  if(!dymek) return;
  const c = cel().getBoundingClientRect(), x = c.left + scrollX, y = c.top + scrollY, zapas = 14;
  Object.assign(dziura.style, { left: x - zapas + "px", top: y - zapas + "px", width: c.width + 2 * zapas + "px", height: c.height + 2 * zapas + "px" });
  const w = dymek.offsetWidth, lewo = Math.max(12, Math.min(x + (c.width - w) / 2, document.documentElement.clientWidth - w - 12));
  dymek.style.left = lewo + "px";
  dymek.style.top = y - zapas - ODSTEP - dymek.offsetHeight + "px";
  dymek.style.setProperty("--strzalka", x + c.width / 2 - lewo + "px");
}
const rozmiar = new ResizeObserver(ustaw);

function otworz(){
  zamknij();
  const form = document.getElementById("lgForm");
  dziura = document.createElement("div");
  dziura.className = "bl-dziura";
  dymek = document.createElement("div");
  dymek.className = "bl-dymek";
  dymek.setAttribute("role", "dialog");
  dymek.setAttribute("aria-labelledby", "blTytul");
  dymek.setAttribute("aria-describedby", "blOpis");
  dymek.innerHTML = `<b id="blTytul">Najpierw połącz konto Szkopuł</b>
    <p id="blOpis">${form ? "Wpisz tutaj login i hasło do Szkopuła. Gdy pobierzemy Twoje zadania, Liga się odblokuje." : "Liga odblokuje się, gdy w tej sekcji będzie połączone konto Szkopuł."}</p>
    <button type="button" class="btn-primary">${form ? "Uzupełnij dane" : "Rozumiem"}</button>`;
  document.body.append(dziura, dymek);
  ustaw();
  dymek.querySelector("button").addEventListener("click", () => {
    const pole = document.querySelector("#lgForm input");
    zamknij();
    if(pole) pole.focus({ preventScroll: true });
  });
  rozmiar.observe(document.body);              // wykresy i lista wczytują się później i przesuwają sekcję
  rozmiar.observe(document.getElementById("ligaBody"));
  const pasek = document.querySelector(".pasek");
  scrollTo({ top: dymek.getBoundingClientRect().top + scrollY - pasek.offsetHeight - 34, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  dymek.querySelector("button").focus({ preventScroll: true });
}
function zamknij(wroc){
  if(!dymek) return;
  rozmiar.disconnect();
  dymek.remove(); dziura.remove();
  dymek = dziura = null;
  if(wroc) klawisz.focus({ preventScroll: true });
}

klawisz.addEventListener("click", otworz);
document.addEventListener("pointerdown", e => { if(dymek && !dymek.contains(e.target) && !klawisz.contains(e.target)) zamknij(); });
document.addEventListener("focusin", e => { if(dymek && !dymek.contains(e.target) && e.target !== klawisz) zamknij(); });
document.addEventListener("keydown", e => { if(e.key === "Escape" && dymek) zamknij(true); });
