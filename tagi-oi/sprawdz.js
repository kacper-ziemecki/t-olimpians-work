/* Sprawdza tagi-oi/tagi.json (dane strony tagi-oi.html):
   - lista "kompendium" w pliku zgadza się z network-data.json,
   - każdy tag szczegółowy zadania (pole "szczegoly") jest opisany w "slownik" (temat-rodzic + opis), a każdy wpis słownika jest użyty,
   - "tagi" zadania = tematy-rodzice jego tagów szczegółowych, które są w kompendium; "brak" = tematy-rodzice spoza kompendium,
   - nic z listy "brak" nie jest już tematem kompendium (wtedy przenieś go do "tagi").
       node tagi-oi/sprawdz.js
   Po dodaniu tematu do kompendium: dopisz jego nazwę do listy "kompendium" (w swojej kategorii) i przenieś ją z "brak" do "tagi"
   w zadaniach; jeśli w kompendium nazywa się inaczej, zmień też "temat" jego tagów w "slownik". Inaczej strona pokaże go jako brakujący. */
const fs = require("fs"), path = require("path");
const gl = path.join(__dirname, "..");
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "tagi.json"), "utf8"));
const N = JSON.parse(fs.readFileSync(path.join(gl, "network-data.json"), "utf8"));
const wKompendium = new Set(Object.values(N).flatMap(k => k.topics.map(t => t.name)));
const wPliku = new Set(D.kompendium.flatMap(k => k.tematy));
const S = D.slownik || {};
const bledy = [], uzyte = new Set();
const rowne = (a, b) => a.length === b.length && a.every(x => b.includes(x));
for (const t of wPliku) if (!wKompendium.has(t)) bledy.push(`temat „${t}” z listy "kompendium" nie istnieje już w network-data.json`);
for (const [t, e] of Object.entries(S)) {
  if (!e || !e.temat) bledy.push(`słownik: tag „${t}” nie ma tematu-rodzica`);
  if (!e || !e.opis) bledy.push(`słownik: tag „${t}” nie ma opisu`);
}
for (const z of D.zadania) {
  if (!Array.isArray(z.szczegoly) || !z.szczegoly.length) { bledy.push(`${z.id}: brak tagów szczegółowych`); continue; }
  if (new Set(z.szczegoly).size !== z.szczegoly.length) bledy.push(`${z.id}: powtórzony tag szczegółowy`);
  const rodzice = [];
  for (const s of z.szczegoly) {
    uzyte.add(s);
    if (!S[s]) { bledy.push(`${z.id}: tagu „${s}” nie ma w "slownik"`); continue; }
    if (!rodzice.includes(S[s].temat)) rodzice.push(S[s].temat);
  }
  const tagi = rodzice.filter(t => wPliku.has(t)), brak = rodzice.filter(t => !wPliku.has(t));
  if (!rowne(z.tagi, tagi)) bledy.push(`${z.id}: "tagi" powinno być [${tagi.join(", ")}] (tematy-rodzice z kompendium), jest [${z.tagi.join(", ")}]`);
  if (!rowne(z.brak, brak)) bledy.push(`${z.id}: "brak" powinno być [${brak.join(", ")}] (tematy-rodzice spoza kompendium), jest [${z.brak.join(", ")}]`);
  for (const t of z.brak) if (wKompendium.has(t)) bledy.push(`${z.id}: „${t}” jest już w kompendium — dopisz do listy "kompendium" i przenieś do "tagi"`);
}
for (const t of Object.keys(S)) if (!uzyte.has(t)) bledy.push(`słownik: tag „${t}” nie jest użyty w żadnym zadaniu`);
const ile = new Set(D.zadania.flatMap(z => z.brak)).size;
console.log(`Zadań: ${D.zadania.length}, tagów szczegółowych: ${Object.keys(S).length}, tematów do dodania: ${ile}, błędów: ${bledy.length}`);
bledy.forEach(b => console.log("  " + b));
process.exit(bledy.length ? 1 : 0);
