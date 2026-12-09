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
