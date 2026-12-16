/* Sprawdza tagi-oi/tagi.json (dane strony tagi-oi.html):
   - każdy tag w polu "tagi" jest tematem z network-data.json (kompendium),
   - nic z listy "brak" nie jest już tematem kompendium (wtedy przenieś go do "tagi"),
   - lista "kompendium" w pliku zgadza się z network-data.json.
       node tagi-oi/sprawdz.js
   Po dodaniu tematu do kompendium: przenieś jego nazwę z "brak" do "tagi" w zadaniach i dopisz ją do "kompendium",
   inaczej strona pokaże go jako brakujący. */
const fs = require("fs"), path = require("path");
const gl = path.join(__dirname, "..");
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "tagi.json"), "utf8"));
const N = JSON.parse(fs.readFileSync(path.join(gl, "network-data.json"), "utf8"));
const wKompendium = new Set(Object.values(N).flatMap(k => k.topics.map(t => t.name)));
const wPliku = new Set(D.kompendium.flatMap(k => k.tematy));
const bledy = [];
for (const t of wPliku) if (!wKompendium.has(t)) bledy.push(`temat „${t}” z listy "kompendium" nie istnieje już w network-data.json`);
for (const z of D.zadania) {
  for (const t of z.tagi) if (!wPliku.has(t)) bledy.push(`${z.id}: tag „${t}” nie jest tematem kompendium`);
  for (const t of z.brak) if (wKompendium.has(t)) bledy.push(`${z.id}: „${t}” jest już w kompendium — przenieś do "tagi"`);
}
const ile = new Set(D.zadania.flatMap(z => z.brak)).size;
console.log(`Zadań: ${D.zadania.length}, tematów do dodania: ${ile}, błędów: ${bledy.length}`);
bledy.forEach(b => console.log("  " + b));
process.exit(bledy.length ? 1 : 0);
