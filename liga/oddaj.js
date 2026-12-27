/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — zgłoszenia ze wspólnego konta na Szkopule i oddanie ich uczestnikowi po rundzie

   W trakcie rundy zadania ze Szkopuła wysyła konto T-Olimpians, więc konto uczestnika nic o nich nie wie. Sekundę po rundzie
   jego przeglądarka wysyła z jego konta najlepsze rozwiązanie każdego zadania. Musi to zrobić ona, bo tylko w niej jest sesja jego Szkopuła.
   Kto zamknął stronę wcześniej albo nie jest zalogowany do Szkopuła, odda je przy następnym wejściu na rundę, na /liga/ albo do Profilu Olimpijczyka.

   Pamięć przeglądarki, tol_wsp_<id konkursu>_<id karty>:
     s<nr zgłoszenia>   { k: klucz zadania, t: kiedy wysłane, kod }   kod znika, gdy zadanie jest załatwione
     szkopul:<id>       { stan, proby, potem }   stan = "oddane", "pusto" (0 pkt, nie ma czego oddawać), "inne" (najlepszy kod jest na innym urządzeniu)
                        albo "blad"; bez stanu = próbujemy dalej, nie wcześniej niż potem
   Te same numery, bez kodu, są w bazie w polu „czeka” dokumentu z wynikami, więc wynik dopisze się też z innego urządzenia.
   ══════════════════════════════════════════════════════════════════ */

import { getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { szkopul, sesjaSzkopul, zapomnijSzkopul } from "/progress-app/szkopul.js";
import { teraz, ustawZegar, konkursRef, wynikRef, czystyKonkurs, faza, poczatek, koniec, zgloszenia, lepszyWynik } from "/liga/konkursy.js";
import { zeWspolnego } from "/liga/wyniki-zewnetrzne.js";

const NR = /^s\d+$/, MAX_PROB = 5, ODSTEP_MS = 60000;
const CZEKAJ_MS = 30 * 60000;          // tyle po rundzie czekamy na ocenę ostatnich zgłoszeń, potem bierzemy najlepsze z ocenionych
const klucz = (id, idK) => `tol_wsp_${id}_${idK}`;
const czytaj = n => { try{ const o = JSON.parse(localStorage.getItem(n)); return o && typeof o === "object" ? o : {}; }catch(e){ return {}; } };
const zapisz = (n, v) => { try{ localStorage.setItem(n, JSON.stringify(v)); }catch(e){ console.warn(e); } };

/** Moje zgłoszenia wysłane stąd ze wspólnego konta: { nr: { k, t } }. */
export const wyslaneWspolnie = (id, idK) => Object.fromEntries(Object.entries(czytaj(klucz(id, idK))).filter(([nr]) => NR.test(nr)).map(([nr, x]) => [nr, { k: x.k, t: x.t }]));
/** Kod zgłoszenia nr albo "", gdy nie ma go w tej przeglądarce (wysłane z innego urządzenia albo już oddane na konto uczestnika). */
export const kodZgloszenia = (id, idK, nr) => (czytaj(klucz(id, idK))[nr] || {}).kod || "";
export function zapamietaj(id, idK, nr, x){ const n = klucz(id, idK); zapisz(n, { ...czytaj(n), [nr]: x }); }

/** Zgłoszenia bez wyniku: [{ nr, k, t }]. dok = mój dokument z wynikami, zgl = to, co już ocenione. */
export function czekajace(k, idK, dok, zgl){
  const jest = new Set(zgl.map(s => s.nr));
  return Object.entries({ ...(dok && dok.czeka), ...wyslaneWspolnie(k.id, idK) })
    .filter(([nr, x]) => NR.test(nr) && !jest.has(nr) && x && typeof x.k === "string" && x.t >= poczatek(k) && x.t < koniec(k)).map(([nr, x]) => ({ nr, k: x.k, t: x.t }));
}
/** Co z oddaniem zadania o kluczu z: "czeka" (jest co wysłać), stan z opisu na górze albo "". */
export function stanOddania(id, idK, z){
  const m = czytaj(klucz(id, idK));
  return Object.entries(m).some(([nr, x]) => NR.test(nr) && x.k === z && x.kod) ? "czeka" : (m[z] && m[z].stan) || "";
}

/* dwie otwarte karty nie mogą wysłać tego samego dwa razy */
const zamek = (n, f) => navigator.locks ? navigator.locks.request(n, { ifAvailable: true }, z => z ? f() : false) : f();
/** Wysyła na konto uczestnika najlepsze rozwiązania z zakończonego konkursu. u = { hash, idK }, zgl = jego ocenione zgłoszenia, czeka = te bez wyniku.
    Zwraca true, gdy coś się zmieniło. Bez sesji Szkopuła nic nie robi, rozwiązania poczekają. */
export const oddaj = (k, u, zgl, czeka) => zamek("tol_oddaj_" + k.id + u.idK, async () => {
  const n = klucz(k.id, u.idK), zadania = new Set(Object.entries(czytaj(n)).filter(([nr, x]) => NR.test(nr) && x.kod).map(([, x]) => x.k));
  let zmiana = false;
  for(const z of zadania){
    const m = czytaj(n), bylo = m[z] || {}, l = zgl.filter(s => s.k === z);
    if(teraz() < koniec(k) + CZEKAJ_MS && czeka.some(x => x.k === z) || bylo.potem > Date.now()) continue;
    const zalatwione = stan => {
      const x = czytaj(n);
      for(const nr in x) if(NR.test(nr) && x[nr].k === z) delete x[nr].kod;
      zapisz(n, { ...x, [z]: { stan } });
      zmiana = true;
    };
    const p = Math.max(0, ...l.map(s => s.p)), naj = l.find(s => s.p === p && m[s.nr] && m[s.nr].kod);
    if(!p || !naj){ zalatwione(p ? "inne" : "pusto"); continue; }
    const s = sesjaSzkopul(u.hash);
    if(!s) break;
    try{
      const f = new FormData();
      f.append("file", new Blob([m[naj.nr].kod], { type: "text/x-c++src" }), "rozwiazanie.cpp");
      await szkopul(s, "/submit/" + encodeURIComponent(z.slice(8)), { method: "POST", body: f });
      zalatwione("oddane");
    }catch(e){
      console.error("Oddanie na konto uczestnika:", e);
      if(e.expired){ zapomnijSzkopul(); return true; }
      const proby = (bylo.proby || 0) + 1;
      if(proby >= MAX_PROB) zalatwione("blad");
      else zapisz(n, { ...czytaj(n), [z]: { proby, potem: Date.now() + ODSTEP_MS } });
    }
  }
  return zmiana;
});

/** Poza stroną rundy: oddaje rozwiązania z rund, które skończyły się bez tej przeglądarki. */
export async function oddajZalegle(hash, idK){
  const rundy = Object.keys(localStorage).map(n => /^tol_wsp_([a-z0-9-]+)_([0-9a-f]{24})$/.exec(n)).filter(m => m && m[2] === idK && Object.values(czytaj(m[0])).some(x => x.kod));
  if(!rundy.length || !sesjaSzkopul(hash)) return;
  await ustawZegar();                    // komputer z zegarem do przodu nie może oddać rozwiązań przed końcem rundy
  for(const [n, id] of rundy){
    const d = await getDoc(konkursRef(id)), k = czystyKonkurs(id, d.data(), true);
    if(!k){ if(!d.exists()) localStorage.removeItem(n); continue; }
    if(faza(k) !== "koniec") continue;
    const r = wynikRef(id, idK), dok = (await getDoc(r)).data(), zgl = { ...(dok && dok.zgl) }, nowe = {};
    for(const [nr, s] of Object.entries(czytaj("tol_zgl_" + id + "_" + idK))) if(lepszyWynik(zgl[nr], s)) zgl[nr] = s;
    const czeka = czekajace(k, idK, dok, zgloszenia(k, { zgl }));
    for(const z of new Set(czeka.map(x => x.k)))
      for(const s of await zeWspolnego(id, hash, z.slice(8), czeka.filter(x => x.k === z))) zgl[s.nr] = nowe[s.nr] = { k: z, t: s.t, w: s.w, p: s.p };
    if(dok && Object.keys(nowe).length) await setDoc(r, { zgl: nowe }, { merge: true });
    await oddaj(k, { hash, idK }, zgloszenia(k, { zgl }), czeka.filter(x => !nowe[x.nr]));
  }
}
