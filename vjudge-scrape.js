#!/usr/bin/env node
/*
 * Tablica wyników zestawów (materialy.html, sekcja #leaderboard) — vjudge-leaderboard.json
 *
 *   node vjudge-scrape.js              pobiera wyniki i zapisuje vjudge-leaderboard.json
 *   node vjudge-scrape.js --snapshot   do tego odświeża ranking wbudowany w materialy.html (LB_FALLBACK)
 *   node vjudge-scrape.js --sucho      tylko pobiera i wypisuje ranking, niczego nie zapisuje
 *   node vjudge-scrape.js --zapas      jak bez opcji, ale nic nie robi, gdy ranking z dzisiaj już jest
 *
 * Nowy vjudge-leaderboard.json trafia na stronę po wrzuceniu na main (Netlify). Strona czyta ten plik
 * przy każdym wejściu; ranking wbudowany w materialy.html pokazuje tylko wtedy, gdy pliku nie da się
 * wczytać (np. strona otwarta prosto z dysku).
 *
 * Uruchamiaj ze zwykłego komputera (domowy internet). Serwerom w chmurze (sprawdzone 6.12.2026 na
 * GitHub Actions) vjudge przez Cloudflare odpowiada wyzwaniem przeciw botom (HTTP 403, cf-mitigated:
 * challenge, „Just a moment…”) — na każdy adres, także API rankingu. Tego nie obchodzimy.
 *
 * Punkty = suma ratingów trudności z CodeChef (difficulty_rating) wszystkich zadań zaliczonych na Accepted.
 * Każde zadanie liczy się raz, niezależnie od liczby zgłoszeń.
 *
 * Skąd co jest (publicznie, bez logowania):
 *   • zestawy: id konkursów, zakresy ratingów i tematy — PSET_URLS, PSET_NAMES, PSET_TOPICS w materialy.html,
 *   • vjudge.net/contest/<id>                       — lista zadań zestawu (textarea dataJson),
 *   • vjudge.net/contest/rank/single/<id>           — uczestnicy i zgłoszenia,
 *   • codechef.com/api/list/problems?start_rating=… — katalog zadań z ratingami, po kubełkach co 100
 *     (bez start_rating/end_rating API oddaje difficulty_rating = -1); zadanie dopasowujemy po tytule.
 * Gdy CodeChef nie odpowiada, ratingi zadań bierzemy z poprzedniego vjudge-leaderboard.json (sets[].ratings).
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC_HTML = path.join(ROOT, 'materialy.html');
const OUT_JSON = path.join(ROOT, 'vjudge-leaderboard.json');

const SNAP_START = '/* LB_SNAPSHOT_START */';
const SNAP_END = '/* LB_SNAPSHOT_END */';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
         + '(KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const OPCJE = ['--snapshot', '--sucho', '--zapas'];
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h') || args.some(a => !OPCJE.includes(a))) {
    const zle = args.filter(a => !OPCJE.includes(a) && a !== '--help' && a !== '-h');
    if (zle.length) console.error('Nieznana opcja: ' + zle.join(' ') + '\n');
    console.error('Użycie: node vjudge-scrape.js [--snapshot] [--sucho] [--zapas]   (opis na początku pliku)');
    process.exit(zle.length ? 2 : 0);
}
const SNAPSHOT = args.includes('--snapshot');
const SUCHO = args.includes('--sucho');
const ZAPAS = args.includes('--zapas');

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* Najmniejszy odstęp między kolejnymi zapytaniami do jednego serwera (ms): vjudge pytamy po kolei,
   mniej więcej raz na sekundę, żeby go nie zasypywać (całość trwa ok. 2 minut). */
const ODSTEP = { 'vjudge.net': 900, 'www.codechef.com': 300 };
const wolneOd = new Map();

async function naSwojaKolej(host) {
    const teraz = Date.now();
    const start = Math.max(teraz, wolneOd.get(host) || 0);
    wolneOd.set(host, start + (ODSTEP[host] || 0));
    if (start > teraz) await sleep(start - teraz);
}

/* GET z ponowieniami (strona albo JSON). Po 403/429 („zwolnij”) czeka dłużej, po innych błędach krócej. */
async function get(url, { json = false, tries = 4 } = {}) {
    const host = new URL(url).host;
    let last;
    for (let proba = 0; proba < tries; proba++) {
        let czekaj = 1500 * (proba + 1);
        try {
            await naSwojaKolej(host);
            const r = await fetch(url, {
                headers: {
                    'User-Agent': UA,
                    'Accept': 'application/json, text/html;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.9',
                },
                signal: AbortSignal.timeout(45000),
            });
            if (r.status === 403 || r.status === 429) {
                const ra = parseInt(r.headers.get('retry-after'), 10);
                czekaj = Number.isFinite(ra) && ra > 0 ? Math.min(ra, 120) * 1000 : 15000 * (proba + 1);
                const cf = r.headers.get('cf-mitigated');
                await r.body?.cancel();
                throw new Error('HTTP ' + r.status + (cf ? ' (cf-mitigated: ' + cf + ')' : ''));
            }
            if (!r.ok) throw new Error('HTTP ' + r.status);
            const body = await r.text();
            return json ? JSON.parse(body) : body;
        } catch (e) {
            last = e;
            if (proba + 1 < tries) {
                console.log('  ' + host + ': ' + e.message + ' — ponawiam za ' + Math.round(czekaj / 1000) + ' s');
                await sleep(czekaj);
            }
        }
    }
    throw new Error('nie udało się pobrać ' + url + ': ' + (last && last.message));
}

/* fn dla każdego elementu, najwyżej `naraz` jednocześnie; wyniki w kolejności wejścia.
   Po pierwszym błędzie pozostałe wątki nie biorą już nowych elementów. */
async function rownolegle(items, naraz, fn) {
    const out = new Array(items.length);
    let next = 0, blad = false;
    async function watek() {
        while (!blad && next < items.length) {
            const i = next++;
            try {
                out[i] = await fn(items[i], i);
            } catch (e) {
                blad = true;
                throw e;
            }
        }
    }
    await Promise.all(Array.from({ length: Math.min(naraz, items.length) }, watek));
    return out;
}

/* „2026-12-06T12:00:03+01:00” — czas polski z przesunięciem, czytelny w pliku i dla new Date(). */
function czasPL(d) {
    const f = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Warsaw', hourCycle: 'h23',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        timeZoneName: 'longOffset',
    });
    const p = Object.fromEntries(f.formatToParts(d).map(x => [x.type, x.value]));
    const off = (p.timeZoneName || '').replace('GMT', '') || '+00:00';
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${off}`;
}

/* &quot; &amp; &#39; &#x2F; … → znaki (jak html.unescape w Pythonie, w jednym przebiegu). */
function odEncji(s) {
    const NAZWY = { quot: '"', amp: '&', lt: '<', gt: '>', apos: "'", nbsp: ' ' };
    return s.replace(/&(#x[0-9a-f]+|#\d+|quot|amp|lt|gt|apos|nbsp);/gi, (all, e) => {
        const k = e.toLowerCase();
        if (k[0] !== '#') return NAZWY[k];
        const kod = k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
        return kod > 0 && kod <= 0x10ffff ? String.fromCodePoint(kod) : all;
    });
}

function poprzedniPlik() {
    try {
        return JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
    } catch (e) {
        return null;
    }
}

// ────────────────────────────── zestawy ──────────────────────────────

/* Id konkursów, zakresy ratingów i tematy zestawów z materialy.html. */
function czytajZestawy(src) {
    const tablica = nazwa => {
        const m = src.match(new RegExp('const ' + nazwa + ' = \\[([\\s\\S]*?)\\];'));
        return m ? [...m[1].matchAll(/'([^']*)'/g)].map(x => x[1]) : [];
    };
    const names = tablica('PSET_NAMES');
    const topics = tablica('PSET_TOPICS');

    const m = src.match(/const PSET_URLS = \{([\s\S]*?)\};/);
    if (!m) throw new Error('nie znalazłem PSET_URLS w materialy.html');
    const ids = [...m[1].matchAll(/(\d+):\s*'https:\/\/vjudge\.net\/contest\/(\d+)'/g)]
        .map(x => [+x[1], +x[2]])
        .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    return ids.map(([idx, contestId]) => {
        const range = names[idx] || '';
        const mm = range.match(/^\s*(\d+)\D+(\d+)/);
        return {
            idx, contestId, range,
            lo: mm ? +mm[1] : null,
            hi: mm ? +mm[2] : null,
            topic: topics[idx] || '',
        };
    });
}

/* Lista zadań (ze strony konkursu) + ranking (z API) jednego zestawu. */
async function pobierzZestaw(z) {
    const cid = z.contestId;
    const nazwa = 'zestaw ' + (z.idx + 1) + ' (#' + cid + ')';

    const page = await get('https://vjudge.net/contest/' + cid);
    const m = page.match(/<textarea[^>]*name="dataJson"[^>]*>([\s\S]*?)<\/textarea>/);
    if (!m) throw new Error(nazwa + ': na stronie vjudge nie ma listy zadań (konkurs prywatny albo zmienił się układ strony?)');
    const meta = JSON.parse(odEncji(m[1]));
    const problems = meta.problems || [];
    if (!problems.length) throw new Error(nazwa + ': pusta lista zadań na vjudge');

    const rank = await get('https://vjudge.net/contest/rank/single/' + cid, { json: true });
    if (!rank || typeof rank !== 'object' || Array.isArray(rank)) throw new Error(nazwa + ': dziwna odpowiedź rankingu vjudge');

    const out = Object.assign({}, z, {
        title: meta.title || rank.title || ('zestaw ' + (z.idx + 1)),
        problems: problems.map(p => ({ num: p.num, title: p.title || '', oj: p.oj })),
        managerName: meta.managerName || '',
        begin: rank.begin || meta.begin || 0,
        participants: rank.participants || {},
        submissions: rank.submissions || [],
    });
    console.log('  ' + nazwa.padEnd(20) + ' ' + String(out.problems.length).padStart(2) + ' zadań, '
        + String(Object.keys(out.participants).length).padStart(2) + ' uczestników, '
        + String(out.submissions.length).padStart(4) + ' zgłoszeń');
    return out;
}

// ────────────────────────── ratingi z CodeChef ──────────────────────────

/* Katalog zadań CodeChef z ratingami: kod → { name, rating, subs }. */
async function katalogCodeChef() {
    const kubelki = [];
    for (let lo = 0; lo <= 5000; lo += 100) kubelki.push(lo);

    const wiersze = await rownolegle(kubelki, 2, async lo => {
        const hi = lo + 99, zebrane = [];
        let off = 0;
        for (;;) {
            const d = await get('https://www.codechef.com/api/list/problems?limit=1000&offset=' + off
                              + '&start_rating=' + lo + '&end_rating=' + hi, { json: true });
            const rows = (d && d.data) || [];
            zebrane.push(...rows);
            off += rows.length;
            if (!rows.length || off >= (d.count || 0)) break;
        }
        return zebrane;
    });

    /* kolejność kubełków jak przy pobieraniu po kolei — remisy rozstrzygają się zawsze tak samo */
    const katalog = new Map();
    for (const rows of wiersze) {
        for (const r of rows) {
            katalog.set(r.code, {
                name: String(r.name || ''),
                rating: parseInt(r.difficulty_rating, 10),
                subs: parseInt(r.total_submissions, 10) || 0,
            });
        }
    }
    return katalog;
}

/* nazwa zadania (małymi literami) → kandydaci { rating, subs } */
function indeksRatingow(katalog) {
    const index = new Map();
    for (const [code, v] of katalog) {
        const k = v.name.trim().toLowerCase();
        if (!index.has(k)) index.set(k, []);
        index.get(k).push({ code, rating: v.rating, subs: v.subs });
    }
    return index;
}

const najpopularniejszy = arr => arr.reduce((a, b) => (b.subs > a.subs ? b : a));

/* Rating zadania po tytule. Przy powtarzających się nazwach wybiera wariant mieszczący się
   w zakresie ratingów zestawu (nazwy zestawów to właśnie zakresy typu 19–144), a przy remisie
   popularniejszy. */
function ocen(title, index, lo, hi) {
    const cands = index.get(String(title || '').trim().toLowerCase());
    if (!cands) return [null, 'brak'];
    if (cands.length === 1) return [cands[0].rating, 'ok'];
    if (lo != null) {
        const inside = cands.filter(c => lo - 1 <= c.rating && c.rating <= hi + 1);
        if (inside.length) return [najpopularniejszy(inside).rating, inside.length === 1 ? 'ok' : 'zakres'];
    }
    return [najpopularniejszy(cands).rating, 'zgadywane'];
}

/* Ratingi zadań każdego zestawu (tablica równoległa do listy zadań, null = bez ratingu). */
async function przypiszRatingi(dane, poprzedni) {
    const stats = { ok: 0, zakres: 0, zgadywane: 0, brak: 0 };
    let index = null;
    try {
        const katalog = await katalogCodeChef();
        if (katalog.size < 1000) throw new Error('podejrzanie mało zadań: ' + katalog.size);
        console.log('  CodeChef: ' + katalog.size + ' zadań z ratingiem');
        index = indeksRatingow(katalog);
    } catch (e) {
        console.log('  UWAGA: CodeChef niedostępny (' + e.message + ') — ratingi z poprzedniego vjudge-leaderboard.json');
    }

    const stare = new Map(((poprzedni && poprzedni.sets) || []).map(s => [s.contestId, s]));
    for (const p of dane) {
        if (index) {
            p.ratings = p.problems.map(prob => {
                const [rating, jak] = ocen(prob.title, index, p.lo, p.hi);
                stats[jak]++;
                return Number.isFinite(rating) ? rating : null;
            });
        } else {
            const s = stare.get(p.contestId);
            const ok = s && Array.isArray(s.ratings) && s.ratings.length === p.problems.length;
            if (!ok) console.log('  UWAGA: brak zapisanych ratingów dla zestawu ' + (p.idx + 1) + ' — jego zadania liczą się za 0 pkt');
            p.ratings = p.problems.map((prob, i) => (ok && Number.isFinite(s.ratings[i]) ? s.ratings[i] : null));
            p.ratings.forEach(r => stats[r == null ? 'brak' : 'ok']++);
        }
        p.points = p.ratings.reduce((a, r) => a + (r || 0), 0);
    }
    console.log('  ratingi zadań: ' + stats.ok + ' pewnych, ' + stats.zakres + ' po zakresie, '
        + stats.zgadywane + ' zgadywanych, ' + stats.brak + ' bez ratingu'
        + (index ? '' : ' (z poprzedniego pliku)'));
    return !!index;
}

// ─────────────────────────────── ranking ───────────────────────────────

function zbudujRanking(dane) {
    const users = new Map();
    const solvedKeys = new Set(), triedKeys = new Set();

    for (const p of dane) {
        for (const [uid, info] of Object.entries(p.participants)) {
            const id = String(uid);
            let u = users.get(id);
            if (!u) {
                u = {
                    uid: id,
                    name: info.nickname || info.name || ('user' + id),
                    login: info.name || '',
                    avatar: info.image || '',
                    points: 0,
                    solved: 0,
                    tried: 0,
                    attempts: 0,
                    best: 0,
                    perSet: {},
                    lastActive: 0,
                };
                users.set(id, u);
            }
            if (info.image) u.avatar = info.image;
        }

        for (const sub of p.submissions) {
            const u = users.get(String(sub[0]));
            if (!u) continue;
            const pid = sub[1];
            const accepted = sub[2] === 1;
            const offset = sub.length > 3 ? sub[3] : 0;

            u.attempts += 1;
            if (p.begin) u.lastActive = Math.max(u.lastActive, p.begin + offset * 1000);

            const key = u.uid + '|' + p.idx + '|' + pid;
            if (!triedKeys.has(key)) {
                triedKeys.add(key);
                u.tried += 1;
            }
            if (accepted && !solvedKeys.has(key)) {
                solvedKeys.add(key);
                const pts = p.ratings[pid] || 0;
                u.solved += 1;
                u.points += pts;
                u.best = Math.max(u.best, pts);
                u.perSet[String(p.idx)] = (u.perSet[String(p.idx)] || 0) + 1;
            }
        }
    }

    const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
    const ranked = [...users.values()]
        .filter(u => u.attempts > 0)
        .sort((a, b) => b.points - a.points || b.solved - a.solved || a.attempts - b.attempts
                     || cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    const managers = new Set(dane.map(p => p.managerName).filter(Boolean));
    for (const u of ranked) {
        u.setsTouched = Object.keys(u.perSet).length;
        u.isManager = managers.has(u.login) || managers.has(u.name);
    }
    return { ranked, managers };
}

/* JSON z wcięciem 1 (czytelne zmiany w gicie), ale tablice liczb w jednej linii. */
function doPliku(obj) {
    return JSON.stringify(obj, null, 1)
        .replace(/\[\n((?:\s*(?:-?\d+(?:\.\d+)?|null),?\n)+)\s*\]/g,
                 (all, inner) => '[' + inner.split(',').map(s => s.trim()).join(', ') + ']') + '\n';
}

/* Podmienia ranking wbudowany w materialy.html (między znacznikami LB_SNAPSHOT). */
function zapiszSnapshot(payload) {
    const src = fs.readFileSync(SRC_HTML, 'utf8');
    const i = src.indexOf(SNAP_START), j = src.indexOf(SNAP_END);
    if (i < 0 || j < 0 || j < i) {
        console.log('  UWAGA: brak znaczników snapshotu w materialy.html — pomijam');
        return false;
    }
    /* „<” zapisany kodem: nick z vjudge nie zamknie znacznika <script> ani nie otworzy komentarza;
       separatory wierszy (U+2028, U+2029) też, bo starsze przeglądarki nie znoszą ich w stringach */
    const ZNAKI = new RegExp('[<' + String.fromCharCode(0x2028, 0x2029) + ']', 'g');
    const UKOSNIK = String.fromCharCode(92);
    const blob = JSON.stringify(payload)
        .replace(ZNAKI, c => UKOSNIK + 'u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
    const nowy = src.slice(0, i) + SNAP_START + '\n    const LB_FALLBACK = ' + blob + ';\n    ' + src.slice(j);
    if (nowy === src) return false;
    fs.writeFileSync(SRC_HTML, nowy);
    return true;
}

async function main() {
    const t0 = Date.now();
    const poprzedni = poprzedniPlik();

    if (ZAPAS && poprzedni && poprzedni.generated) {
        const d = new Date(poprzedni.generated);
        if (!isNaN(d) && czasPL(d).slice(0, 10) === czasPL(new Date()).slice(0, 10)) {
            console.log('Ranking z dzisiaj już jest (' + poprzedni.generated + ') — nic nie robię.');
            return;
        }
    }

    const zestawy = czytajZestawy(fs.readFileSync(SRC_HTML, 'utf8'));
    if (!zestawy.length) throw new Error('w materialy.html nie ma żadnego zestawu (PSET_URLS)');
    console.log('Zestawy: ' + zestawy.length + ' (z materialy.html)');

    console.log('Pobieram wyniki z vjudge (po kolei, ok. 2 minut)…');
    const dane = await rownolegle(zestawy, 1, pobierzZestaw);

    console.log('Pobieram ratingi z CodeChef…');
    await przypiszRatingi(dane, poprzedni);

    const { ranked, managers } = zbudujRanking(dane);

    /* vjudge czasem oddaje pusty ranking — nie zamieniamy nim prawdziwego */
    const stareZaliczone = ((poprzedni && poprzedni.users) || []).filter(u => u.solved > 0).length;
    const noweZaliczone = ranked.filter(u => u.solved > 0).length;
    if (stareZaliczone > 0 && noweZaliczone === 0) {
        throw new Error('vjudge nie oddał nikogo z zaliczonym zadaniem, a poprzedni ranking miał '
            + stareZaliczone + ' takich osób — nie nadpisuję go');
    }

    const totalProblems = dane.reduce((a, p) => a + p.problems.length, 0);
    const totalPoints = dane.reduce((a, p) => a + p.points, 0);

    const out = {
        generated: czasPL(new Date()),
        source: 'vjudge.net + codechef.com',
        scoring: 'suma ratingow CodeChef za zadania zaliczone na Accepted',
        setCount: dane.length,
        totalProblems,
        totalPoints,
        managers: [...managers].sort(),
        sets: dane.map(p => ({
            idx: p.idx, contestId: p.contestId, title: p.title,
            range: p.range, topic: p.topic,
            problems: p.problems.length, points: p.points,
            ratings: p.ratings,
        })),
        users: ranked,
    };

    console.log('\nRanking (' + ranked.length + ' osób, ' + totalProblems + ' zadań, ' + totalPoints + ' pkt w puli):');
    ranked.slice(0, 15).forEach((u, i) => {
        console.log('  ' + String(i + 1).padStart(2) + '. ' + u.name.padEnd(22) + ' ' + String(u.points).padStart(6) + ' pkt  ('
            + String(u.solved).padStart(3) + ' zadań, ' + String(u.setsTouched).padStart(2) + ' zestawów, najtrudniejsze ' + u.best + ')');
    });

    if (SUCHO) {
        console.log('\n--sucho: niczego nie zapisuję. Gotowe w ' + Math.round((Date.now() - t0) / 1000) + ' s.');
        return;
    }

    fs.writeFileSync(OUT_JSON, doPliku(out));
    console.log('\nZapisano vjudge-leaderboard.json');

    if (SNAPSHOT) {
        const snap = {
            generated: out.generated,
            setCount: out.setCount,
            totalProblems,
            totalPoints,
            users: ranked.filter(u => u.solved > 0).map(u => ({
                name: u.name, login: u.login, avatar: u.avatar,
                points: u.points, solved: u.solved, best: u.best,
                attempts: u.attempts, setsTouched: u.setsTouched,
            })),
        };
        console.log('materialy.html: snapshot ' + (zapiszSnapshot(snap) ? 'odświeżony' : 'bez zmian'));
    }
    console.log('Gotowe w ' + Math.round((Date.now() - t0) / 1000) + ' s.');
}

main().catch(e => {
    console.error('\nBŁĄD: ' + (e && e.message ? e.message : e));
    process.exit(1);
});
