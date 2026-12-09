//
// Scripts – v2
//
window.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;

    // Navbar background on scroll
    const nav = document.getElementById('mainNav');

    // Scroll-driven effects: navbar, top progress bar, timeline line
    const timeline = document.querySelector('.timeline');
    const onScroll = () => {
        const y = window.scrollY;
        if (nav) nav.classList.toggle('navbar-shrink', y > 10);

        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty('--scroll', max > 0 ? (y / max).toFixed(4) : 0);

        if (timeline) {
            const r = timeline.getBoundingClientRect();
            const p = (window.innerHeight * 0.6 - r.top) / r.height;
            timeline.style.setProperty('--tl-progress', Math.min(1, Math.max(0, p)).toFixed(4));
        }
    };
    onScroll();
    document.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    // Highlight the active section in the nav
    if (nav && window.bootstrap) {
        new bootstrap.ScrollSpy(document.body, { target: '#mainNav', rootMargin: '0px 0px -40%' });
    }

    // Close mobile menu after clicking a link
    const toggler = document.querySelector('.navbar-toggler');
    document.querySelectorAll('#navLinks .nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (toggler && window.getComputedStyle(toggler).display !== 'none') toggler.click();
        });
    });

    // Stagger siblings inside each group (timeline items, project cards, certs)
    document.querySelectorAll('.timeline, .projects, .grid-4').forEach(group => {
        group.querySelectorAll(':scope > .reveal').forEach((el, i) => el.style.setProperty('--d', (i * 0.09) + 's'));
    });

    // Reveal on scroll
    const items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
        items.forEach(el => io.observe(el));
    } else {
        items.forEach(el => el.classList.add('is-visible'));
    }

    // Count-up for the stats
    const counters = document.querySelectorAll('.stat-value[data-count]');
    const countUp = el => {
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        if (isNaN(target) || reduceMotion) return;
        const start = performance.now(), dur = 1200;
        const tick = now => {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (t < 1) requestAnimationFrame(tick);
        };
        el.textContent = '0' + suffix;
        setTimeout(() => requestAnimationFrame(tick), 500);
    };
    counters.forEach(countUp);

    // Cursor spotlight on project cards
    document.querySelectorAll('.card-x').forEach(card => {
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    // Footer year
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
});

//
// Animated background: drifting node network that reacts to the cursor.
// Pauses when the tab is hidden; disabled for prefers-reduced-motion.
//
(function () {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const COLORS = ['94,234,212', '129,140,248', '56,189,248'];
    const LINK = 140, MOUSE_R = 180;
    let w, h, nodes = [], mouse = { x: -9999, y: -9999 }, raf = null, t = 0;

    function resize() {
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = w * DPR; canvas.height = h * DPR;
        canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        const count = Math.round(Math.min(90, (w * h) / 16000));
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.6 + 0.8,
            c: COLORS[Math.floor(Math.random() * COLORS.length)],
            phase: Math.random() * Math.PI * 2
        }));
    }

    function frame() {
        t += 0.016;
        ctx.clearRect(0, 0, w, h);

        for (const n of nodes) {
            // cursor: gentle repulsion
            const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
            if (d < MOUSE_R && d > 0) {
                const f = (1 - d / MOUSE_R) * 0.6;
                n.x += (dx / d) * f; n.y += (dy / d) * f;
            }
            n.x += n.vx; n.y += n.vy;
            if (n.x < -20) n.x = w + 20; if (n.x > w + 20) n.x = -20;
            if (n.y < -20) n.y = h + 20; if (n.y > h + 20) n.y = -20;
        }

        // links
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
                if (d2 < LINK * LINK) {
                    const o = (1 - Math.sqrt(d2) / LINK) * 0.22;
                    ctx.strokeStyle = `rgba(${a.c},${o})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
            // link to cursor
            const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
            if (md < MOUSE_R) {
                ctx.strokeStyle = `rgba(94,234,212,${(1 - md / MOUSE_R) * 0.45})`;
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
            }
        }

        // nodes (twinkle)
        for (const n of nodes) {
            const glow = 0.55 + Math.sin(t * 1.5 + n.phase) * 0.35;
            ctx.fillStyle = `rgba(${n.c},${glow})`;
            ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
        }
        raf = requestAnimationFrame(frame);
    }

    function start() { if (!raf) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

    resize();
    start();
})();
