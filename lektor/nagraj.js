#!/usr/bin/env node
/* Nagrania lektora AI — głos z ElevenLabs zamiast syntezy mowy przeglądarki (lektor/format.md, 9.3).
   Dzieli lekcje na zdania dokładnie tak jak odtwarzacz (te same funkcje z lektor.js), nagrywa brakujące
   i zapisuje je obok lekcji: lektor/nagrania/<strona>/<lekcja>.json (spis) i <lekcja>/<klucz>.mp3.

     node lektor/nagraj.js                   nagrywa to, czego brakuje (strony z "glos.nagrania" w manifeście)
     node lektor/nagraj.js --lekcja=int,cin  tylko te lekcje
     node lektor/nagraj.js --sucho           tylko liczy, co trzeba nagrać (nic nie wydaje, klucz niepotrzebny)
     node lektor/nagraj.js --sprzataj        do tego usuwa pliki mp3, których nie używa już żadne zdanie

   Klucz API: zmienna ELEVENLABS_API_KEY albo plik .claude/elevenlabs-klucz.txt (folder .claude/ jest poza gitem).
   Głos, model i ustawienia: lektor/nagrania/glos.json — ich zmiana oznacza nowe nagrania wszystkich zdań. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

const KORZEN = path.resolve(__dirname, '..');
const API = 'https://api.elevenlabs.io';
const FORMAT = 'lektor-nagrania/1';
const ARG = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--([^=]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true]; }));
const NARAZ = Math.max(1, Math.min(8, +ARG.naraz || 4));     // tyle nagrań jednocześnie (plan Creator pozwala na 5)

const czekaj = ms => new Promise(r => setTimeout(r, ms));
const zegar = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const skrot = (s, n = 60) => (s.length > n ? s.slice(0, n) + '…' : s);

// funkcje odtwarzacza: lektor.js uruchomiony bez strony przekazuje je przez globalThis.__lektorNode
function odtwarzacz() {
    let api = null;
    const kontekst = vm.createContext({
        console, performance,
        document: { currentScript: null, readyState: 'complete', addEventListener() {} },
        window: {},
        __lektorNode: x => { api = x; },
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, 'lektor.js'), 'utf8'), kontekst, { filename: 'lektor/lektor.js' });
    if (!api) throw new Error('lektor.js nie przekazał funkcji (__lektorNode)');
    return api;
}

function kluczApi() {
    if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
    const plik = path.join(KORZEN, '.claude', 'elevenlabs-klucz.txt');
    if (fs.existsSync(plik)) return fs.readFileSync(plik, 'utf8').replace(/^﻿/, '').trim();
    throw new Error('brak klucza API: ustaw ELEVENLABS_API_KEY albo zapisz klucz w .claude/elevenlabs-klucz.txt');
}

// Co lektor powie w lekcji: zdania z osi czasu (z sąsiednimi zdaniami, żeby intonacja płynęła między nagraniami)
// i teksty pytań (pytanie, „dobrze”, „źle” — mówione poza osią czasu).
function teksty(L, manifest, dane) {
    const sl = L.utworzSlownik(manifest.wymowa, dane.wymowa);
    const lista = [], juz = new Set();
    const dodaj = (mowa, przed, za) => { if (mowa && !juz.has(mowa)) { juz.add(mowa); lista.push({ mowa, przed, za }); } };
    let ciag = [];   // zdania mówione jednym ciągiem (bez ciszy i zatrzymania pomiędzy)
    const domknij = () => { ciag.forEach((m, i) => dodaj(m, ciag[i - 1] || '', ciag[i + 1] || '')); ciag = []; };
    for (const u of L.zbudujOs(dane, sl)) {
        if (u.typ === 'zdanie') { ciag.push(u.mowa); continue; }
        if (u.typ === 'akcja') continue;
        domknij();
        if (u.typ === 'stop' && u.akcja.pytanie !== undefined)
            for (const x of [u.akcja.pytanie, u.akcja.dobrze, u.akcja.zle]) if (x) dodaj(L.przetworz(String(x), sl).mowa, '', '');
    }
    domknij();
    return lista;
}

const kluczNagrania = (cfg, mowa) => crypto.createHash('sha1').update(JSON.stringify([cfg.glosId, cfg.model, cfg.format, cfg.ustawienia, mowa])).digest('hex').slice(0, 12);

// długość pliku mp3 z nagłówków ramek (bez ramki Xing/Info, która nie niesie dźwięku)
function czasMp3(b) {
    let i = 0;
    if (b.length > 10 && b.toString('latin1', 0, 3) === 'ID3') i = 10 + ((b[6] & 0x7f) << 21 | (b[7] & 0x7f) << 14 | (b[8] & 0x7f) << 7 | (b[9] & 0x7f));
    const KBPS1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], KBPS2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
    const HZ = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
    let probki = 0, hz = 0, ramki = 0;
    while (i + 4 <= b.length) {
        if (b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) { i++; continue; }
        const wer = (b[i + 1] >> 3) & 3, warstwa = (b[i + 1] >> 1) & 3, bi = b[i + 2] >> 4, si = (b[i + 2] >> 2) & 3, pad = (b[i + 2] >> 1) & 1;
        if (wer === 1 || warstwa !== 1 || bi === 0 || bi === 15 || si === 3) { i++; continue; }
        const m1 = wer === 3, f = HZ[wer][si], dl = Math.floor((m1 ? 144 : 72) * (m1 ? KBPS1 : KBPS2)[bi] * 1000 / f) + pad;
        if (!ramki++ && /Xing|Info/.test(b.toString('latin1', i + 4, Math.min(b.length, i + 64)))) { i += dl; continue; }
        probki += m1 ? 1152 : 576;
        hz = f;
        i += dl;
    }
    return hz ? probki / hz : 0;
}

// początki słów: [miejsce w tekście, sekunda nagrania] — odtwarzacz odpala akcję, gdy lektor dochodzi do jej słowa
function startySlow(mowa, al) {
    const st = al && al.character_start_times_seconds;
    if (!st || !st.length) return [];
    const zgodne = al.characters.join('') === mowa;
    if (!zgodne) console.warn(`\n  ! czasy znaków nie pasują do tekstu, przybliżam: „${skrot(mowa)}”`);
    const czas = i => st[zgodne ? i : Math.min(st.length - 1, Math.round(i * st.length / mowa.length))];
    const out = [];
    for (let i = 0; i < mowa.length; i++) if (/\S/.test(mowa[i]) && (i === 0 || /\s/.test(mowa[i - 1]))) out.push([i, Math.round(czas(i) * 1000) / 1000]);
    return out;
}

async function nagraj(cfg, klucz, t) {
    const cialo = { text: t.mowa, model_id: cfg.model, voice_settings: cfg.ustawienia };
    if (t.przed) cialo.previous_text = t.przed;
    if (t.za) cialo.next_text = t.za;
    const url = `${API}/v1/text-to-speech/${encodeURIComponent(cfg.glosId)}/with-timestamps?output_format=${encodeURIComponent(cfg.format)}`;
    for (let proba = 1; ; proba++) {
        let r, j;
        try {
            r = await fetch(url, { method: 'POST', headers: { 'xi-api-key': klucz, 'Content-Type': 'application/json' }, body: JSON.stringify(cialo) });
            j = await r.json().catch(() => ({}));
        } catch (e) {
            if (proba < 5) { await czekaj(1500 * proba); continue; }
            throw e;
        }
        if (r.ok && j.audio_base64) return { audio: Buffer.from(j.audio_base64, 'base64'), al: j.alignment, koszt: +r.headers.get('character-cost') || 0 };
        const st = (j && j.detail && j.detail.status) || '';
        if (((r.status === 429 && st !== 'quota_exceeded') || r.status >= 500) && proba < 6) { await czekaj(1000 * 2 ** proba); continue; }
        throw new Error(`HTTP ${r.status} ${st}: ${JSON.stringify((j && j.detail) || j).slice(0, 300)}`);
    }
}

async function konto(klucz) {
    try {
        const r = await fetch(`${API}/v1/user/subscription`, { headers: { 'xi-api-key': klucz } });
        if (!r.ok) return null;
        const j = await r.json();
        return { plan: j.tier, zuzyte: j.character_count, limit: j.character_limit };
    } catch (e) { return null; }
}

// spis nagrań lekcji: jedno zdanie w linii (czytelne zmiany w gicie), w kolejności lekcji
function zapiszSpis(p, cfg) {
    const linie = p.lista.filter(t => t.gotowe).map(t => '    ' + JSON.stringify(t.mowa) + ': ' + JSON.stringify(t.gotowe));
    fs.mkdirSync(path.dirname(p.plikSpisu), { recursive: true });
    fs.writeFileSync(p.plikSpisu, `{\n  "format": "${FORMAT}",\n  "glos": ${JSON.stringify(cfg.nazwa)},\n  "model": ${JSON.stringify(cfg.model)},\n  "nagrania": {\n${linie.join(',\n')}\n  }\n}\n`);
}

async function main() {
    const L = odtwarzacz();
    const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'nagrania', 'glos.json'), 'utf8'));
    const tylko = typeof ARG.lekcja === 'string' ? new Set(ARG.lekcja.split(',').map(s => s.trim()).filter(Boolean)) : null;
    const prace = [];
    for (const f of fs.readdirSync(path.join(__dirname, 'skrypty')).filter(f => f.endsWith('.json'))) {
        const mp = path.join(__dirname, 'skrypty', f), man = JSON.parse(fs.readFileSync(mp, 'utf8'));
        if (!man.glos || !man.glos.nagrania) continue;
        const folder = path.resolve(path.dirname(mp), man.glos.nagrania);
        for (const w of man.lekcje || []) {
            if (!w || !w.id || !w.plik || (tylko && !tylko.has(w.id))) continue;
            const dane = JSON.parse(fs.readFileSync(path.resolve(path.dirname(mp), w.plik), 'utf8'));
            const plikSpisu = path.join(folder, w.id + '.json');
            let stare = {};
            try { const s = JSON.parse(fs.readFileSync(plikSpisu, 'utf8')); if (s.format === FORMAT && s.nagrania) stare = s.nagrania; } catch (e) { /* jeszcze nie ma */ }
            const lista = teksty(L, man, dane).map(t => {
                const plik = w.id + '/' + kluczNagrania(cfg, t.mowa) + '.mp3', st = stare[t.mowa];
                return Object.assign(t, { plik, gotowe: st && st.plik === plik && fs.existsSync(path.join(folder, plik)) ? st : null });
            });
            prace.push({ id: w.id, folder, plikSpisu, lista });
        }
    }
    if (tylko) for (const id of tylko) if (!prace.some(p => p.id === id)) console.warn(`! nie ma lekcji „${id}” na stronach z nagraniami`);
    let ile = 0, znakow = 0;
    for (const p of prace) {
        const brak = p.lista.filter(t => !t.gotowe), zn = brak.reduce((s, t) => s + t.mowa.length, 0);
        ile += brak.length;
        znakow += zn;
        console.log(`${p.id.padEnd(12)} ${String(p.lista.length).padStart(4)} tekstów · do nagrania ${String(brak.length).padStart(4)} (${zn} znaków)`);
    }
    console.log(`Do nagrania: ${ile} tekstów, ${znakow} znaków (ElevenLabs liczy najwyżej 1 kredyt za znak).`);
    if (ARG.sucho) return;

    const klucz = ile ? kluczApi() : null;
    if (klucz) {
        const k = await konto(klucz);
        if (k) {
            console.log(`Konto: plan ${k.plan}, zużyte ${k.zuzyte} z ${k.limit} kredytów.`);
            if (k.limit - k.zuzyte < znakow && !ARG.mimo) throw new Error(`może zabraknąć kredytów (zostało ${k.limit - k.zuzyte}, tekst ma ${znakow} znaków) — --mimo nagrywa mimo to`);
        }
    }
    let nagrane = 0, wydane = 0, bledy = 0, usuniete = 0, stop = false;
    for (const p of prace) {
        const brak = p.lista.filter(t => !t.gotowe);
        if (brak.length) fs.mkdirSync(path.join(p.folder, p.id), { recursive: true });
        let i = 0, zrobione = 0;
        const pracownik = async () => {
            while (i < brak.length && !stop) {
                const t = brak[i++];
                try {
                    const n = await nagraj(cfg, klucz, t);
                    fs.writeFileSync(path.join(p.folder, t.plik), n.audio);
                    t.gotowe = { plik: t.plik, d: Math.round(czasMp3(n.audio) * 1000) / 1000, s: startySlow(t.mowa, n.al) };
                    nagrane++;
                    wydane += n.koszt;
                    zapiszSpis(p, cfg);           // po każdym nagraniu: przerwane nagrywanie nie traci tego, co już jest
                    if (++zrobione % 10 === 0 || zrobione === brak.length) console.log(`  ${p.id}: ${zrobione}/${brak.length}`);
                } catch (e) {
                    bledy++;
                    console.error(`  ✗ ${p.id}: „${skrot(t.mowa)}” — ${e.message}`);
                    if (/quota_exceeded|missing_permissions|invalid_api_key|voice_not_found|unauthorized/.test(e.message)) stop = true;
                }
            }
        };
        await Promise.all(Array.from({ length: Math.min(NARAZ, brak.length) }, pracownik));
        zapiszSpis(p, cfg);
        if (ARG.sprzataj) {
            const uzywane = new Set(p.lista.map(t => path.basename(t.plik))), kat = path.join(p.folder, p.id);
            for (const f of fs.existsSync(kat) ? fs.readdirSync(kat) : []) if (f.endsWith('.mp3') && !uzywane.has(f)) { fs.unlinkSync(path.join(kat, f)); usuniete++; }
        }
        const czas = p.lista.reduce((s, t) => s + (t.gotowe ? t.gotowe.d : 0), 0), braki = p.lista.filter(t => !t.gotowe).length;
        console.log(`${p.id.padEnd(12)} gotowe: ${p.lista.length - braki}/${p.lista.length} nagrań, ${zegar(czas)} mowy${braki ? ` — BRAKUJE ${braki}` : ''}`);
        if (stop) break;
    }
    console.log(`Nagrane: ${nagrane}, kredyty: ${wydane}, błędy: ${bledy}${ARG.sprzataj ? `, usunięte stare pliki: ${usuniete}` : ''}.`);
    if (bledy) process.exitCode = 1;
}

main().catch(e => { console.error('✗', e.message); process.exitCode = 1; });
