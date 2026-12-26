/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — składa film do górnej sekcji strony gościa (uruchamiane na komputerze, nie na stronie)

     node liga/hala-film.mjs szeroki|pion <część od 0> <ile części> <folder na wynik>

   Potrzebuje Chrome i ffmpeg. Bierze halę z przezroczystym ekranem (hala*.webp), tę samą halę oświetloną samym białym ekranem (hala*-ekran.webp)
   i filmik (tlo.mp4). Każdą klatkę składa jak na scenie: film na ekranie, do tego jego światło na ścianach i odbicie w mokrej podłodze.
   Potem dzieli obraz na dwie warstwy, które przeglądarka kładzie na sobie bez żadnych efektów:
     przod.png     nieruchoma, częściowo przezroczysta hala      → img/liga/hala-przod*.webp (ffmpeg -c:v libwebp -q:v 84)
     spodN.mkv     to, co zmienia się pod nią, bez strat          → img/liga/hala-film*.mp4 (części połączone przez ffmpeg -f concat)
   Kodowanie: -vf scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p -c:v libx264 -crf 30 -aq-mode 3
   Pierwsza klatka filmu to hala-film*.webp.
   ══════════════════════════════════════════════════════════════════ */
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import os from "node:os";
const [KTORY, CZ, N, TU] = process.argv.slice(2), ROOT = path.dirname(import.meta.dirname);
const FPS = 25, KLATEK = 1425, od = Math.floor(KLATEK * CZ / N), kon = Math.floor(KLATEK * (+CZ + 1) / N);
const srv = http.createServer((q, o) => { const p = decodeURIComponent(q.url.split("?")[0]); if(p === "/favicon.ico"){ o.writeHead(204); return o.end(); } if(p === "/"){ o.writeHead(200, { "content-type": "text/html" }); return o.end("<body></body>"); }
  const f = ROOT + p, st = fs.statSync(f), r = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ""), a = r ? +r[1] : 0, b = r && r[2] ? +r[2] : st.size - 1, t = { ".mp4": "video/mp4", ".webp": "image/webp", ".jpg": "image/jpeg" }[path.extname(f)];
  o.writeHead(r ? 206 : 200, { "content-type": t, "accept-ranges": "bytes", "content-length": b - a + 1, ...(r ? { "content-range": `bytes ${a}-${b}/${st.size}` } : {}) }); fs.createReadStream(f, { start: a, end: b }).pipe(o); });
await new Promise(r => srv.listen(0, "127.0.0.1", r));
const port = 20000 + Math.floor(Math.random() * 20000), prof = fs.mkdtempSync(path.join(os.tmpdir(), "flm-")), spij = ms => new Promise(r => setTimeout(r, ms));
const ch = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--mute-audio", "--no-first-run", "--force_high_performance_gpu", "--remote-debugging-port=" + port, "--user-data-dir=" + prof, "about:blank"], { stdio: "ignore" });
let v; for(let i = 0; i < 80 && !v; i++){ await spij(200); v = await fetch(`http://127.0.0.1:${port}/json/version`).then(r => r.json()).catch(() => null); }
const ws = new WebSocket(v.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const cz = new Map(); ws.onmessage = m => { m = JSON.parse(m.data); if(m.id) cz.get(m.id)(m.result || m); };
const cdp = (method, params = {}, sessionId) => new Promise(r => { cz.set(++id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });
const { targetId } = await cdp("Target.createTarget", { url: `http://127.0.0.1:${srv.address().port}/` }), { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true }); await spij(500);
const js = async e => { const r = await cdp("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true }, sessionId); if(r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
await js(`(async()=>{
  const S = ${KTORY === "pion" ? `{ W: 720, H: 1280, lw: 54, lh: 96, x: .0299, y: .1496, sz: .9402, wys: .2843, sala: "hala-tel.webp", ekran: "hala-tel-ekran.webp", oy: .546, owys: .284 }` : `{ W: 1920, H: 1080, lw: 96, lh: 54, x: .3104, y: .1752, sz: .5195, wys: .4964, sala: "hala.webp", ekran: "hala-ekran.webp", oy: .868, owys: .496 }`};
  const im = async n => { const i = new Image(); i.src = "/img/liga/" + n; await i.decode(); return i; }, pl = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const sala = await im(S.sala), ekran = await im(S.ekran), film = document.createElement("video"); film.muted = true; film.preload = "auto"; film.src = "/img/liga/tlo.mp4"; await new Promise(r => film.oncanplaythrough = r);
  const C = pl(S.W, S.H), g = C.getContext("2d", { willReadFrequently: true }), maly = pl(6, 4), mg = maly.getContext("2d"), L = pl(S.lw, S.lh), lg = L.getContext("2d"), G = pl(S.W, S.H), gg = G.getContext("2d");

  const P0 = pl(S.W, S.H), pg = P0.getContext("2d", { willReadFrequently: true }); pg.drawImage(sala, 0, 0, S.W, S.H);
  const D = pg.getImageData(0, 0, S.W, S.H).data, n = S.W * S.H, P = new Float32Array(n * 3), A = new Float32Array(n), M = new Float32Array(n);
  for(let i = 0; i < n; i++){ const a = D[i * 4 + 3] / 255; A[i] = a; for(let c = 0; c < 3; c++){ const v = D[i * 4 + c] / 255 * a; P[i * 3 + c] = v; if(v > M[i]) M[i] = v; } }
  /* alfa: gładka górna granica jasności hali (największa wartość w okolicy, potem rozmycie), bo gładka dobrze się kompresuje */
  const R = 7, os = (we, f, krok, dl, ile) => { const o = new Float32Array(n); for(let k = 0; k < ile; k++) for(let j = 0; j < dl; j++){ const b = krok === 1 ? k * S.W : k, x = b + j * krok; o[x] = f(we, b, j, krok, dl); } return o; };
  const naj = (w, b, j, k, dl) => { let m = 0; for(let q = Math.max(0, j - R); q <= Math.min(dl - 1, j + R); q++) if(w[b + q * k] > m) m = w[b + q * k]; return m; };
  const sr = (w, b, j, k, dl) => { let m = 0, c = 0; for(let q = Math.max(0, j - R); q <= Math.min(dl - 1, j + R); q++){ m += w[b + q * k]; c++; } return m / c; };
  let G0 = M; for(const f of [naj, sr]){ G0 = os(G0, f, 1, S.W, S.H); G0 = os(G0, f, S.W, S.H, S.W); }
  for(let i = 0; i < n; i++) G0[i] = Math.min(A[i], Math.max(M[i], Math.ceil(Math.min(1, G0[i] + .004) * 255) / 255));
  window.przod = async () => { const im = new ImageData(S.W, S.H); for(let i = 0; i < n; i++){ const a = G0[i]; for(let c = 0; c < 3; c++) im.data[i * 4 + c] = a ? Math.round(P[i * 3 + c] / a * 255) : 0; im.data[i * 4 + 3] = Math.round(a * 255); }
    pg.clearRect(0, 0, S.W, S.H); pg.putImageData(im, 0, 0); return P0.toDataURL("image/png").split(",")[1]; };
  window.klatka = async i => {
    await new Promise(r => { film.onseeked = r; film.currentTime = (i + .5) / ${FPS}; });
    /* film na ekranie: object-fit:cover i filtr jak w hala.css */
    const bx = S.W * (S.x - .004), by = S.H * (S.y - .004), bw = S.W * (S.sz + .008), bh = S.H * (S.wys + .008), k = Math.max(bw / film.videoWidth, bh / film.videoHeight), sw = bw / k, sh = bh / k;
    g.globalCompositeOperation = "source-over"; g.fillStyle = "#050607"; g.fillRect(0, 0, S.W, S.H);
    g.filter = "brightness(2.15) contrast(1.18) saturate(.55)"; g.drawImage(film, (film.videoWidth - sw) / 2, (film.videoHeight - sh) / 2, sw, sh, bx, by, bw, bh); g.filter = "none";
    g.drawImage(sala, 0, 0, S.W, S.H);
    /* światło: średni kolor klatki i odbicie w podłodze, jak w swiatlo() z hala.js */
    mg.drawImage(film, 0, 0, 6, 4); lg.imageSmoothingQuality = "high"; lg.drawImage(maly, -S.lw * .1, -S.lh * .1, S.lw * 1.2, S.lh * 1.2);
    lg.save(); lg.translate(0, (S.oy * 2 + S.owys) * S.lh); lg.scale(1, -1); lg.drawImage(film, S.x * S.lw, S.oy * S.lh, S.sz * S.lw, S.owys * S.lh); lg.restore();
    gg.globalCompositeOperation = "source-over"; gg.filter = "none"; gg.drawImage(ekran, 0, 0, S.W, S.H); gg.globalCompositeOperation = "multiply"; gg.filter = "brightness(3.1) saturate(.75)"; gg.imageSmoothingQuality = "high"; gg.drawImage(L, 0, 0, S.W, S.H);
    g.globalCompositeOperation = "screen"; g.drawImage(G, 0, 0);
    { const im = g.getImageData(0, 0, S.W, S.H), d = im.data; for(let q = 0; q < n; q++){ const w = 1 - G0[q]; for(let c = 0; c < 3; c++) d[q * 4 + c] = w < .02 ? 0 : (d[q * 4 + c] - P[q * 3 + c] * 255) / w; } g.putImageData(im, 0, 0); }
    const b = await new Promise(r => C.toBlob(r, "image/jpeg", .97)), u = new Uint8Array(await b.arrayBuffer()); let s = ""; for(let j = 0; j < u.length; j += 32768) s += String.fromCharCode.apply(null, u.subarray(j, j + 32768)); return btoa(s);
  };
})()`);
if(CZ === "0") fs.writeFileSync(`${TU}/${KTORY}-przod.png`, Buffer.from(await js("przod()"), "base64"));
{
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-qp", "8", "-preset", "ultrafast", "-pix_fmt", "yuv444p", `${TU}/${KTORY}-spod${CZ}.mkv`], { stdio: ["pipe", "inherit", "inherit"] });
  const t = Date.now(); for(let i = od; i < kon; i++){ const b = Buffer.from(await js(`klatka(${i})`), "base64"); if(!ff.stdin.write(b)) await new Promise(r => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await new Promise(r => ff.on("exit", r)); console.log(KTORY, CZ, kon - od, "klatek", ((Date.now() - t) / 1000).toFixed(0) + " s");
}
await cdp("Browser.close"); srv.close(); setTimeout(() => { try{ fs.rmSync(prof, { recursive: true, force: true }); }catch{} process.exit(0); }, 400);
