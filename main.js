// Typed.js for typing animation
var typed = new Typed(".text", {
    strings: ["Frontend Developer", "Web Developer", "UI/UX Designer"],
    typeSpeed: 100,
    backSpeed: 100,
    backDelay: 1000,
    loop: true
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.3,
    rootMargin: '0px 0px -50px 0px'
};

// Observer for technical skills animation
const skillsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Trigger technical skills animation
            const progressBars = entry.target.querySelectorAll('.progress-line');
            progressBars.forEach((bar, index) => {
                setTimeout(() => {
                    bar.classList.add('animate');
                }, index * 300);
            });

            // Trigger radial bars animation
            const radialBars = entry.target.querySelectorAll('.path');
            radialBars.forEach((bar, index) => {
                setTimeout(() => {
                    bar.style.animationPlayState = 'running';
                }, index * 300);
            });
        }
    });
}, observerOptions);

// Observer for services cards animation
const servicesObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const cards = entry.target.querySelectorAll('.services-list div');
            cards.forEach((card, index) => {
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, index * 200);
            });
        }
    });
}, observerOptions);

// Initialize observers when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Observe skills section
    const skillsSection = document.querySelector('#skills');
    if (skillsSection) {
        skillsObserver.observe(skillsSection);
    }

    // Observe services section
    const servicesSection = document.querySelector('#services');
    if (servicesSection) {
        servicesObserver.observe(servicesSection);

        // Initially hide service cards
        const cards = servicesSection.querySelectorAll('.services-list div');
        cards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(50px)';
            card.style.transition = 'all 0.6s ease';
        });
    }

    // Initially pause radial bar animations
    const radialPaths = document.querySelectorAll('.path');
    radialPaths.forEach(path => {
        path.style.animationPlayState = 'paused';
    });
});

// Add active navbar highlighting
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.navbar a');

    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// Add loading animation for images
document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.5s ease';

        img.addEventListener('load', function() {
            this.style.opacity = '1';
        });

        // If image is already loaded
        if (img.complete) {
            img.style.opacity = '1';
        }
    });
});
// Contact Form Functionality
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = contactForm.querySelector('.submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');

    // Form validation patterns
    const validation = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^[\+]?[1-9][\d]{0,15}$/,
        name: /^[a-zA-Z\s]{2,30}$/
    };

    // Form submission handler
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Get form data
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);

        // Validate form
        if (!validateForm(data)) {
            return;
        }

        // Show loading state
        showLoading(true);

        try {
            // Simulate form submission (replace with your actual endpoint)
            await simulateFormSubmission(data);

            // Show success message
            showStatus('success', 'Message sent successfully! I'll get back to you soon.');

            // Reset form
            contactForm.reset();
            resetLabels();

        } catch (error) {
            // Show error message
            showStatus('error', 'Failed to send message. Please try again later.');
        } finally {
            showLoading(false);
        }
    });

    // Form validation function
    function validateForm(data) {
        let isValid = true;

        // Clear previous errors
        clearErrors();

        // Validate required fields
        if (!data.firstName.trim()) {
            showFieldError('firstName', 'First name is required');
            isValid = false;
        } else if (!validation.name.test(data.firstName.trim())) {
            showFieldError('firstName', 'Please enter a valid first name');
            isValid = false;
        }

        if (!data.lastName.trim()) {
            showFieldError('lastName', 'Last name is required');
            isValid = false;
        } else if (!validation.name.test(data.lastName.trim())) {
            showFieldError('lastName', 'Please enter a valid last name');
            isValid = false;
        }

        if (!data.email.trim()) {
            showFieldError('email', 'Email is required');
            isValid = false;
        } else if (!validation.email.test(data.email.trim())) {
            showFieldError('email', 'Please enter a valid email address');
            isValid = false;
        }

        if (data.phone.trim() && !validation.phone.test(data.phone.trim())) {
            showFieldError('phone', 'Please enter a valid phone number');
            isValid = false;
        }

        if (!data.subject.trim()) {
            showFieldError('subject', 'Subject is required');
            isValid = false;
        }

        if (!data.message.trim()) {
            showFieldError('message', 'Message is required');
            isValid = false;
        } else if (data.message.trim().length < 10) {
            showFieldError('message', 'Message must be at least 10 characters long');
            isValid = false;
        }

        return isValid;
    }

    // Show field error
    function showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        const inputGroup = field.closest('.input-group');

        // Add error class
        inputGroup.classList.add('error');

        // Create or update error message
        let errorMsg = inputGroup.querySelector('.error-message');
        if (!errorMsg) {
            errorMsg = document.createElement('span');
            errorMsg.className = 'error-message';
            inputGroup.appendChild(errorMsg);
        }
        errorMsg.textContent = message;
    }

    // Clear all errors
    function clearErrors() {
        const errorElements = contactForm.querySelectorAll('.error-message');
        const errorGroups = contactForm.querySelectorAll('.input-group.error');

        errorElements.forEach(el => el.remove());
        errorGroups.forEach(group => group.classList.remove('error'));
    }

    // Show loading state
    function showLoading(loading) {
        if (loading) {
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
        } else {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }

    // Show status message
    function showStatus(type, message) {
        formStatus.className = `form-status ${type} show`;
        formStatus.textContent = message;

        // Hide after 5 seconds
        setTimeout(() => {
            formStatus.classList.remove('show');
        }, 5000);
    }

    // Reset labels to initial position
    function resetLabels() {
        const inputs = contactForm.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.value = '';
        });
    }

    // Simulate form submission (replace with actual API call)
    function simulateFormSubmission(data) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate 90% success rate
                if (Math.random() > 0.1) {
                    console.log('Form submitted:', data);
                    resolve();
                } else {
                    reject(new Error('Submission failed'));
                }
            }, 2000);
        });
    }

    // Add input event listeners for real-time validation
    const inputs = contactForm.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            const inputGroup = this.closest('.input-group');
            if (inputGroup.classList.contains('error')) {
                inputGroup.classList.remove('error');
                const errorMsg = inputGroup.querySelector('.error-message');
                if (errorMsg) {
                    errorMsg.remove();
                }
            }
        });
    });
});

// Intersection Observer for Contact Section Animation
const contactObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Trigger contact items animation
            const contactItems = entry.target.querySelectorAll('.contact-item');
            contactItems.forEach((item, index) => {
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateX(0)';
                }, index * 200);
            });

            // Trigger social section animation
            const socialSection = entry.target.querySelector('.contact-social');
            if (socialSection) {
                setTimeout(() => {
                    socialSection.style.opacity = '1';
                    socialSection.style.transform = 'translateX(0)';
                }, 800);
            }

            // Trigger form animation
            const contactForm = entry.target.querySelector('.contact-form');
            if (contactForm) {
                setTimeout(() => {
                    contactForm.style.opacity = '1';
                    contactForm.style.transform = 'translateX(0)';
                }, 300);
            }
        }
    });
}, {
    threshold: 0.2,
    rootMargin: '0px 0px -50px 0px'
});

// Initialize contact observer when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const contactSection = document.querySelector('#contact');
    if (contactSection) {
        contactObserver.observe(contactSection);

        // Initially hide animated elements
        const animatedElements = contactSection.querySelectorAll('.contact-item, .contact-social, .contact-form');
        animatedElements.forEach(element => {
            element.style.opacity = '0';
            if (element.classList.contains('contact-form')) {
                element.style.transform = 'translateX(50px)';
            } else {
                element.style.transform = 'translateX(-50px)';
            }
            element.style.transition = 'all 0.8s ease';
        });
    }
});

// Add typing effect for contact form labels
document.addEventListener('DOMContentLoaded', function() {
    const labels = document.querySelectorAll('.contact-form label');

    labels.forEach(label => {
        const originalText = label.textContent;
        label.setAttribute('data-text', originalText);
    });
});