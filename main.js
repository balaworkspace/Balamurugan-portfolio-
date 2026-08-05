// ===== TYPED.JS — Hero typing animation =====
var typed = new Typed(".text", {
    strings: [
        "Full Stack Developer",
        "Software Engineer",
        "Python Developer",
        "ML Enthusiast"
    ],
    typeSpeed: 90,
    backSpeed: 60,
    backDelay: 1500,
    loop: true
});

// ===== SMOOTH SCROLLING =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ===== ACTIVE NAV HIGHLIGHT =====
window.addEventListener('scroll', () => {
    const sections  = document.querySelectorAll('section[id]');
    const navLinks  = document.querySelectorAll('.navbar a');
    let current = '';

    sections.forEach(section => {
        if (scrollY >= section.offsetTop - 220) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        // nav links point to #home, #projects etc — map #projects to section id "projects"
        const href = link.getAttribute('href').slice(1);
        if (href === current) {
            link.classList.add('active');
        }
    });
});

// ===== INTERSECTION OBSERVER OPTIONS =====
const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px 0px -50px 0px'
};

// ===== SKILLS OBSERVER =====
const skillsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const progressBars = entry.target.querySelectorAll('.progress-line');
            progressBars.forEach((bar, index) => {
                setTimeout(() => bar.classList.add('animate'), index * 250);
            });

            const radialPaths = entry.target.querySelectorAll('.path');
            radialPaths.forEach(bar => {
                bar.style.animationPlayState = 'running';
            });
        }
    });
}, observerOptions);

// ===== PROJECTS OBSERVER =====
const projectsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const cards = entry.target.querySelectorAll('.project-card');
            cards.forEach((card, index) => {
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, index * 200);
            });
        }
    });
}, observerOptions);

// ===== TIMELINE OBSERVER =====
const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const items = entry.target.querySelectorAll('.timeline-item, .cert-item');
            items.forEach((item, index) => {
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateX(0)';
                }, index * 120);
            });
        }
    });
}, observerOptions);

// ===== CONTACT OBSERVER =====
const contactObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const contactItems = entry.target.querySelectorAll('.contact-item');
            contactItems.forEach((item, index) => {
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateX(0)';
                }, index * 200);
            });

            const socialSection = entry.target.querySelector('.contact-social');
            if (socialSection) {
                setTimeout(() => {
                    socialSection.style.opacity = '1';
                    socialSection.style.transform = 'translateX(0)';
                }, 800);
            }

            const contactForm = entry.target.querySelector('.contact-form');
            if (contactForm) {
                setTimeout(() => {
                    contactForm.style.opacity = '1';
                    contactForm.style.transform = 'translateX(0)';
                }, 300);
            }
        }
    });
}, observerOptions);

// ===== DOM READY — INIT ALL OBSERVERS =====
document.addEventListener('DOMContentLoaded', function () {

    // Skills
    const skillsSection = document.querySelector('#skills');
    if (skillsSection) {
        skillsObserver.observe(skillsSection);
        // Pause radial animations until in view
        skillsSection.querySelectorAll('.path').forEach(p => {
            p.style.animationPlayState = 'paused';
        });
    }

    // Projects
    const projectsSection = document.querySelector('#projects');
    if (projectsSection) {
        projectsObserver.observe(projectsSection);
        projectsSection.querySelectorAll('.project-card').forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(50px)';
            card.style.transition = 'all 0.6s ease';
        });
    }

    // Experience / Timeline
    const experienceSection = document.querySelector('#experience');
    if (experienceSection) {
        timelineObserver.observe(experienceSection);
        experienceSection.querySelectorAll('.timeline-item, .cert-item').forEach(item => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-30px)';
            item.style.transition = 'all 0.5s ease';
        });
    }

    // Contact
    const contactSection = document.querySelector('#contact');
    if (contactSection) {
        contactObserver.observe(contactSection);
        contactSection.querySelectorAll('.contact-item, .contact-social, .contact-form').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = el.classList.contains('contact-form') ? 'translateX(50px)' : 'translateX(-50px)';
            el.style.transition = 'all 0.8s ease';
        });
    }

    // Lazy image loading fade-in
    document.querySelectorAll('img').forEach(img => {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.5s ease';
        if (img.complete) {
            img.style.opacity = '1';
        } else {
            img.addEventListener('load', function () { this.style.opacity = '1'; });
        }
    });

    // Contact form init
    initContactForm();
});

// ===== CONTACT FORM =====
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    const formStatus = document.getElementById('formStatus');
    const submitBtn  = contactForm.querySelector('.submit-btn');

    const validation = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^[\+]?[1-9][\d]{0,15}$/,
        name:  /^[a-zA-Z\s]{2,40}$/
    };

    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const formData = new FormData(contactForm);
        const data     = Object.fromEntries(formData);

        if (!validateForm(data)) return;

        showLoading(true);
        try {
            await simulateFormSubmission(data);
            showStatus('success', "✅ Message sent! I'll get back to you soon.");
            contactForm.reset();
        } catch {
            showStatus('error', '❌ Something went wrong. Please try again or email me directly.');
        } finally {
            showLoading(false);
        }
    });

    function validateForm(data) {
        let valid = true;
        clearErrors();

        if (!data.firstName?.trim() || !validation.name.test(data.firstName.trim())) {
            showFieldError('firstName', 'Please enter a valid first name'); valid = false;
        }
        if (!data.lastName?.trim() || !validation.name.test(data.lastName.trim())) {
            showFieldError('lastName', 'Please enter a valid last name'); valid = false;
        }
        if (!data.email?.trim() || !validation.email.test(data.email.trim())) {
            showFieldError('email', 'Please enter a valid email address'); valid = false;
        }
        if (data.phone?.trim() && !validation.phone.test(data.phone.trim())) {
            showFieldError('phone', 'Please enter a valid phone number'); valid = false;
        }
        if (!data.subject?.trim()) {
            showFieldError('subject', 'Subject is required'); valid = false;
        }
        if (!data.message?.trim() || data.message.trim().length < 10) {
            showFieldError('message', 'Please enter a message of at least 10 characters'); valid = false;
        }
        return valid;
    }

    function showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        if (!field) return;
        const group = field.closest('.input-group');
        group.classList.add('error');
        let err = group.querySelector('.error-message');
        if (!err) {
            err = document.createElement('span');
            err.className = 'error-message';
            group.appendChild(err);
        }
        err.textContent = message;
    }

    function clearErrors() {
        contactForm.querySelectorAll('.error-message').forEach(el => el.remove());
        contactForm.querySelectorAll('.input-group.error').forEach(g => g.classList.remove('error'));
    }

    function showLoading(loading) {
        submitBtn.classList.toggle('loading', loading);
        submitBtn.disabled = loading;
    }

    function showStatus(type, message) {
        formStatus.className = `form-status ${type} show`;
        formStatus.textContent = message;
        setTimeout(() => formStatus.classList.remove('show'), 6000);
    }

    // Clear error on input
    contactForm.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('input', function () {
            const group = this.closest('.input-group');
            if (group.classList.contains('error')) {
                group.classList.remove('error');
                group.querySelector('.error-message')?.remove();
            }
        });
    });

    function simulateFormSubmission(data) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                console.log('Portfolio contact form submission:', data);
                resolve(); // Always resolve – replace with real endpoint (e.g. Formspree)
            }, 1800);
        });
    }
}
