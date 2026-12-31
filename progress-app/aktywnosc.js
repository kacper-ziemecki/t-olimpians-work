/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — rysowanie „Aktywności” i „Statystyki” z ukończonych zadań

   Używają tego: progress-app/index.html (lista postępów) i konto/postepy.js (strona z zadaniami OI i OIJ).
   Strona musi mieć te same id co progress-app (hm, hmStats, stKpis, statsChart…) i Chart.js wczytany wcześniej;
   panel „Kursy” (stCoursesPanel) może pominąć. Kolory i układ ustala CSS strony.
   Liczenie ukończeń jest w postep.js (completionEvents), tutaj tylko obraz.
   ══════════════════════════════════════════════════════════════════ */

import { KIND_CAT, KIND_LABEL } from "/progress-app/postep.js";

let dane = { gotowe: false, komunikat: "", zdarzenia: [], kursy: [], dopisane: null, konta: {} };
/** Rysuje oba widoki i zwraca { seria } (najdłuższa seria dni).
 *  gotowe     false = dane się wczytują (widać „Ładowanie…” albo komunikat)
 *  zdarzenia  ukończenia z completionEvents(), kursy = wyniki courseProgress(), dopisane = Set kluczy zadań bez daty,
 *             konta = liczbyKont() */
export function rysujPostepy(nowe){
  dane = { gotowe: false, komunikat: "", zdarzenia: [], kursy: [], dopisane: null, konta: {}, ...nowe };
  renderStats();
  return { seria: renderHeatmap() };
}
/** Inna osoba na tej samej stronie: bez wybranego dnia, mapa przewinięta do dziś. */
export function wyczyscWybor(){
  hmSelected = null;
  hmStick = true;
  hmTip.hidden = true;
}

function esc(str){
  return String(str ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
function plural(n, one, few, many){
  if(n === 1) return one;
  const d = n % 10, s = n % 100;
  return (d >= 2 && d <= 4 && (s < 12 || s > 14)) ? few : many;
}

/* ─ platforma zadania z linku ─ */
const PLATFORMY = [
  [/codeforces\.com/i, "Codeforces"], [/codechef\.com/i, "CodeChef"], [/szkopul\.edu\.pl/i, "Szkopuł"], [/(main|oi|solve)\.edu\.pl|sio2/i, "OI"],
  [/atcoder\.jp/i, "AtCoder"], [/cses\.fi/i, "CSES"], [/spoj\.com/i, "SPOJ"], [/leetcode\.com/i, "LeetCode"],
  [/usaco\.org/i, "USACO"], [/vjudge\.net/i, "VJudge"], [/onlinejudge\.org|uhunt/i, "UVa"],
  [/e-olymp\.com/i, "e-olymp"], [/youtube\.com|youtu\.be/i, "YouTube"], [/meetit\.pl/i, "meetIt"]
];

export function kPlatform(t){
  if(t.platform) return t.platform;
  if(!t.url) return "";
  for(const [re, name] of PLATFORMY) if(re.test(t.url)) return name;
  try{ return new URL(t.url).hostname.replace(/^www\./, ""); }catch(e){ return ""; }
}

/* ═══ STATYSTYKA ═══
   Okres: d14 = 14 dni, w12 = 12 tygodni (od poniedziałku), m12 = 12 miesięcy. Kubełek ma klucz:
   numer dnia / numer dnia poniedziałku / rok*12+miesiąc — liczone po kalendarzu lokalnym (bez kłopotów ze zmianą czasu).
   Kafelki i wykres dotyczą wybranego okresu (z porównaniem do poprzedniego takiego samego okresu),
   panele „Dni tygodnia” i „Skąd zadania” — wszystkich ukończeń, panel „Kursy” — postępu w każdym kursie.
   Serie wykresu: zadania · materiały (filmy i artykuły) · tematy — KIND_CAT w postep.js. */
const STATS_PERIODS = ["d14", "w12", "m12"];           // 14 dni · 12 tygodni · 12 miesięcy
let statsPeriod = (() => {
  try{ const v = localStorage.getItem("tol_stat_okres"); return STATS_PERIODS.includes(v) ? v : "d14"; }catch(e){ return "d14"; }
})();
let statsChart = null;
const ST_DAY = 86400000;
const ST_MONTHS = ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec", "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"];
const ST_MON = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const stNum1 = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const stDayNo = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / ST_DAY;
const stFromDayNo = n => { const u = new Date(n * ST_DAY); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); };
function stKey(t, period){
  const d = new Date(t);
  if(period === "m12") return d.getFullYear() * 12 + d.getMonth();
  const n = stDayNo(d);
  return period === "w12" ? n - (d.getDay() + 6) % 7 : n;
}

function computeStats(events, period){
  const N = period === "d14" ? 14 : 12;
  const step = period === "w12" ? 7 : 1;
  const now = new Date();
  const K = stKey(now.getTime(), period);
  const first = K - (N - 1) * step;                  // klucz pierwszego kubełka okresu
  const z = new Array(N).fill(0), m = new Array(N).fill(0), t = new Array(N).fill(0);
  const series = { zadanie: z, material: m, temat: t };
  let before = 0, prev = 0;
  for(const e of events){
    const k = stKey(e.t, period);
    if(k > K) continue;                              // „z przyszłości” (zły zegar) — pomijamy
    if(k < first){
      before++;
      if(k >= first - N * step) prev++;              // poprzedni taki sam okres
      continue;
    }
    (series[KIND_CAT[e.kind]] || t)[(k - first) / step]++;
  }
  const tot = z.map((v, i) => v + m[i] + t[i]);
  const cum = [];
  tot.reduce((acc, v) => { cum.push(acc + v); return acc + v; }, before);

  const labels = [], tips = [];
  for(let i = 0; i < N; i++){
    const k = first + i * step;
    if(period === "m12"){
      const y = Math.floor(k / 12), m = k % 12;
      labels.push(ST_MON[m] + (m === 0 || i === 0 ? " " + String(y).slice(2) : ""));
      tips.push(ST_MONTHS[m] + " " + y);
    }else{
      const d = stFromDayNo(k);
      labels.push(d.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit" }));
      tips.push(period === "w12"
        ? "tydzień " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "short" }) + " – " + stFromDayNo(k + 6).toLocaleDateString("pl-PL", { day: "numeric", month: "short", year: "numeric" })
        : d.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" }));
    }
  }
  // ile dni okresu już minęło (do średniej): bieżący tydzień / miesiąc liczy się do dziś
  let days = N;
  if(period === "w12") days = (N - 1) * 7 + (now.getDay() + 6) % 7 + 1;
  if(period === "m12") days = stDayNo(now) - stDayNo(new Date(Math.floor(first / 12), first % 12, 1)) + 1;
  let best = -1;
  tot.forEach((v, i) => { if(v > 0 && (best < 0 || v >= tot[best])) best = i; });
  const total = tot.reduce((a, b) => a + b, 0);
  const sum = arr => arr.reduce((a, b) => a + b, 0);
  return { events, N, labels, tips, z, m, t, tot, cum, total, prev, days, best,
           zTotal: sum(z), mTotal: sum(m), tTotal: sum(t) };
}

function renderStatsKpis(s){
  const el = document.getElementById("stKpis");
  const per = { d14: "poprzednie 14 dni", w12: "poprzednie 12 tyg.", m12: "poprzednie 12 mies." }[statsPeriod];
  const bestName = { d14: "najlepszy dzień", w12: "najlepszy tydzień", m12: "najlepszy miesiąc" }[statsPeriod];
  const perEq = { d14: "w poprzednich 14 dniach", w12: "w poprzednich 12 tyg.", m12: "w poprzednich 12 mies." }[statsPeriod];
  let delta = "", cls = "";
  if(s.total === s.prev) delta = s.total ? "= tyle samo co " + perEq : "brak ukończeń";
  else if(s.prev === 0){ delta = "↑ +" + s.total + " vs " + per; cls = "up"; }
  else{
    const p = Math.round((s.total - s.prev) / s.prev * 100);
    delta = (p > 0 ? "↑ +" : "↓ ") + Math.abs(p) + "% vs " + per;
    cls = p > 0 ? "up" : "down";
  }
  const avg = s.days ? s.total / s.days : 0;
  el.innerHTML = `
    <div class="st-kpi"><div class="st-kpi-l">ukończone</div><div class="st-kpi-v">${s.total}</div><div class="st-kpi-d ${cls}">${esc(delta)}</div></div>
    <div class="st-kpi"><div class="st-kpi-l">średnio</div><div class="st-kpi-v">${stNum1.format(avg)}<small>/ dzień</small></div><div class="st-kpi-d">≈ ${stNum1.format(avg * 7)} na tydzień</div></div>
    <div class="st-kpi"><div class="st-kpi-l">${bestName}</div><div class="st-kpi-v">${s.best >= 0 ? s.tot[s.best] : "—"}${s.best >= 0 ? `<small>${esc(s.labels[s.best])}</small>` : ""}</div><div class="st-kpi-d">${s.best >= 0 ? esc(s.tips[s.best]) : "jeszcze nic w tym okresie"}</div></div>
    <div class="st-kpi"><div class="st-kpi-l">zadania</div><div class="st-kpi-v">${s.zTotal}</div><div class="st-kpi-d">${s.mTotal} ${plural(s.mTotal, "materiał", "materiały", "materiałów")} · ${s.tTotal} ${plural(s.tTotal, "temat", "tematy", "tematów")}</div></div>`;
}

/* w które dni tygodnia uczeń kończy najwięcej — ze wszystkich ukończeń */
function renderStatsWeekdays(events){
  const c = new Array(7).fill(0);
  for(const e of events) c[(new Date(e.t).getDay() + 6) % 7]++;
  const max = Math.max(...c);
  const top = max ? c.indexOf(max) : -1;
  const short = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];
  const full = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"];
  document.getElementById("stWdNote").textContent = max ? "najczęściej: " + full[top] : "";
  document.getElementById("stWd").innerHTML = c.map((n, i) => `
    <div class="st-wd-col${i === top ? " top" : ""}" title="${full[i]}: ${n}">
      <span class="st-wd-n">${n}</span>
      <div class="st-wd-track"><i class="st-wd-bar" style="height:${max ? Math.max(4, Math.round(n / max * 100)) : 4}%"></i></div>
      <span class="st-wd-d">${short[i]}</span>
    </div>`).join("");
}

/* z jakich platform są zrobione zadania (link zadania → Codeforces, Szkopuł, …) — ze wszystkich ukończeń */
function stPlatform(url){
  if(!url) return "bez linku";
  if(url.includes("#temat=")) return "Kompendium";
  if(/t-olimpians\.com/i.test(url)) return "T-Olimpians";
  return kPlatform({ url }) || "inne";
}
function renderStatsSources(events){
  const counts = new Map();
  let all = 0;
  for(const e of events){
    if(e.kind !== "zadanie") continue;
    const p = stPlatform(e.url);
    counts.set(p, (counts.get(p) || 0) + 1);
    all++;
  }
  // serwis zna więcej zrobionych zadań, niż mamy na liście: liczy się większa z liczb, bo na liście mogą być te same zadania
  const bezDat = [];
  for(const [p, n] of Object.entries(dane.konta)){
    const brak = n - (counts.get(p) || 0);
    if(brak > 0){ counts.set(p, n); all += brak; bezDat.push([p, brak]); }
  }
  const box = document.getElementById("stSrc");
  document.getElementById("stSrcNote").textContent = all ? all + " " + plural(all, "zadanie", "zadania", "zadań") : "";
  if(!all){ box.innerHTML = `<div class="st-none">Jeszcze nie ma ukończonych zadań.</div>`; return; }
  // 6 najczęstszych platform, reszta jako „inne”, a „bez linku” zawsze na końcu
  const noLink = counts.get("bez linku") || 0;
  counts.delete("bez linku");
  let rows = [...counts].sort((a, b) => b[1] - a[1]);
  if(rows.length > 7){
    const rest = rows.slice(6).reduce((a, r) => a + r[1], 0);
    rows = rows.slice(0, 6).concat([["inne", rest]]);
  }
  if(noLink) rows.push(["bez linku", noLink]);
  const max = Math.max(...rows.map(r => r[1]));
  box.innerHTML = rows.map(([name, n]) => `
    <div class="st-src-row">
      <span class="st-src-name" title="${esc(name)}">${esc(name)}</span>
      <div class="st-src-bar"><i style="width:${Math.max(3, Math.round(n / max * 100))}%"></i></div>
      <span class="st-src-n"><b>${n}</b> · ${Math.round(n / all * 100)}%</span>
    </div>`).join("") + (bezDat.length ? `<div class="st-none">Bez daty, więc poza mapą aktywności: ${bezDat.map(([p, n]) => esc(p) + " " + n).join(", ")}.</div>` : "");
}

/* panel „Kursy”: postęp w każdym kursie z planera i mini kursie z kompendium (postep.js → courseProgress).
   Najpierw kursy w toku (ostatnio ruszane wyżej), potem nierozpoczęte, na końcu ukończone. */
const ST_COURSES_MAX = 8;
function stAgo(t){
  const k = stDayNo(new Date()) - stDayNo(new Date(t));
  if(k <= 0) return "dziś";
  if(k === 1) return "wczoraj";
  if(k < 7) return k + " dni temu";
  return new Date(t).toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}
function renderStatsCourses(kursy){
  const panel = document.getElementById("stCoursesPanel");
  if(!panel) return;                   // strona bez panelu „Kursy”
  const box = document.getElementById("stCourses");
  const note = document.getElementById("stCoursesNote");
  const courses = [...kursy];
  panel.hidden = !courses.length;
  if(!courses.length){ box.innerHTML = ""; note.textContent = ""; return; }
  const rank = c => c.complete ? 2 : c.done > 0 ? 0 : 1;
  courses.sort((a, b) => rank(a) - rank(b) || b.last - a.last || a.title.localeCompare(b.title, "pl"));
  const fin = courses.filter(c => c.complete).length;
  note.textContent = courses.length + " " + plural(courses.length, "kurs", "kursy", "kursów")
    + (fin ? " · " + fin + " " + plural(fin, "ukończony", "ukończone", "ukończonych") : "");
  const n = ([d, a]) => `<b>${d}/${a}</b>`;
  box.innerHTML = courses.slice(0, ST_COURSES_MAX).map(c => {
    const bits = [];
    if(c.c && c.c[1]) bits.push("części " + n(c.c));
    if(c.z[1]) bits.push("zadania " + n(c.z));
    if(c.f[1]) bits.push("filmy " + n(c.f));
    if(c.a[1]) bits.push("artykuły " + n(c.a));
    bits.push(c.complete ? "🎉 ukończony" : c.last ? "ostatnio " + stAgo(c.last) : "jeszcze nie zaczęty");
    const mini = c.via === "mini kurs";
    return `<button type="button" class="st-course${c.complete ? " complete" : ""}" data-id="${esc(c.id)}" title="Otwórz ${mini ? "mini kurs" : "kurs"} na liście">
      <span class="st-course-top"><b>${esc(c.title)}</b><span class="tag ${mini ? "temat" : "kurs"}">${esc(c.via)}</span><span class="st-course-pct">${c.pct}%</span></span>
      <span class="st-course-bar"><i style="width:${c.pct}%"></i></span>
      <span class="st-course-meta">${bits.join(" · ")}</span>
    </button>`;
  }).join("") + (courses.length > ST_COURSES_MAX ? `<div class="st-more">…i jeszcze ${courses.length - ST_COURSES_MAX} — wszystkie znajdziesz na liście w filtrze „Kursy”.</div>` : "");
}
const ST_SURFACE = "#202123";        // tło wykresu (--k-plate) — kolor szczeliny między segmentami słupka
let stCur = null;                    // ostatnio policzona statystyka (dla podpowiedzi i zaokrągleń słupków)
/* zakres prawej osi („łącznie ukończone”): mały zapas nad i pod linią, ale nigdy poniżej zera */
function stY2Range(cum){
  const lo = Math.min(...cum), hi = Math.max(...cum);
  const pad = Math.max(1, (hi - lo) * 0.12);
  return { suggestedMin: Math.max(0, Math.floor(lo - pad)), suggestedMax: Math.ceil(hi + pad) };
}
function renderStats(){
  const s = computeStats(dane.zdarzenia, statsPeriod);
  stCur = s;
  renderStatsKpis(s);
  renderStatsWeekdays(s.events);
  renderStatsSources(s.events);
  renderStatsCourses(dane.kursy);
  document.getElementById("stEmpty").hidden = !dane.gotowe || s.events.length > 0;

  const canvas = document.getElementById("statsChart");
  if(!canvas) return;
  if(typeof Chart === "undefined"){
    console.error("Chart.js nie załadował się — sprawdź połączenie z CDN.");
    return;
  }
  // stos: zadania (dół) · materiały · tematy (góra). Zaokrąglamy tylko górny niezerowy segment,
  // a segment leżący na innym oddziela od niego 2-pikselowa szczelina w kolorze tła karty
  const stack = cur => [cur.z, cur.m, cur.t];
  const radius = (c) => {
    const cur = stCur, i = c.dataIndex;
    const above = cur ? stack(cur).slice(c.datasetIndex + 1).some(a => a[i] > 0) : false;
    return above ? 0 : { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 };
  };
  const gap = (c) => {
    const cur = stCur, i = c.dataIndex;
    const below = cur ? stack(cur).slice(0, c.datasetIndex).some(a => a[i] > 0) : false;
    return below ? { top: 0, right: 0, bottom: 2, left: 0 } : 0;
  };
  const bar = (label, values, color, hover) => ({
    type: "bar", label, data: values, stack: "s", order: 2, yAxisID: "y",
    backgroundColor: color, hoverBackgroundColor: hover,
    borderRadius: radius, borderSkipped: false, borderWidth: gap, borderColor: ST_SURFACE, hoverBorderColor: ST_SURFACE,
    categoryPercentage: 0.72, barPercentage: 0.9, maxBarThickness: 34
  });
  const data = {
    labels: s.labels,
    datasets: [
      bar("Zadania", s.z, "#5a9e6c", "#6dae7e"),
      bar("Materiały", s.m, "#94a895", "#a5b7a6"),
      bar("Tematy", s.t, "#dcd6c8", "#e7e2d6"),
      { type: "line", label: "Łącznie ukończone", data: s.cum, order: 1, yAxisID: "y2",
        borderColor: "#c6ab7a", borderWidth: 2.5, tension: 0.35, cubicInterpolationMode: "monotone",
        pointRadius: 0, pointHoverRadius: 5, pointBackgroundColor: "#c6ab7a", pointBorderColor: "#1d1e20", pointBorderWidth: 2,
        fill: false, backgroundColor: "#c6ab7a" }
    ]
  };
  const y2 = stY2Range(s.cum);
  if(statsChart){
    statsChart.data = data;
    Object.assign(statsChart.options.scales.y2, y2);
    statsChart.update();
    return;
  }
  const mono = { family: "JetBrains Mono", size: 10.5 };
  statsChart = new Chart(canvas, {
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      animation: { duration: 650, easing: "easeOutQuart" },
      layout: { padding: { top: 6 } },
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#a6a298", usePointStyle: true, pointStyle: "rectRounded", boxWidth: 10, boxHeight: 10, padding: 18, font: { family: "DM Sans", size: 12.5 },
                    sort: (a, b) => a.datasetIndex - b.datasetIndex }
        },
        tooltip: {
          backgroundColor: "#141517",
          borderWidth: 0,
          padding: 12,
          cornerRadius: 10,
          boxPadding: 5,
          usePointStyle: true,
          itemSort: (a, b) => a.datasetIndex - b.datasetIndex,
          titleColor: "#e9e5db",
          bodyColor: "#d4d2ce",
          footerColor: "#7db88c",
          titleFont: { family: "DM Sans", size: 13, weight: "700" },
          bodyFont: { family: "JetBrains Mono", size: 12 },
          footerFont: { family: "JetBrains Mono", size: 12, weight: "600" },
          callbacks: {
            title: (it) => (stCur && it.length ? stCur.tips[it[0].dataIndex] : ""),
            label: (c) => " " + c.dataset.label + ": " + c.formattedValue,
            footer: (it) => (stCur && it.length ? "Razem w tym " + { d14: "dniu", w12: "tygodniu", m12: "miesiącu" }[statsPeriod] + ": " + stCur.tot[it[0].dataIndex] : "")
          }
        }
      },
      scales: {
        x: { stacked: true, grid: { display: false }, border: { display: false },
             ticks: { color: "#8a867d", font: mono, maxRotation: 0, autoSkip: true, autoSkipPadding: 10 } },
        y: { stacked: true, beginAtZero: true, border: { display: false },
             grid: { color: "rgba(242,239,233,0.05)", drawTicks: false },
             ticks: { color: "#8a867d", font: mono, precision: 0, padding: 8, maxTicksLimit: 6 } },
        y2: { position: "right", beginAtZero: false, ...y2, border: { display: false }, grid: { display: false },
              ticks: { color: "#c6ab7a", font: mono, precision: 0, padding: 8, maxTicksLimit: 6 } }
      }
    }
  });
  // fonty strony doczytują się asynchronicznie — przerysuj, gdy będą gotowe
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => statsChart && statsChart.update("none"));
}

const statsRadios = document.querySelectorAll('input[name="statsPeriod"]');
statsRadios.forEach(radio => {
  radio.checked = radio.value === statsPeriod;
  radio.addEventListener("change", () => {
    statsPeriod = radio.value;
    try{ localStorage.setItem("tol_stat_okres", statsPeriod); }catch(e){}
    renderStats();
  });
});

/* ═══ MAPA AKTYWNOŚCI (jak na Codeforces) ═══
   53 tygodnie × 7 dni (tydzień od poniedziałku), kolor kwadratu = liczba ukończeń tego dnia
   (completionEvents — to samo, co liczy wykres). Najechanie: dzień i liczba; kliknięcie: co wtedy zrobiono. */
const HM_WEEKS = 53;
const HM_DAY = 86400000;
const HM_MONTHS = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const hmEl = document.getElementById("hm");
const hmStats = document.getElementById("hmStats");
const hmScroll = document.getElementById("hmScroll");
const hmDay = document.getElementById("hmDay");
const hmTip = document.getElementById("hmTip");
let hmSelected = null;               // wybrany dzień "RRRR-MM-DD"
let hmByDay = new Map();             // dzień → ukończenia
let hmStick = true;                  // przewijana mapa trzyma się dzisiejszego dnia (prawego brzegu)

const hmKey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hmDate = key => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };
const hmDayNo = key => { const [y, m, d] = key.split("-").map(Number); return Date.UTC(y, m - 1, d) / HM_DAY; };  // numer dnia bez kłopotów ze zmianą czasu
function hmLevel(n, max){
  if(!n) return 0;
  if(max <= 4) return n;
  return Math.min(4, 1 + Math.floor(3 * (n - 1) / (max - 1)));
}

/* zwraca najdłuższą serię dni */
function renderHeatmap(){
  hmTip.hidden = true;
  if(!dane.gotowe){
    hmStats.innerHTML = "";
    hmEl.innerHTML = `<span class="hm-muted">${esc(dane.komunikat || "Ładowanie…")}</span>`;
    hmDay.hidden = true;
    return 0;
  }
  hmByDay = new Map();
  for(const e of dane.zdarzenia){
    const k = hmKey(new Date(e.t));
    if(!hmByDay.has(k)) hmByDay.set(k, []);
    hmByDay.get(k).push(e);
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = hmKey(today), todayNo = hmDayNo(todayKey);
  const start = new Date(today);
  start.setDate(start.getDate() - (today.getDay() + 6) % 7 - (HM_WEEKS - 1) * 7);   // poniedziałek sprzed 52 tygodni

  const days = [];
  let max = 0, yearCount = 0, last30 = 0;
  for(let i = 0; i < HM_WEEKS * 7; i++){
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = hmKey(d), future = d > today;
    const n = future ? 0 : (hmByDay.get(key) || []).length;
    if(!future){
      max = Math.max(max, n);
      yearCount += n;
      if(todayNo - hmDayNo(key) < 30) last30 += n;
    }
    days.push({ d, key, n, future });
  }

  // serie: dni z rzędu z co najmniej jednym ukończeniem (najdłuższa — od zawsze; obecna — kończy się dziś albo wczoraj)
  const nums = [...hmByDay.keys()].map(hmDayNo).sort((a, b) => a - b);
  let best = 0, run = 0, prev = null;
  for(const x of nums){ run = (prev !== null && x === prev + 1) ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  const active = new Set(nums);
  let cur = 0, k = active.has(todayNo) ? todayNo : active.has(todayNo - 1) ? todayNo - 1 : null;
  if(k !== null) while(active.has(k)){ cur++; k--; }
  const dni = n => n + " " + plural(n, "dzień", "dni", "dni");
  hmStats.innerHTML = `
    <div class="hm-stat"><b>${yearCount}</b><span>ukończone w roku</span></div>
    <div class="hm-stat"><b>${last30}</b><span>ostatnie 30 dni</span></div>
    <div class="hm-stat"><b>${dni(best)}</b><span>najdłuższa seria</span></div>
    <div class="hm-stat${cur >= 2 ? " fire" : ""}"><b>${cur >= 2 ? "🔥 " : ""}${dni(cur)}</b><span>obecna seria</span></div>`;

  // podpisy miesięcy nad tygodniem, w którym zaczyna się miesiąc (bez tych, na które nie ma miejsca)
  const labels = [];
  for(let w = 0; w < HM_WEEKS; w++){
    const m = days[w * 7].d.getMonth();
    if(w === 0 || m !== days[(w - 1) * 7].d.getMonth()) labels.push({ w, m });
  }
  const months = labels.filter((l, i) => !(labels[i + 1] && labels[i + 1].w - l.w < 3))
    .map(l => `<span style="grid-column:${l.w + 1}">${HM_MONTHS[l.m]}</span>`).join("");
  const cells = days.map(x => {
    if(x.future) return `<i class="fut"></i>`;
    const cls = "l" + hmLevel(x.n, max) + (x.key === todayKey ? " today" : "") + (x.key === hmSelected ? " sel" : "");
    return `<i class="${cls}" data-day="${x.key}" data-n="${x.n}"></i>`;
  }).join("");
  hmEl.innerHTML = `<div class="hm-months">${months}</div>
    <div class="hm-body">
      <div class="hm-wd"><span>Pn</span><span></span><span>Śr</span><span></span><span>Pt</span><span></span><span></span></div>
      <div class="hm-grid">${cells}</div>
    </div>`;
  hmEl.setAttribute("aria-label", `Mapa aktywności: ${yearCount} ukończonych w ostatnim roku, najdłuższa seria ${dni(best)}, obecna seria ${dni(cur)}`);
  if(hmStick) hmScroll.scrollLeft = hmScroll.scrollWidth;
  renderHmDay();
  return best;
}

/* o której; zadanie dopisane później ma tylko dzień, więc bez godziny */
const hmGodzina = e => e.klucz && dane.dopisane && dane.dopisane.has(e.klucz) ? `<span class="g"></span>`
  : `<time class="g"${e.okolo ? ' title="Godzina przybliżona, dokładną CodeChef poda później"' : ""}>${e.okolo ? "~" : ""}${new Date(e.t).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}</time>`;
/* zadanie znane tylko z konta w innym serwisie */
const zSerwisu = k => { const n = { szk: "Szkopuł", cf: "Codeforces " + k.slice(3).replace("/", ""), cc: "CodeChef", ac: "AtCoder " + k.slice(3), lc: "LeetCode" }[k.split("|")[0]]; return n ? `<small> · ${esc(n)}</small>` : ""; };
function renderHmDay(){
  if(!hmSelected){ hmDay.hidden = true; hmDay.innerHTML = ""; return; }
  const evs = (hmByDay.get(hmSelected) || []).slice().sort((a, b) => a.t - b.t);
  const label = hmDate(hmSelected).toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  hmDay.hidden = false;
  hmDay.innerHTML = `
    <div class="hm-day-head"><span><b>${esc(label)}</b> · ${evs.length ? "ukończone: " + evs.length : "nic nie ukończono"}</span>
      <button type="button" class="hm-day-x" data-hm="close">✕ Zamknij</button></div>
    ${evs.length ? `<ul>${evs.map(e => `<li>${hmGodzina(e)}<span class="tag ${e.kind}">${KIND_LABEL[e.kind] || e.kind}</span>
      <span class="t" title="${esc(e.title)}">${esc(e.title)}${e.from ? `<small> · ${esc(e.via || "kurs")} „${esc(e.from)}”</small>` : ""}${e.klucz && dane.dopisane && dane.dopisane.has(e.klucz) ? `<small> · zrobione wcześniej, dopisane tego dnia</small>` : ""}${zSerwisu(e.klucz || "")}</span></li>`).join("")}</ul>`
      : `<div class="none">Tego dnia nie ma odhaczonych zadań, materiałów ani tematów.</div>`}`;
}
function hmSelect(key){
  hmSelected = key;
  hmEl.querySelectorAll("i.sel").forEach(x => x.classList.remove("sel"));
  if(key){ const c = hmEl.querySelector(`i[data-day="${key}"]`); if(c) c.classList.add("sel"); }
  renderHmDay();
}
hmEl.addEventListener("click", (e) => {
  const cell = e.target.closest("i[data-day]");
  if(cell) hmSelect(hmSelected === cell.dataset.day ? null : cell.dataset.day);
});
hmDay.addEventListener("click", (e) => { if(e.target.closest('[data-hm="close"]')) hmSelect(null); });
hmEl.addEventListener("mouseover", (e) => {
  const cell = e.target.closest("i[data-day]");
  if(!cell){ hmTip.hidden = true; return; }
  const n = +cell.dataset.n;
  const label = hmDate(cell.dataset.day).toLocaleDateString("pl-PL", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  hmTip.innerHTML = (n ? `Ukończone: <b>${n}</b>` : "Nic nie ukończono") + " · " + esc(label);
  const r = cell.getBoundingClientRect();
  hmTip.style.left = Math.min(innerWidth - 110, Math.max(110, r.left + r.width / 2)) + "px";
  hmTip.style.top = r.top + "px";
  hmTip.hidden = false;
});
hmEl.addEventListener("mouseleave", () => { hmTip.hidden = true; });
hmScroll.addEventListener("scroll", () => {
  hmTip.hidden = true;
  hmStick = hmScroll.scrollLeft + hmScroll.clientWidth >= hmScroll.scrollWidth - 4;
}, { passive: true });
addEventListener("scroll", () => { hmTip.hidden = true; }, { passive: true });
// o północy mapa przesuwa się o dzień
setInterval(() => { if(dane.gotowe && hmKey(new Date()) !== (hmEl.querySelector("i.today") || {}).dataset?.day) renderHeatmap(); }, 60000);
