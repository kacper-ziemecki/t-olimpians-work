/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — konto zawodnika: zakładanie, wejście haszem, zmiana ligi

   Są dwa rodzaje kont, oba loguje ten sam rodzaj hasza (progress-app/uczniowie.js):
     uczeń T-Olimpians   konto zakłada admin w panelu uczniów; ma też listę postępów
     konto otwarte       zakłada je sobie każdy na /liga/ albo na stronie Materiały, tam jeszcze bez ligi (zalozKonto). Też ma listę
                         postępów (progress-app). W profilu ma zrodlo: "liga". W panelu uczniów jest w osobnej sekcji „Konta z ligi”.
                         Hasz podaje panelowi jego przeglądarka (podajHasz w uczniowie.js), więc admin zna go dopiero po wejściu
                         na stronę; gdy ktoś go zgubi wcześniej, admin nadaje nowy (nadajHasz).
                         Wszystko, co admin musi zapisać, leży pod ID karty:

     training_items_konta_ligi/<id karty>   { nick, nickMaly, liga, t, historia: [wpis ratingu], blokada, zadania: { zrobione, proby }, tol }
                                            albo samo { usuniete: czas }, gdy admin usunął konto (usunKonto)
        liga     = to ona się liczy, a nie dokument „liga” pod haszem: admin może nie znać hasza, więc przenosi konto do innej ligi tylko tutaj
        historia = jak w dokumencie „liga” ucznia (opis w rating.js); dopisuje ją admin, gdy nalicza rating
        blokada  = true, gdy admin zablokował konto
        zadania  = klucze zadań ze Szkopuła, żeby panel konkursów pokazywał, kto co już robił (zrobione.js).
        tol      = id zadań T-Olimpians zaliczonych na stronie (z dokumentu „strona”, konto/konto.js), do tego samego.
                   Tę kolekcję może przeczytać każdy, więc nie trafia tu ani login do Szkopuła, ani hasz.
                   Pola nie ma, dopóki konto nie połączy Szkopuła i nie wejdzie na /liga/.
        usuniete = ślad po usuniętym koncie. Hasza często nie znamy, więc jego profil może zostać w bazie. Dzięki śladowi fetchProfile
                   (uczniowie.js) nikogo nim nie wpuści, a wejście na stronę nie odtworzy karty.

   ID karty to skrót hasza (idKarty). Konto z nowym haszem zachowuje stare ID: ma je w profilu, w polu idK. Dzięki temu zostają mu
   rating, karta i wyniki rund. Stary hasz dalej prowadzi do tego samego konta.

   Oba rodzaje kont mogą założyć animowane tło banera (tla.js):

     training_items_<hasz>_liga/tlo           { id, t }  id z listy TLA, "" = bez animacji
     training_items_liga_<liga>/<id karty>    tlo = to samo id. Zapisy karty z merge go nie ruszają, ale progress-app przy zmianie ligi
                                              tworzy kartę od nowa, więc pole wraca przy najbliższym wejściu haszem (dopiszTlo)

   Konta otwarte nie wgrywają zdjęć ani filmików i nie widzą zdjęć uczniów (strona.js): zakłada je każdy, bez sprawdzania.
   ══════════════════════════════════════════════════════════════════ */

import { collection, doc, getDoc, getDocs, limit, onSnapshot, query, setDoc, updateDoc, where, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, PREFIX, PROFILE_ID, newHash, parseHash, profileRef, fetchProfile, studentCollection, ligaCollection, haszeLigi, podajHasz, idKarty, idKonta, kontoRef } from "/progress-app/uczniowie.js";
import { MAX, ligaOf, karta, czystyProfil, faktyZ, kartaLigiRef, skasujKarty, dopiszKarte } from "/progress-app/baner.js";
import { teraz } from "/liga/konkursy.js";
import { idTla } from "/liga/tla.js";

export const kontaCol = () => collection(db, PREFIX + "konta_ligi");
export { kontoRef };

/** Część dokumentu „szkopul”, którą wolno pokazać publicznie. */
const publiczne = s => ({ zrobione: s.zrobione || [], proby: s.proby || [] });

/** Błąd, którego treść pokazujemy wprost na stronie. */
export const doOsoby = t => Object.assign(new Error(t), { doOsoby: true });
const czysty = n => String(n || "").replace(/\s+/g, " ").trim();
const maly = n => n.toLowerCase();

/** Zwraca gotowy nick albo rzuca błąd ze zdaniem dla zakładającego. idK = moje konto (przy zmianie nicku). */
export async function sprawdzNick(nick, idK = ""){
  const n = czysty(nick);
  if(n.length < 3 || n.length > MAX.nick) throw doOsoby(`Nick musi mieć od 3 do ${MAX.nick} znaków.`);
  if(!/^[\p{L}\p{N} _.-]+$/u.test(n)) throw doOsoby("W nicku mogą być litery, cyfry, spacje oraz znaki _ . -");
  if(/olimpians|admin/i.test(n.replace(/[^\p{L}]/gu, ""))) throw doOsoby("Ten nick jest zarezerwowany. Wybierz inny.");
  const zajety = (await getDocs(query(kontaCol(), where("nickMaly", "==", maly(n)), limit(2)))).docs.some(d => d.id !== idK);
  if(zajety) throw doOsoby("Ten nick jest już zajęty. Wybierz inny.");
  return n;
}

/* Imię i nazwisko do wyników z olimpiad (olimpiady/olimp.js). Gdy baza wyników się nie wczyta albo jest w niej kilka takich osób,
   zapisujemy samo nazwisko: wyniki dojdą przy otwarciu edytora banera, a imiennik wybierze się tam sam. */
async function wynikiDla(imie){
  if(!czysty(imie)) return null;
  const o = await import("/olimpiady/olimp.js"), l = await o.znajdz(imie).catch(e => { console.error("Wyniki olimpiad:", e); });
  if(l === null) throw doOsoby("Wpisz i imię, i nazwisko albo zostaw to pole puste.");
  return { ...o.dokument(imie, l && l.length === 1 ? l[0] : null), ...(l ? {} : { wersja: "" }), ...(l && l.length > 1 ? { kilka: true } : {}) };
}

/** Nick oraz imię i nazwisko z pierwszego kroku zakładania konta; rzuca błąd ze zdaniem dla zakładającego. */
export async function sprawdzDane(nick, imie){ await sprawdzNick(nick); await wynikiDla(imie); }

/** Zakłada konto otwarte i od razu dopisuje je do ligi. szkopul = dokument z zadaniami (szkopul-konto.js); na stronie ligi jest wymagany. Bez ligi ("") nikt go jeszcze nie widzi; ligę wybiera się potem na /liga/. imie = imię i nazwisko, nieobowiązkowe. serwisy = { cf, cc, ac, lc }: dokumenty kont z progress-app/konta.js, też nieobowiązkowe. Zwraca hasz. */
export async function zalozKonto(nick, liga = "", imie = "", szkopul = null, serwisy = {}){
  if(liga && !ligaOf(liga)) throw doOsoby("Wybierz ligę.");
  const n = await sprawdzNick(nick), olimp = await wynikiDla(imie), hash = newHash(), idK = await idKarty(hash), t = teraz(), p = czystyProfil({ nick: n }, n), b = writeBatch(db);
  b.set(profileRef(hash), { name: n, createdAt: t, itemsCollection: null, zrodlo: "liga" });
  if(liga) b.set(doc(db, ligaCollection(hash), "liga"), { liga, wybrano: t });
  b.set(doc(db, ligaCollection(hash), "profil"), { ...p, t });
  if(olimp) b.set(doc(db, ligaCollection(hash), "olimp"), olimp);
  if(szkopul) b.set(doc(db, ligaCollection(hash), "szkopul"), szkopul);
  for(const [id, d] of Object.entries(serwisy)) b.set(doc(db, ligaCollection(hash), id), d);
  b.set(kontoRef(idK), { nick: n, nickMaly: maly(n), liga, t, historia: [], ...(szkopul ? { zadania: publiczne(szkopul) } : {}) });
  if(liga) b.set(kartaLigiRef(liga, idK), { ...karta(p, faktyZ({ liga: { liga }, szkopul }, null)), t });
  await b.commit();
  podajHasz(hash);
  return hash;
}

/** Nadaje kontu otwartemu nowy hasz: robi to panel admina o ID panel, gdy ktoś zgubił stary, a panel go nie zna. Nick, liga, rating, karta
    i wyniki rund zostają. Lista postępów, połączenie ze Szkopułem i nazwisko leżą pod starym haszem, więc zaczynają się od nowa. Zwraca hasz. */
export async function nadajHasz(idK, panel){
  const konto = (await getDoc(kontoRef(idK))).data();
  if(!konto || konto.usuniete) throw doOsoby("Tego konta już nie ma. Odśwież stronę.");
  const liga = ligaOf(konto.liga) ? konto.liga : "", k = liga && (await getDoc(kartaLigiRef(liga, idK))).data() || {}, hash = newHash(), t = teraz(), b = writeBatch(db);
  const dok = id => doc(db, ligaCollection(hash), id);
  b.set(profileRef(hash), { name: konto.nick, createdAt: konto.t || t, itemsCollection: null, zrodlo: "liga", idK });
  if(liga) b.set(dok("liga"), { liga, wybrano: t });
  b.set(dok("profil"), { ...czystyProfil(k, konto.nick), t });
  if(k.tlo) b.set(dok("tlo"), { id: k.tlo, t });
  b.set(doc(db, haszeLigi(panel), idK), { hasz: hash, t, nowy: true });
  await b.commit();
  return hash;
}

/** Usuwa konto otwarte na zawsze (panel admina o ID panel): nick, ligę, rating, kartę i hasz. Gdy panel zna hasz, także wszystko, co pod nim leży:
    listę postępów, zadania ze Szkopuła, baner i nazwisko. Wyniki rund zostają, bo od nich zależą miejsca i rating innych. */
export async function usunKonto(idK, panel){
  const wpis = doc(db, haszeLigi(panel), idK), hash = parseHash(((await getDoc(wpis)).data() || {}).hasz), profil = hash && (await getDoc(profileRef(hash))).data();
  const b = writeBatch(db);
  if(profil && profil.zrodlo === "liga"){
    const [lista, reszta] = await Promise.all([studentCollection(hash), ligaCollection(hash)].map(async k => (await getDocs(collection(db, k))).docs));
    const elementy = lista.filter(d => d.id !== PROFILE_ID);      // profil na końcu: gdy coś się urwie, konto zostaje w panelu i można spróbować jeszcze raz
    for(let i = 0; i < elementy.length; i += 400){
      const c = writeBatch(db);
      elementy.slice(i, i + 400).forEach(d => c.delete(d.ref));
      await c.commit();
    }
    reszta.forEach(d => b.delete(d.ref));
    b.delete(profileRef(hash));
  }
  b.delete(wpis);
  skasujKarty(b, idK);
  b.set(kontoRef(idK), { usuniete: teraz() });
  await b.commit();
}

/** Wejście haszem: { hash, idK, imie, otwarte, blokada, usuniete, liga, cf, dokumenty, zadania } na żywo albo null, gdy nie ma takiego konta.
    dokumenty = { szkopul, liga, profil, cf, cc } ucznia; w koncie otwartym historia ratingu jest już dołączona do „liga”.
    usuniete = admin usunął konto, gdy było otwarte na stronie (wtedy blokada też jest true, więc nic się już nie zapisze).
    zadania = to, co o zadaniach konta otwartego wie już panel konkursów (konta_ligi).
    zmiana(u, poprzednia liga) woła się po każdej późniejszej zmianie w bazie. */
export async function wejdz(hash, zmiana = () => {}){
  const p = await fetchProfile(hash);
  if(!p) return null;
  const u = { hash, idK: await idKonta(hash, p), imie: typeof p.name === "string" && p.name.trim() || "Uczeń", otwarte: p.zrodlo === "liga", blokada: false, usuniete: false, liga: "", cf: "", dokumenty: {} };
  let d = null, konto = u.otwarte ? undefined : null, gotowe = false;      // undefined = jeszcze się wczytuje
  await new Promise((ok, zle) => {
    const przelicz = () => {
      if(!d || konto === undefined) return;
      const przed = u.liga;
      const zKonta = konto && ligaOf(konto.liga) ? { liga: konto.liga } : {};
      u.dokumenty = konto && (d.liga || zKonta.liga) ? { ...d, liga: { ...d.liga, ...zKonta, historia: Array.isArray(konto.historia) ? konto.historia : [] } } : d;
      u.liga = u.dokumenty.liga && ligaOf(u.dokumenty.liga.liga) ? u.dokumenty.liga.liga : "";
      u.cf = d.cf && typeof d.cf.login === "string" ? d.cf.login : "";
      u.usuniete = !!(konto && konto.usuniete);
      u.blokada = u.usuniete || !!(konto && konto.blokada);
      u.zadania = konto && konto.zadania || null;
      u.tol = konto && konto.tol || null;
      if(konto && konto.nick) u.imie = konto.nick;
      if(gotowe) return zmiana(u, przed);
      gotowe = true;
      if(!u.blokada) dopiszKarte(hash, u.imie, u.dokumenty, u.idK).then(() => dopiszTlo(u)).catch(e => console.error("Karta:", e));
      if(u.otwarte && !u.blokada) podajHasz(hash);
      ok();
    };
    // Pierwsza odpowiedź bywa z pamięci podręcznej i ma tylko to, co strona już czytała (np. dokument „strona” z konto/konto.js), bez ligi.
    // Wtedy po chwili liga „zmieniała się” z pustej na prawdziwą i strona konkursu przeładowywała się w kółko, więc czekamy na serwer.
    const zSerwera = s => gotowe || !s.metadata || !s.metadata.fromCache;
    onSnapshot(collection(db, ligaCollection(hash)), s => {
      if(!zSerwera(s)) return;
      if(d && s.docChanges().every(z => z.doc.id === "strona")){             // zrobione zadanie, nic z ligi (konto/konto.js)
        const x = s.docs.find(z => z.id === "strona");
        d.strona = x && x.data(); u.dokumenty = { ...u.dokumenty, strona: d.strona };
        return;
      }
      const samSzkopul = d && s.docChanges().every(z => ["strona", "szkopul"].includes(z.doc.id));
      d = Object.fromEntries(s.docs.map(x => [x.id, x.data()]));
      if(samSzkopul && gotowe){ u.dokumenty = { ...u.dokumenty, szkopul: d.szkopul }; return; }      // synchronizacja zadań: strona nie musi się przerysować
      przelicz();
    }, zle);
    if(u.otwarte) onSnapshot(kontoRef(u.idK), s => {
      if(!zSerwera(s)) return;
      const nowe = s.data() || {}, bez = k => JSON.stringify({ ...k, zadania: undefined, tol: undefined }), tylkoZadania = gotowe && bez(nowe) === bez(konto);
      konto = nowe;
      if(tylkoZadania){ u.zadania = konto.zadania || null; u.tol = konto.tol || null; } else przelicz();
    }, zle);
  });
  return u;
}

/** Zapisuje animowane tło banera; id z listy TLA albo "" = bez animacji. */
export async function zapiszTlo(u, id){
  if(u.blokada) throw doOsoby("To konto jest zablokowane.");      // blokada przy otwartym oknie: zapis przywróciłby skasowaną kartę
  if(u.liga) await dopiszKarte(u.hash, u.imie, u.dokumenty, u.idK);      // bez karty samo pole zrobiłoby z niej pustą, bez nicku i ligi
  const b = writeBatch(db);
  b.set(doc(db, ligaCollection(u.hash), "tlo"), { id, t: teraz() });
  if(u.liga) b.set(kartaLigiRef(u.liga, u.idK), { tlo: id }, { merge: true });
  await b.commit();
}
/** Przywraca pole tlo na karcie, gdy nie zgadza się z wyborem zawodnika. */
async function dopiszTlo(u){
  if(!u.liga || !u.dokumenty.tlo) return;
  const ref = kartaLigiRef(u.liga, u.idK), k = (await getDoc(ref)).data(), id = idTla(u.dokumenty);
  if(k && (k.tlo || "") !== id) await updateDoc(ref, { tlo: id });
}

/** Przenosi zawodnika do innej ligi razem z kartą i animowanym tłem. Rating i historia zostają. */
export async function zmienLige(u, liga){
  const stara = u.liga ? (await getDoc(kartaLigiRef(u.liga, u.idK))).data() : null, b = writeBatch(db);
  const k = { tlo: idTla(u.dokumenty), ...(stara || karta(czystyProfil(u.dokumenty.profil, u.imie), { ...faktyZ(u.dokumenty, null), liga })) };      // stara karta ucznia ma więcej statystyk
  if(u.hash) b.set(doc(db, ligaCollection(u.hash), "liga"), { liga, wybrano: teraz() }, { merge: true });
  skasujKarty(b, u.idK, liga);
  // bez hasza (panel admina) nie znamy banera konta otwartego, więc brakującą kartę dopisze dopiero jego wejście na /liga/
  if(stara || u.hash) b.set(kartaLigiRef(liga, u.idK), { ...k, liga, rating: faktyZ(u.dokumenty, null).rating, t: teraz() });
  if(u.otwarte) b.set(kontoRef(u.idK), { liga }, { merge: true });
  await b.commit();
}
/** To samo z panelu admina. Uczeń: { hash, idK, imie, dokumenty }, konto otwarte: { idK, imie } (hasza nie znamy).
    Obecną ligę czytamy na świeżo, bo zawodnik mógł ją przed chwilą zmienić sam. */
export async function przeniesDoLigi({ hash = "", idK, imie, dokumenty = {} }, liga){
  const d = (await getDoc(hash ? doc(db, ligaCollection(hash), "liga") : kontoRef(idK))).data();
  if(!hash && (!d || d.usuniete)) throw doOsoby("Tego konta już nie ma. Odśwież stronę.");
  await zmienLige({ hash, idK, imie, otwarte: !hash, liga: d && ligaOf(d.liga) ? d.liga : "", dokumenty: { ...dokumenty, liga: d } }, liga);
}

/** Zapisuje zadania ze Szkopuła, przy koncie otwartym także dla panelu konkursów. Kartę konta otwartego odświeża od razu, a ucznia robi to lista postępów, bo zna więcej statystyk. */
export async function zapiszSzkopul(u, zadania){
  const b = writeBatch(db), d = { ...u.dokumenty, szkopul: zadania };
  b.set(doc(db, ligaCollection(u.hash), "szkopul"), zadania);
  if(u.otwarte) b.set(kontoRef(u.idK), { zadania: publiczne(zadania) }, { merge: true });
  if(u.otwarte && u.liga) b.set(kartaLigiRef(u.liga, u.idK), karta(czystyProfil(d.profil, u.imie), faktyZ(d, null)), { merge: true });
  await b.commit();
  u.dokumenty = { ...u.dokumenty, szkopul: zadania };
}
/** Dopisuje zadania dla panelu konkursów, gdy ich tam nie ma albo są stare: konto połączyło Szkopuł, zanim je zapisywaliśmy, albo na liście postępów.
    Tak samo zadania T-Olimpians zaliczone na stronie. Pusta lista też się zapisuje, bo wtedy wiadomo, że konto niczego jeszcze nie zrobiło. */
export async function dopiszZadania(u){
  if(!u.otwarte) return;
  const s = u.dokumenty.szkopul, nowe = {};
  const tol = Object.entries((u.dokumenty.strona || {}).zad || {}).filter(([, t]) => t).map(([id]) => id).sort();
  if(!Array.isArray(u.tol) || u.tol.join() !== tol.join()) nowe.tol = tol;
  if(s && s.login && (!u.zadania || JSON.stringify(publiczne(u.zadania)) !== JSON.stringify(publiczne(s)))) nowe.zadania = publiczne(s);
  if(Object.keys(nowe).length) await setDoc(kontoRef(u.idK), nowe, { merge: true });
  await odswiezKarte(u);
}
/* Zadanie zaliczone na stronie mogło odblokować odznakę albo zmienić statystykę: poprawia je na karcie, którą widzą inni. */
async function odswiezKarte(u){
  const k = karta(czystyProfil(u.dokumenty.profil, u.imie), faktyZ(u.dokumenty, null)), co = x => JSON.stringify([x.odznaki, x.staty]);
  if(!u.liga || u.naKarcie === co(k)) return;      // woła się przy każdym powrocie do karty przeglądarki, a czytać bazę trzeba raz
  const ref = kartaLigiRef(u.liga, u.idK), jest = (await getDoc(ref)).data();
  if(jest && co(jest) !== co(k)) await updateDoc(ref, { odznaki: k.odznaki, staty: k.staty });
  u.naKarcie = co(k);
}

/** Zapisuje baner konta otwartego (okno z profil.js). */
export async function zapiszBaner(u, p){
  if(u.blokada) throw doOsoby("To konto jest zablokowane.");
  const bez = { ...p, avatar: "", baner: "", film: "" }, b = writeBatch(db);
  bez.nick = await sprawdzNick(p.nick, u.idK);
  b.set(doc(db, ligaCollection(u.hash), "profil"), { ...bez, t: teraz() });
  b.set(kontoRef(u.idK), { nick: bez.nick, nickMaly: maly(bez.nick) }, { merge: true });
  b.set(profileRef(u.hash), { name: bez.nick }, { merge: true });      // imię na liście postępów
  if(u.liga) b.set(kartaLigiRef(u.liga, u.idK), karta(bez, faktyZ(u.dokumenty, null)), { merge: true });
  await b.commit();
}
