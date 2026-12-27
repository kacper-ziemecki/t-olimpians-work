/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — runda łączona na stronie rundy: pozostałe ligi

   Strona rundy (strona.js) pokazuje zawsze konkurs jednej ligi. Gdy należy on do rundy łączonej (pole „grupa”, opis w konkursy.js), ten moduł dokłada resztę:
     • konkursy pozostałych lig na żywo: godziny startów w poczekalni i link do własnej ligi,
     • karty ich uczestników: poczekalnia i prezentacja na starcie pokazują wszystkich,
     • ich zadania i wyniki: dopiero pod koniec rundy, na wspólne zakończenie.
   Każdą z tych rzeczy wczytujemy dopiero wtedy, gdy jest potrzebna, bo karty ze zdjęciami sporo ważą.
   ══════════════════════════════════════════════════════════════════ */

import { onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { ligaOf, kartyLigiCol, ranking } from "/progress-app/baner.js";
import { grupaCol, wgLigi, czystyKonkurs, wynikiCol, wczytajZadania, rozdzielWyniki, uczestnicy, tablicaKonkursu, kolumnyTablicy } from "/liga/konkursy.js";
import { zTlami } from "/liga/tla.js";

/** id = runda łączona, moj = konkurs z tej strony; zmiana() woła się po każdej nowości z bazy, bezZdjec(karty) = to samo ukrywanie zdjęć co na stronie. */
export function otworzGrupe(id, moj, bezZdjec, zmiana){
  const G = { id, czesci: [], karty: new Map(), wyniki: new Map(), zadania: new Map() };      // karty: liga → [karta]; wyniki, zadania: id konkursu → …
  const inne = () => G.czesci.filter(k => k.id !== moj), sluchane = new Set();
  let chceKarty = false, chceWyniki = false, wersje = new Map();
  const blad = co => e => console.error("Runda łączona, " + co + ":", e);
  const raz = (klucz, f) => { if(!sluchane.has(klucz)){ sluchane.add(klucz); f(); } };
  function dociagnij(){
    for(const k of inne()){
      if(chceKarty) raz("karty " + k.liga, () => onSnapshot(kartyLigiCol(k.liga), s => { G.karty.set(k.liga, zTlami(bezZdjec(ranking(s.docs)), s.docs)); zmiana(); }, blad("karty")));
      if(!chceWyniki) continue;
      raz("wyniki " + k.id, () => onSnapshot(wynikiCol(k.id), s => { G.wyniki.set(k.id, rozdzielWyniki(s.docs)); zmiana(); }, blad("wyniki")));
      if(wersje.get(k.id) !== k.wersja){
        wersje.set(k.id, k.wersja);
        wczytajZadania(k.id).then(z => { G.zadania.set(k.id, z); zmiana(); }, e => { wersje.delete(k.id); blad("zadania")(e); setTimeout(dociagnij, 3000); });
      }
    }
  }
  onSnapshot(grupaCol(id), s => { G.czesci = wgLigi(s.docs.map(d => czystyKonkurs(d.id, d.data())).filter(Boolean)); dociagnij(); zmiana(); }, blad("ligi"));

  G.wczytajKarty = () => { if(!chceKarty){ chceKarty = true; dociagnij(); } };
  G.wczytajWyniki = () => { if(!chceWyniki){ chceWyniki = true; G.wczytajKarty(); dociagnij(); } };
  G.kartySa = () => G.czesci.length > 0 && inne().every(k => G.karty.has(k.liga));
  G.wynikiSa = () => G.kartySa() && inne().every(k => G.wyniki.has(k.id) && G.zadania.has(k.id));
  /** Karty pozostałych lig, jedna po drugiej: do zamrożenia składu. */
  G.inni = () => inne().flatMap(k => G.karty.get(k.liga) || []);
  /** Uczestnicy całej rundy: [{ k, liga, karty }] od ligi najłatwiejszej, bez pustych lig. moi = karty z mojej ligi, inniSklad = pozostali zamrożeni na starcie (null = na żywo). */
  G.ligi = (moi, inniSklad = null) => {
    const zywe = G.inni(), inni = inniSklad && inniSklad.length ? uczestnicy(inniSklad, zywe) : zywe;
    return G.czesci.map(k => ({ k, liga: ligaOf(k.liga), karty: k.id === moj ? moi : miejsca(inni.filter(x => x.liga === k.liga)) })).filter(l => l.karty.length);
  };
  /** Dane do wspólnego zakończenia: [{ k, zadania, ludzie, wyniki }]; ligi, których wyniki jeszcze się nie wczytały, są pominięte. */
  G.dane = moje => G.czesci.map(k => {
    if(k.id === moj) return moje;
    const w = G.wyniki.get(k.id), z = G.zadania.get(k.id), karty = G.karty.get(k.liga);
    if(!w || !z || !karty) return null;
    const kolumny = kolumnyTablicy(k, z, w.wyniki);
    return { k, zadania: kolumny, ludzie: tablicaKonkursu(k, kolumny, w.sklad, karty, w.wyniki), wyniki: w.wyniki };
  }).filter(Boolean);
  return G;
}
/* uczestnicy() liczy miejsca wśród wszystkich lig naraz, a liczą się osobno w każdej */
function miejsca(l){
  const w = [...l].sort((a, b) => b.rating - a.rating), remis = w.every(x => x.rating === w[0].rating);      // tak jak w ranking(): przy pełnym remisie miejsc nie ma
  return w.map(x => ({ ...x, miejsce: remis ? 0 : w.findIndex(y => y.rating === x.rating) + 1 }));
}
