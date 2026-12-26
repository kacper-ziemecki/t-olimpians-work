/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — okno po założeniu konta (league.js)

   Pokazuje hasz i wszystko, co trzeba o nim wiedzieć: czym jest, gdzie działa, co zrobić, gdy się go zapomni, i zaproszenie na Discorda.
   Okno jest nad resztą strony, więc dymek z league.js byłby pod nim: o skopiowaniu mówi sam klawisz.
   ══════════════════════════════════════════════════════════════════ */

import { formatHash } from "/progress-app/uczniowie.js";

export const DISCORD = "https://discord.gg/cgvWjzB5e4";
export const TELEFON = "+48 720 854 368";
export const telefonHTML = `<a class="lw-tel" href="tel:${TELEFON.replace(/ /g, "")}">${TELEFON.replace(/ /g, "\u00a0")}</a>`;
export const haszHTML = h => `<span class="lw-hasz">${formatHash(h).split("-").map(x => `<b>${x}</b>`).join("")}</span>`;

const plik = h => `T-Olimpians League\r
Twój hasz: ${formatHash(h)}\r
\r
Tym haszem logujesz się tutaj:\r
Liga: ${location.origin}/liga/\r
Profil Olimpijczyka (lista zadań i postępy): ${location.origin}/progress-app/\r
\r
Hasz zastępuje login i hasło, więc nikomu go nie pokazuj.\r
Nie pamiętasz go? Zadzwoń: ${TELEFON} (Kacper Ziemecki, T-Olimpians).\r
Discord: ${DISCORD}\r
`;

/** dalej() loguje na nowe konto i rysuje jego stronę; gdy rzuci błąd, okno zostaje z jego treścią (opisBledu). */
export function oknoNowegoKonta(hash, dalej, opisBledu){
  const o = document.createElement("dialog");
  o.className = "lw-okno lw-witaj";
  o.setAttribute("aria-labelledby", "nkTytul");
  o.innerHTML = `<h2 id="nkTytul" tabindex="-1">Konto gotowe</h2>
    <p>To Twój hasz. Zapisz go, zanim pójdziesz dalej.</p>
    ${haszHTML(hash)}
    <div class="guziki"><button type="button" class="btn-ghost" data-kopiuj>Kopiuj hasz</button><button type="button" class="btn-ghost" data-pobierz>Pobierz plik</button></div>
    <dl class="lw-info">
      <div><dt>Co to jest hasz?</dt><dd>16 znaków, którymi się logujesz. Zastępują login i hasło, więc nikomu ich nie pokazuj: kto zna Twój hasz, ten wejdzie na Twoje konto. Na tym urządzeniu już Cię zapamiętaliśmy.</dd></div>
      <div><dt>Gdzie działa?</dt><dd>W lidze i w <a href="/progress-app/" target="_blank" rel="noopener">Profilu Olimpijczyka</a>. Masz tam własną listę zadań i widzisz swoje postępy.</dd></div>
      <div><dt>Nie pamiętasz go?</dt><dd>Zadzwoń pod ${telefonHTML}. Odbierze Kacper Ziemecki, CEO <nobr>T-Olimpians</nobr>. Poda Ci Twój hasz i wszystko wyjaśni.</dd></div>
      <div><dt>Dołącz do nas na Discordzie</dt><dd>Jest tam społeczność T-Olimpians: poznasz innych zawodników i zapytasz o zadania i rundy.</dd>
        <dd><a class="btn-ghost" href="${DISCORD}" target="_blank" rel="noopener">Wejdź na Discorda</a></dd></div></dl>
    <p class="blad" role="alert"></p>
    <button type="button" class="btn-primary" data-dalej>Mam zapisany hasz, wchodzę</button>`;
  document.body.append(o);
  const kopiuj = o.querySelector("[data-kopiuj]"), wejdz = o.querySelector("[data-dalej]"), blad = o.querySelector(".blad");
  kopiuj.addEventListener("click", async () => {
    try{ await navigator.clipboard.writeText(formatHash(hash)); kopiuj.textContent = "Skopiowano"; }
    catch(e){ kopiuj.textContent = "Zaznacz i skopiuj"; }
    setTimeout(() => { kopiuj.textContent = "Kopiuj hasz"; }, 2500);
  });
  o.querySelector("[data-pobierz]").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([plik(hash)], { type: "text/plain;charset=utf-8" }));
    a.download = "t-olimpians-hasz.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  wejdz.addEventListener("click", async () => {
    if(wejdz.disabled) return;
    blad.textContent = "";
    wejdz.disabled = true;
    try{ await dalej(); o.close(); }
    catch(e){ console.error(e); blad.textContent = opisBledu(e); wejdz.disabled = false; }
  });
  o.addEventListener("cancel", e => { e.preventDefault(); wejdz.focus(); });       // Esc nie zamyka: hasz łatwo byłoby przegapić
  o.addEventListener("close", () => o.remove());
  o.showModal();
  o.querySelector("h2").focus();
}
