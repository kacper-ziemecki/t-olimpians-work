/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — konto zawodnika: zakładanie, wejście haszem, zmiana ligi

   Są dwa rodzaje kont, oba loguje ten sam rodzaj hasza (progress-app/uczniowie.js):
     uczeń T-Olimpians   konto zakłada admin w panelu uczniów; ma też listę postępów
     konto otwarte       zakłada je sobie każdy na /liga/ albo na stronie Materiały, tam jeszcze bez ligi (zalozKonto). Też ma listę
                         postępów (progress-app). W profilu ma zrodlo: "liga". Nie zna go panel uczniów,
                         więc admin nie widzi jego hasza. Wszystko, co admin musi zapisać, leży pod ID karty:

     training_items_konta_ligi/<id karty>   { nick, nickMaly, liga, t, historia: [wpis ratingu], blokada }
        historia = jak w dokumencie „liga” ucznia (opis w rating.js); dopisuje ją admin, gdy nalicza rating
        blokada  = true, gdy admin zablokował konto

   Konta otwarte nie wgrywają zdjęć ani filmików i nie widzą zdjęć uczniów (strona.js): zakłada je każdy, bez sprawdzania.
   ══════════════════════════════════════════════════════════════════ */

import { collection, doc, getDoc, getDocs, limit, onSnapshot, query, where, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db, PREFIX, newHash, profileRef, fetchProfile, ligaCollection } from "/progress-app/uczniowie.js";
import { MAX, ligaOf, idKarty, karta, czystyProfil, faktyZ, kartaLigiRef, skasujKarty, dopiszKarte } from "/progress-app/baner.js";
import { teraz } from "/liga/konkursy.js";

export const kontaCol = () => collection(db, PREFIX + "konta_ligi");
export const kontoRef = idK => doc(db, PREFIX + "konta_ligi", idK);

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

/* Imię i nazwisko do wyników OI i OIJ (olimpiady/olimp.js). Gdy baza wyników się nie wczyta albo jest w niej kilka takich osób,
   zapisujemy samo nazwisko: wyniki dojdą przy otwarciu edytora banera, a imiennik wybierze się tam sam. */
async function wynikiDla(imie){
  if(!czysty(imie)) return null;
  const o = await import("/olimpiady/olimp.js"), l = await o.znajdz(imie).catch(e => { console.error("Wyniki olimpiad:", e); });
  if(l === null) throw doOsoby("Wpisz i imię, i nazwisko albo zostaw to pole puste.");
  return { ...o.dokument(imie, l && l.length === 1 ? l[0] : null), ...(l ? {} : { wersja: "" }), ...(l && l.length > 1 ? { kilka: true } : {}) };
}

/** Zakłada konto otwarte i od razu dopisuje je do ligi. szkopul = dokument z zadaniami (szkopul-konto.js); na stronie ligi jest wymagany. Bez ligi ("") nikt go jeszcze nie widzi; ligę wybiera się potem na /liga/. imie = imię i nazwisko, nieobowiązkowe. Zwraca hasz. */
export async function zalozKonto(nick, liga = "", imie = "", szkopul = null){
  if(liga && !ligaOf(liga)) throw doOsoby("Wybierz ligę.");
  const n = await sprawdzNick(nick), olimp = await wynikiDla(imie), hash = newHash(), idK = await idKarty(hash), t = teraz(), p = czystyProfil({ nick: n }, n), b = writeBatch(db);
  b.set(profileRef(hash), { name: n, createdAt: t, itemsCollection: null, zrodlo: "liga" });
  if(liga) b.set(doc(db, ligaCollection(hash), "liga"), { liga, wybrano: t });
  b.set(doc(db, ligaCollection(hash), "profil"), { ...p, t });
  if(olimp) b.set(doc(db, ligaCollection(hash), "olimp"), olimp);
  if(szkopul) b.set(doc(db, ligaCollection(hash), "szkopul"), szkopul);
  b.set(kontoRef(idK), { nick: n, nickMaly: maly(n), liga, t, historia: [] });
  if(liga) b.set(kartaLigiRef(liga, idK), { ...karta(p, faktyZ({ liga: { liga }, szkopul }, null)), t });
  await b.commit();
  return hash;
}

/** Wejście haszem: { hash, idK, imie, otwarte, blokada, liga, cf, dokumenty } na żywo albo null, gdy nie ma takiego konta.
    dokumenty = { szkopul, liga, profil, cf, cc } ucznia; w koncie otwartym historia ratingu jest już dołączona do „liga”.
    zmiana(u, poprzednia liga) woła się po każdej późniejszej zmianie w bazie. */
export async function wejdz(hash, zmiana = () => {}){
  const p = await fetchProfile(hash);
  if(!p) return null;
  const u = { hash, idK: await idKarty(hash), imie: typeof p.name === "string" && p.name.trim() || "Uczeń", otwarte: p.zrodlo === "liga", blokada: false, liga: "", cf: "", dokumenty: {} };
  let d = null, konto = u.otwarte ? undefined : null, gotowe = false;      // undefined = jeszcze się wczytuje
  await new Promise((ok, zle) => {
    const przelicz = () => {
      if(!d || konto === undefined) return;
      const przed = u.liga;
      u.dokumenty = konto && d.liga ? { ...d, liga: { ...d.liga, historia: Array.isArray(konto.historia) ? konto.historia : [] } } : d;
      u.liga = d.liga && ligaOf(d.liga.liga) ? d.liga.liga : "";
      u.cf = d.cf && typeof d.cf.login === "string" ? d.cf.login : "";
      u.blokada = !!(konto && konto.blokada);
      if(konto && konto.nick) u.imie = konto.nick;
      if(gotowe) return zmiana(u, przed);
      gotowe = true;
      if(!u.blokada) dopiszKarte(hash, u.imie, u.dokumenty).catch(e => console.error("Karta:", e));
      ok();
    };
    onSnapshot(collection(db, ligaCollection(hash)), s => {
      if(d && s.docChanges().every(z => z.doc.id === "strona")) return;      // zrobione zadanie, nic z ligi (konto/konto.js)
      d = Object.fromEntries(s.docs.map(x => [x.id, x.data()])); przelicz();
    }, zle);
    if(u.otwarte) onSnapshot(kontoRef(u.idK), s => { konto = s.data() || {}; przelicz(); }, zle);
  });
  return u;
}

/** Przenosi zawodnika do innej ligi razem z kartą. Rating i historia zostają. */
export async function zmienLige(u, liga){
  const stara = u.liga ? (await getDoc(kartaLigiRef(u.liga, u.idK))).data() : null, b = writeBatch(db);
  const k = stara || karta(czystyProfil(u.dokumenty.profil, u.imie), { ...faktyZ(u.dokumenty, null), liga });      // stara karta ucznia ma więcej statystyk
  b.set(doc(db, ligaCollection(u.hash), "liga"), { liga, wybrano: teraz() }, { merge: true });
  skasujKarty(b, u.idK, liga);
  b.set(kartaLigiRef(liga, u.idK), { ...k, liga, rating: faktyZ(u.dokumenty, null).rating, t: teraz() });
  if(u.otwarte) b.set(kontoRef(u.idK), { liga }, { merge: true });
  await b.commit();
}

/** Zapisuje zadania ze Szkopuła. Kartę konta otwartego odświeża od razu, a ucznia robi to lista postępów, bo zna więcej statystyk. */
export async function zapiszSzkopul(u, zadania){
  const b = writeBatch(db), d = { ...u.dokumenty, szkopul: zadania };
  b.set(doc(db, ligaCollection(u.hash), "szkopul"), zadania);
  if(u.otwarte && u.liga) b.set(kartaLigiRef(u.liga, u.idK), karta(czystyProfil(d.profil, u.imie), faktyZ(d, null)), { merge: true });
  await b.commit();
  u.dokumenty = { ...u.dokumenty, szkopul: zadania };
}

/** Zapisuje baner konta otwartego (okno z profil.js). */
export async function zapiszBaner(u, p){
  const bez = { ...p, avatar: "", baner: "", film: "" }, b = writeBatch(db);
  bez.nick = await sprawdzNick(p.nick, u.idK);
  b.set(doc(db, ligaCollection(u.hash), "profil"), { ...bez, t: teraz() });
  b.set(kontoRef(u.idK), { nick: bez.nick, nickMaly: maly(bez.nick) }, { merge: true });
  b.set(profileRef(u.hash), { name: bez.nick }, { merge: true });      // imię na liście postępów
  if(u.liga) b.set(kartaLigiRef(u.liga, u.idK), karta(bez, faktyZ(u.dokumenty, null)), { merge: true });
  await b.commit();
}
