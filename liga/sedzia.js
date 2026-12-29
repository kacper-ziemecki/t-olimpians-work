/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — sędzia konkursów: sprawdza C++ na testach z zadania-tematowe-app/testy/<id>.json

   Ten sam sposób co w zadania-tematowe-app/zadania.html: kod kompiluje i uruchamia darmowe publiczne API
   (Compiler Explorer, a gdy nie odpowiada — Wandbox). Różnica: w konkursie nie pokazujemy treści testów.
   ══════════════════════════════════════════════════════════════════ */

// Duże testy z generatorów, zadania z wieloma poprawnymi wynikami i interaktywne (kursy): zadania-tematowe-app/plus.js
let plus = null;
const wczytajPlus = () => plus ||= new Promise((ok, zle) => {
  if(window.TolPlus) return ok(window.TolPlus);
  const s = document.createElement("script");
  s.src = "/zadania-tematowe-app/plus.js";
  s.onload = () => ok(window.TolPlus);
  s.onerror = () => { plus = null; zle(new Error("Nie udało się wczytać sprawdzarki.")); };
  document.head.append(s);
});

const GODBOLT = ["g132", "g142", "gsnapshot"], WANDBOX = ["gcc-13.2.0", "gcc-head"];
const LIMIT_MS = 45000;                  // Compiler Explorer przerywa zbyt wolny program dopiero po ok. 20 s
let dziala = null;                       // { kto, kompilator }, które ostatnio odpowiedziały

const bezKolorow = s => String(s ?? "").replace(/\u001b\[[0-9;]*[A-Za-z]/g, "");
const wiersze = a => (a || []).map(l => bezKolorow(l && l.text)).join("\n");
export const norma = s => String(s ?? "").replace(/\r\n/g, "\n").split("\n").map(l => l.replace(/[ \t]+$/, "")).join("\n").trim();

async function post(url, dane){
  const r = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(dane),
    signal: AbortSignal.timeout(LIMIT_MS)
  });
  if(!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
async function godbolt(id, kod, we){
  const d = await post(`https://godbolt.org/api/compiler/${id}/compile`, {
    source: kod, lang: "c++", allowStoreCodeDebug: false,
    options: { userArguments: "-O2 -std=gnu++17", executeParameters: { args: [], stdin: we }, compilerOptions: { executorRequest: true, skipAsm: true }, filters: { execute: true } }
  });
  const b = d.buildResult || {};
  if(b.code) return { ce: wiersze(b.stderr) || "Kompilacja nie powiodła się." };
  return { wy: wiersze(d.stdout), kod: Number(d.code) || 0, wolno: !!d.timedOut, ms: Number(d.execTime) || 0 };
}
async function wandbox(id, kod, we){
  const d = await post("https://wandbox.org/api/compile.json", { code: kod, compiler: id, stdin: we, options: "warning,gnu++17", save: false });
  if(d.error) throw new Error(String(d.error));
  if(d.status === undefined && d.program_output === undefined && d.program_error === undefined)
    return { ce: bezKolorow(d.compiler_error || d.compiler_message || "Kompilacja nie powiodła się.") };
  return { wy: String(d.program_output || ""), kod: parseInt(d.status, 10) || 0, wolno: false, ms: 0 };
}
/** Kompiluje i uruchamia kod na wejściu we: { ce } albo { wy, kod, wolno, ms }; brak sieci rzuca wyjątek. */
export async function uruchom(kod, we){
  const proby = [...GODBOLT.map(id => [godbolt, id]), ...WANDBOX.map(id => [wandbox, id])];
  if(dziala) proby.unshift(dziala);
  let blad;
  for(const p of proby){
    try{ const w = await p[0](p[1], kod, we); dziala = p; return w; }
    catch(e){ blad = e; if(dziala === p) dziala = null; }
  }
  throw blad;
}

const limitMs = s => { const m = /([\d.,]+)\s*(ms)?/i.exec(s || ""); const v = m ? parseFloat(m[1].replace(",", ".")) : 1; return m && m[2] ? v : (v || 1) * 1000; };

/** Ocenia rozwiązanie. wszystkie = punkty za każdy test (OI); inaczej stop na pierwszym błędzie (ICPC).
    przyklady(werdykt) = podaj, gdy uczestnik ma widzieć tylko testy przykładowe: sprawdzamy je wtedy osobno, na początku; "" = zadanie ich nie ma.
    Zwraca { w, p, zaliczone, razem, test, ms, log }; brak sieci rzuca wyjątek (zgłoszenie się wtedy nie liczy). */
export async function ocen(zad, kod, { wszystkie, postep, przyklady }){
  const r = await fetch("/zadania-tematowe-app/testy/" + zad.id + ".json");
  if(!r.ok) throw new Error("Nie udało się pobrać testów.");
  const P = await wczytajPlus(), testy = await P.testy(zad.id, await r.json()), limit = limitMs(zad.czas);
  kod = P.kod(zad.id, kod);
  // t = test { input, output }; przykłady z rundy nie mają pola plus, więc bierzemy je z pierwszego testu
  const werdykt = (x, t) => x.wolno || x.ms > limit ? "TLE" : x.kod && !P.uciete(x.wy) ? "RE" : P.dobrze(t, x.wy) ? "OK" : "WA";
  const ce = x => ({ w: "CE", p: 0, zaliczone: 0, razem: testy.length, test: 0, ms: 0, log: x.ce });
  let w = "OK", zaliczone = 0, test = 0, ms = 0;
  if(przyklady){
    let pr = "";
    for(const p of zad.przyklady){
      const x = await uruchom(kod, p.we);
      if(x.ce) return ce(x);
      pr = werdykt(x, { input: p.we, output: p.wy, plus: testy[0]?.plus });
      if(pr !== "OK") break;
    }
    przyklady(pr);
  }
  for(let i = 0; i < testy.length; i++){
    postep(i + 1, testy.length);
    const x = await uruchom(kod, testy[i].input || "");
    if(x.ce) return ce(x);
    const tu = werdykt(x, testy[i]);
    ms = Math.max(ms, x.ms);
    if(tu === "OK"){ zaliczone++; continue; }
    if(w === "OK"){ w = tu; test = i + 1; }
    if(!wszystkie || tu === "TLE") break;         // po TLE dalsze testy trwałyby nawet po 20 s
  }
  return { w, p: w === "OK" ? 100 : wszystkie ? Math.floor(100 * zaliczone / testy.length) : 0, zaliczone, razem: testy.length, test, ms: Math.round(ms), log: "" };
}
