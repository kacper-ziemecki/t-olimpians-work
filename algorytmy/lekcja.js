/* Wspólny skrypt lekcji algorytmów (algorytmy/*.html): tło, odsłanianie sekcji i liczniki zaliczonych zadań. */
document.addEventListener('DOMContentLoaded', function () {

    /* ── PARTICLES ── */
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    let W, H, dots = [];
    function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', () => { resize(); spawnDots(); });
    function spawnDots() {
        dots = [];
        const count = Math.floor((W * H) / 18000);
        for (let i = 0; i < count; i++) {
            dots.push({ x: Math.random()*W, y: Math.random()*H, r: Math.random()*1.4+0.3, vx: (Math.random()-0.5)*0.3, vy: (Math.random()-0.5)*0.3, alpha: Math.random()*0.5+0.2 });
        }
    }
    spawnDots();
    const LINK_DIST = 120;
    function drawParticles() {
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < dots.length; i++) {
            const d = dots[i];
            d.x += d.vx; d.y += d.vy;
            if (d.x < 0) d.x = W; if (d.x > W) d.x = 0;
            if (d.y < 0) d.y = H; if (d.y > H) d.y = 0;
            ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI*2);
            ctx.fillStyle = `rgba(125,184,140,${d.alpha})`; ctx.fill();
            for (let j = i+1; j < dots.length; j++) {
                const d2 = dots[j];
                const dx = d.x-d2.x, dy = d.y-d2.y;
                const dist = Math.sqrt(dx*dx+dy*dy);
                if (dist < LINK_DIST) {
                    ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d2.x, d2.y);
                    ctx.strokeStyle = `rgba(90,158,108,${0.12*(1-dist/LINK_DIST)})`; ctx.lineWidth = 0.6; ctx.stroke();
                }
            }
        }
        requestAnimationFrame(drawParticles);
    }
    drawParticles();

    /* ── SCROLL REVEAL ── */
    const revealObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const parent = entry.target.closest('.part-cards, .tips-grid, .anatomy-grid');
                let delay = 0;
                if (parent) {
                    const all = parent.querySelectorAll('.reveal');
                    all.forEach((el, idx) => { if (el === entry.target) delay = idx * 100; });
                }
                setTimeout(() => entry.target.classList.add('visible'), delay);
                revealObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

});

/* Ćwiczenia i baza zadań: sprawdzarka (zadania-tematowe-app) zapisuje zaliczone zadania
   w localStorage pod kluczem tolimpians:solved — ta sama domena, więc lekcja może pokazać
   przy kartach ✓ i liczniki. Zadania otwierają się w nowej karcie, dlatego odświeżamy też
   po powrocie do lekcji (zdarzenia storage i visibilitychange). */
(function () {
    var KEY = 'tolimpians:solved';
    function wczytaj() {
        try {
            var arr = JSON.parse(localStorage.getItem(KEY) || '[]');
            return new Set(Array.isArray(arr) ? arr : []);
        } catch (e) { return new Set(); }
    }
    function licznik(el, ok, all) {
        if (!el) return;
        el.textContent = ok + ' / ' + all + ' zaliczonych';
        el.classList.toggle('wszystko', all > 0 && ok === all);
    }
    function odswiez() {
        var solved = wczytaj();
        document.querySelectorAll('.cw-karta[data-id]').forEach(function (a) {
            a.classList.toggle('is-solved', solved.has(a.getAttribute('data-id')));
        });
        document.querySelectorAll('[data-cwiczenia]').forEach(function (blok) {
            licznik(blok.querySelector('[data-postep]'),
                blok.querySelectorAll('.cw-karta.is-solved').length,
                blok.querySelectorAll('.cw-karta').length);
        });
        var baza = document.getElementById('baza');
        if (baza) {
            licznik(baza.querySelector('[data-baza-postep]'),
                baza.querySelectorAll('.cw-karta.is-solved').length,
                baza.querySelectorAll('.cw-karta').length);
        }
    }
    odswiez();
    window.addEventListener('storage', function (e) { if (e.key === KEY) odswiez(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) odswiez(); });
})();
