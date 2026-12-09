//
// Scripts – v2
//
window.addEventListener('DOMContentLoaded', () => {
    // Navbar background on scroll
    const nav = document.getElementById('mainNav');
    const onScroll = () => nav && nav.classList.toggle('navbar-shrink', window.scrollY > 10);
    onScroll();
    document.addEventListener('scroll', onScroll, { passive: true });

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

    // Reveal sections on scroll
    const items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
            });
        }, { threshold: 0.08 });
        items.forEach(el => io.observe(el));
    } else {
        items.forEach(el => el.classList.add('is-visible'));
    }

    // Footer year
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
});
