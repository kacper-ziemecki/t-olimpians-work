/* T-Olimpians — burger menu paska na telefonie (liga/index.html, progress-app/index.html), tak jak na stronie głównej.
   Wygląd w motyw/pasek.css: do 760 px linki chowają się do menu pod paskiem. */
(() => {
  const pasek = document.querySelector(".pasek"), linki = pasek && pasek.querySelector(".pasek-linki");
  if(!linki) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "pasek-burger"; b.innerHTML = "<span></span><span></span>";
  linki.id ||= "pasekLinki";
  for(const [k, v] of Object.entries({ "aria-label": "Menu", "aria-expanded": "false", "aria-controls": linki.id })) b.setAttribute(k, v);
  pasek.append(b);
  const otwarte = () => pasek.classList.contains("otwarty");
  const zamknij = () => { pasek.classList.remove("otwarty"); b.setAttribute("aria-expanded", "false"); };
  b.addEventListener("click", () => b.setAttribute("aria-expanded", String(pasek.classList.toggle("otwarty"))));
  linki.addEventListener("click", e => { if(e.target.closest("a,button")) zamknij(); });
  // dotknięcie poza paskiem i Esc też zamykają; pusty touchstart włącza :active na iPhonie (klawisze się wciskają)
  document.addEventListener("click", e => { if(otwarte() && !pasek.contains(e.target)) zamknij(); });
  document.addEventListener("keydown", e => { if(e.key === "Escape" && otwarte()){ zamknij(); b.focus(); } });
  document.addEventListener("touchstart", () => {}, { passive: true });
})();
