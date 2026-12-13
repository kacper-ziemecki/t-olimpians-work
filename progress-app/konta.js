/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — konta ucznia na Codeforces i CodeChefie

   Uczeń podaje sam login (w oknie banera, profil.js), a wyniki są publiczne, więc hasła nie potrzebujemy.
   Z tych liczb odblokowują się odznaki i statystyki na banerze (baner.js, faktyZ).

   DANE: training_items_<hasz>_liga/cf i …/cc = { login, rating, max, zadania, sync }
     rating = teraz (0 = konto bez startów), max = najwyższy w historii, zadania = ile rozwiązanych
     Dokument „cf” z samym loginem zapisuje też strona konkursu (liga/strona.js); liczby dochodzą przy najbliższym odświeżeniu.
   Codeforces ma publiczne API, które odpowiada przeglądarce; CodeChef idzie przez nasze proxy (szkopul-proxy/worker.js).
   ══════════════════════════════════════════════════════════════════ */

import { doc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, ligaCollection } from "/progress-app/uczniowie.js";
import { PROXY } from "/progress-app/szkopul.js";
import { odswiezony } from "/olimpiady/olimp.js";

const ODSWIEZ_MS = 6 * 60 * 60 * 1000;
export const KONTA = [
  { id: "cf", nazwa: "Codeforces", link: /codeforces\.com\/profile\/([^/?#\s]+)/i, pobierz: zCodeforces },
  { id: "cc", nazwa: "CodeChef", link: /codechef\.com\/users\/([^/?#\s]+)/i, pobierz: zCodeChefa }
];
export const kontoOf = id => KONTA.find(k => k.id === id);

const doOsoby = t => Object.assign(new Error(t), { doOsoby: true });
const liczba = v => Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
const czekaj = ms => new Promise(r => setTimeout(r, ms));

async function cf(metoda){
  for(let proba = 0; ; proba++){
    let d = null;
    try{ d = await (await fetch("https://codeforces.com/api/" + metoda)).json(); }catch(e){}
    if(d && d.status === "OK") return d.result;
    const opis = (d && d.comment) || "";
    if(/not found/i.test(opis)) throw doOsoby("Nie ma takiego konta na Codeforces. Sprawdź login.");
    if(proba || !/limit/i.test(opis)) throw doOsoby("Codeforces nie odpowiada. Spróbuj za chwilę.");
    await czekaj(2200);      // API przyjmuje jedno zapytanie na dwie sekundy
  }
}
async function zCodeforces(login){
  const l = encodeURIComponent(login), [u] = await cf("user.info?handles=" + l), zgl = await cf("user.status?handle=" + l);
  const zadania = new Set(zgl.filter(s => s.verdict === "OK" && s.problem).map(s => [s.problem.contestId || s.problem.problemsetName, s.problem.index].join("/")));
  return { login: u.handle, rating: liczba(u.rating), max: liczba(u.maxRating), zadania: zadania.size };
}
async function zCodeChefa(login){
  let d = null;
  try{ d = await (await fetch(PROXY + "/codechef/" + encodeURIComponent(login))).json(); }catch(e){}
  if(d && d.brakKonta) throw doOsoby("Nie ma takiego konta na CodeChefie. Sprawdź login.");
  if(!d || !Number.isFinite(d.solved)) throw doOsoby("CodeChef nie odpowiada. Spróbuj za chwilę.");
  return { login: d.user || login, rating: liczba(d.rating), max: Math.max(liczba(d.max), liczba(d.rating)), zadania: liczba(d.solved) };
}

/** Login z tego, co uczeń wpisał albo wkleił (także adres profilu); "" = to nie jest login. */
export function loginZ(id, tekst){
  const t = String(tekst || "").trim(), m = kontoOf(id).link.exec(t), l = m ? m[1] : t.replace(/^@/, "");
  return /^[\w.-]{2,40}$/.test(l) ? l : "";
}
/** Świeży dokument konta. stare = poprzedni; najwyższy rating tego samego konta nigdy nie maleje. */
export async function pobierzKonto(id, login, stare){
  const d = await kontoOf(id).pobierz(login), to = stare && String(stare.login).toLowerCase() === d.login.toLowerCase();
  return { ...d, max: Math.max(d.max, to ? liczba(stare.max) : 0), sync: Date.now() };
}
/** d = null odłącza konto. Tak samo zapisuje się dokument „olimp” (olimpiady/olimp.js). */
export const zapiszKonto = (hash, id, d) => d ? setDoc(doc(db, ligaCollection(hash), id), d) : deleteDoc(doc(db, ligaCollection(hash), id));

export const doOdswiezenia = k => !!(k && k.login) && !(Date.now() - k.sync < ODSWIEZ_MS);
/** Odświeża konta starsze niż 6 godzin. dokumenty = { cf, cc, olimp }, zapisz(id, d) = co zrobić z nowymi liczbami.
    Wyniki z olimpiad sprawdza od nowa, gdy w bazie są nowe. Błąd jednego serwisu zostawia jego poprzednie liczby. */
export async function odswiezKonta(dokumenty, zapisz){
  const olimp = odswiezony(dokumenty.olimp).then(o => o && zapisz("olimp", o)).catch(e => console.warn("Wyniki olimpiad:", e));
  await Promise.all(KONTA.filter(k => doOdswiezenia(dokumenty[k.id])).map(async k => {
    const stare = dokumenty[k.id];
    try{ await zapisz(k.id, await pobierzKonto(k.id, stare.login, stare)); }
    catch(e){ console.warn(k.nazwa + ":", e); }
  }));
  await olimp;
}
