/* Szuka zadań, których Szkopuł nie pokazuje na liście publicznej (/problemset/), chociaż da się je otworzyć linkiem i rozwiązać
   — np. całe edycje OIJ VII–XI i XVII oraz OI XXIX. Lista „rozwiązane” w /scores (worker.js) ich nie zawiera,
   więc strona pyta o nie osobno (zbadajUkryte w progress-app/szkopul.js).

   Uruchom po dodaniu nowych zadań do zadania-oi.json albo zadania-oij.json:
       node szkopul-proxy/ukryte.js
   Zapisuje progress-app/szkopul-ukryte.json. Trwa ok. 2 minut, bo czyta całą listę publiczną. */

const fs = require("fs"), path = require("path");
const glowny = path.join(__dirname, ".."), klucze = t => [...t.matchAll(/\/problemset\/problem\/([0-9A-Za-z_=-]+)\/site/g)].map(m => m[1]);
const strona = async nr => {
  const r = await fetch("https://szkopul.edu.pl/problemset/?page=" + nr, { headers: { "User-Agent": "Mozilla/5.0" } });
  if(!r.ok) throw new Error("Strona " + nr + ": HTTP " + r.status);
  return r.text();
};

(async () => {
  const nasze = new Set(["zadania-oi.json", "zadania-oij.json"].flatMap(f => klucze(fs.readFileSync(path.join(glowny, f), "utf8"))));
  const publiczne = new Set();
  let ile = 1;
  for(let nr = 1; nr <= ile; nr++){
    const html = await strona(nr), k = klucze(html);
    if(!k.length) throw new Error("Pusta strona " + nr + " — Szkopuł zmienił układ listy?");
    k.forEach(x => publiczne.add(x));
    ile = Math.max(ile, ...[...html.matchAll(/[?&;]page=(\d+)/g)].map(m => +m[1]));
    await new Promise(r => setTimeout(r, 250));
  }
  const ukryte = [...nasze].filter(k => !publiczne.has(k)).sort();
  fs.writeFileSync(path.join(glowny, "progress-app", "szkopul-ukryte.json"), JSON.stringify(ukryte, null, 0).replace(/,/g, ",\n") + "\n");
  console.log(`Na liście publicznej: ${publiczne.size}, nasze: ${nasze.size}, ukryte: ${ukryte.length}`);
})().catch(e => { console.error(e.message); process.exit(1); });
