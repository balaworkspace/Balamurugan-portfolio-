// Mark that JS is running so reveal animations only hide content when they can show it again
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    const header    = document.getElementById('header');
    const navbar    = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks  = navbar.querySelectorAll('a');

    // ===== Mobile menu =====
    const setMenu = (open) => {
        navbar.classList.toggle('open', open);
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        navToggle.innerHTML = open ? "<i class='bx bx-x'></i>" : "<i class='bx bx-menu'></i>";
    };
    navToggle.addEventListener('click', () => setMenu(!navbar.classList.contains('open')));
    navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

    // ===== Header border on scroll + active nav link =====
    const sections = [...document.querySelectorAll('main section[id]')];
    const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 10);

        let current = '';
        sections.forEach(section => {
            if (window.scrollY >= section.offsetTop - 160) current = section.id;
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ===== Reveal on scroll =====
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('visible'));
    }

    // ===== Footer year =====
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    // ===== Contact form (opens the visitor's email app, pre-filled) =====
    const form   = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    const EMAIL  = 'balaworkspace1@gmail.com';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const setError = (id, message) => {
        const field = document.getElementById(id).closest('.field');
        field.classList.add('error');
        const err = document.createElement('span');
        err.className = 'field-error';
        err.textContent = message;
        field.appendChild(err);
    };
    const clearErrors = () => {
        form.querySelectorAll('.field-error').forEach(el => el.remove());
        form.querySelectorAll('.field.error').forEach(el => el.classList.remove('error'));
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const data = Object.fromEntries(new FormData(form));
        Object.keys(data).forEach(k => data[k] = data[k].trim());

        let valid = true;
        if (data.name.length < 2)              { setError('name', 'Please enter your name.'); valid = false; }
        if (!emailPattern.test(data.email))    { setError('email', 'Please enter a valid email address.'); valid = false; }
        if (!data.subject)                     { setError('subject', 'Please add a subject.'); valid = false; }
        if (data.message.length < 10)          { setError('message', 'Please write at least 10 characters.'); valid = false; }
        if (!valid) return;

        const body = `${data.message}\n\n— ${data.name} (${data.email})`;
        window.location.href =
            `mailto:${EMAIL}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;

        status.textContent = 'Your email app should open with the message ready to send.';
        status.classList.add('success');
    });

    form.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('input', () => {
            const field = input.closest('.field');
            field.classList.remove('error');
            field.querySelector('.field-error')?.remove();
        });
    });
});
