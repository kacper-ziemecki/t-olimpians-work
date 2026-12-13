/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — konto Szkopuł zawodnika na stronie ligi (league.js)

   Nowe konto wymaga zalogowania do Szkopuła (formularz w league.js). Kto założył konto wcześniej i nie ma go połączonego,
   dostaje przy każdym wejściu na /liga/ okno z prośbą i wyjaśnieniem (oknoSzkopula).
   Dane są te same co z listy postępów: dokument „szkopul”, opis w progress-app/liga.js. Hasła nie zapisujemy, sesja zostaje w przeglądarce.
   ══════════════════════════════════════════════════════════════════ */

import { doOsoby, zapiszSzkopul, dopiszZadania } from "/liga/konto.js";
import { szkopul, sesjaSzkopul, zapamietajSesje, zapomnijSzkopul, wejdzSzkopul, pobierzListe, zbadajUkryte, zUkrytymi, AUTO_SYNC_MS, UKRYTE_CO_MS } from "/progress-app/szkopul.js";

/** Loguje do Szkopuła i pobiera zadania: { sesja, zadania }. Błąd ma zdanie dla zawodnika. */
export async function polaczSzkopul(login, haslo){
  if(!login || !haslo) throw doOsoby("Wpisz login i hasło do Szkopuła.");
  let sesja;
  try{ sesja = await wejdzSzkopul(login, haslo); }
  catch(e){ console.error("Szkopuł:", e); throw doOsoby(/login lub hasło/i.test(e.message) ? "Zły login lub hasło do Szkopuła." : e.message); }
  // konto jest potwierdzone; gdy sama lista się nie wczyta, dociągnie ją odswiezSzkopul przy następnym wejściu
  const zadania = await pobierzListe(sesja, null).catch(e => { console.error("Szkopuł, lista zadań:", e); return { login: sesja.login, sync: 0, ukryte: 0, zrobione: [], proby: [] }; });
  return { sesja, zadania };
}

/** Dlaczego o to prosimy. */
export const powodyHTML = `<ul class="lw-powody">
  <li>W rundach są zadania ze Szkopuła. Wysyłamy je i sprawdzamy przez Twoje konto, więc bez niego nie dostaniesz za nie punktów.</li>
  <li>Zadania, które masz już zrobione na Szkopule, policzą się do odznak i statystyk na banerze.</li>
  <li>Na rundy wybieramy zadania, których nikt z uczestników jeszcze nie robił.</li></ul>`;
/** uczen = konto z panelu uczniów: jego listy zadań nie ma w publicznych danych ligi. */
export const polaHTML = uczen => `<label for="szkLogin">Login na Szkopule</label><input type="text" id="szkLogin" name="szkLogin" maxlength="150" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false">
  <label for="szkHaslo">Hasło do Szkopuła</label><input type="password" id="szkHaslo" name="szkHaslo" autocomplete="current-password" aria-describedby="szkInfo">
  <p class="nota" id="szkInfo">Hasła nie zapisujemy. Służy tylko do jednorazowego zalogowania na Szkopule. Zapisujemy Twój login i listę zadań.${uczen ? "" : " Lista zadań jest publiczna i widać przy niej Twój nick, ale nie login."} Nie masz konta? <a href="https://szkopul.edu.pl/register/" target="_blank" rel="noopener">Załóż je na Szkopule</a>, jest darmowe.</p>`;

export const brakSzkopula = u => !(u.dokumenty.szkopul && u.dokumenty.szkopul.login);

let okno = null;
/** Okno dla konta bez Szkopuła. gotowe() woła się po połączeniu. */
export function oknoSzkopula(u, gotowe){
  if(okno) return;
  const o = okno = document.createElement("dialog");
  o.className = "lw-okno";
  o.setAttribute("aria-labelledby", "szkTytul");
  o.innerHTML = `<h2 id="szkTytul">Połącz konto Szkopuł</h2>
    <p>Żeby startować w rundach, potrzebujesz konta na Szkopule, a Twoje nie jest jeszcze połączone. Dlaczego o nie prosimy:</p>
    ${powodyHTML}
    <form novalidate>${polaHTML(!u.otwarte)}<p class="blad" role="alert"></p>
      <div class="guziki"><button class="btn-primary">Połącz konto</button><button type="button" class="btn-ghost">Później</button></div></form>`;
  document.body.append(o);
  const f = o.querySelector("form"), [tak, nie] = f.querySelectorAll("button"), blad = f.querySelector(".blad");
  o.addEventListener("close", () => { o.remove(); okno = null; });
  nie.addEventListener("click", () => o.close());
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if(tak.disabled) return;
    blad.textContent = "";
    tak.disabled = true; tak.textContent = "Łączę ze Szkopułem…";
    try{
      const { sesja, zadania } = await polaczSzkopul(f.szkLogin.value.trim(), f.szkHaslo.value);
      await zapiszSzkopul(u, zadania);
      zapamietajSesje(u.hash, sesja);
      o.close();
      gotowe();
    }catch(err){
      if(!err.doOsoby) console.error(err);
      blad.textContent = err.doOsoby ? err.message : "Nie udało się zapisać danych. Sprawdź internet i spróbuj ponownie.";
      tak.disabled = false; tak.textContent = "Połącz konto";
    }
  });
  o.showModal();
}

/** Cicha synchronizacja przy wejściu na stronę, tak jak na liście postępów (progress-app/liga.js): lista najwyżej co 6 godzin, zadania spoza niej co tydzień.
    Konto otwarte, które ma Szkopuł, a nie ma jeszcze zadań w panelu konkursów, dopisuje je nawet bez sesji. */
export async function odswiezSzkopul(u){
  if(u.blokada) return;
  const s = sesjaSzkopul(u.hash);
  try{
    await dopiszZadania(u);
    if(!s) return;
    const d = u.dokumenty.szkopul;
    let z = d && d.login ? { ...d, zrobione: d.zrobione || [], proby: d.proby || [] } : null;
    if(!z || Date.now() - (z.sync || 0) > AUTO_SYNC_MS) await zapiszSzkopul(u, z = await pobierzListe(s, z));
    if(Date.now() - (z.ukryte || 0) > UKRYTE_CO_MS)
      await zapiszSzkopul(u, zUkrytymi(z, await zbadajUkryte({ pytaj: sciezka => szkopul(s, sciezka), pomin: new Set(z.zrobione) })));
  }catch(e){
    console.error("Szkopuł:", e);
    if(e.expired) zapomnijSzkopul();
  }
}
