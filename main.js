document.documentElement.classList.add('js');

// ===== Navigation =====
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks = [...navbar.querySelectorAll('a')];

const setMenu = (open) => {
    navbar.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.textContent = open ? 'Close' : 'Menu';
};
navToggle.addEventListener('click', () => setMenu(!navbar.classList.contains('open')));
navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navbar.classList.contains('open')) {
        setMenu(false);
        navToggle.focus();
    }
});

// Underline the link of the section crossing the upper part of the screen.
const sectionObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
        const link = navLinks.find((a) => a.hash === `#${entry.target.id}`);
        link?.classList.toggle('active', entry.isIntersecting);
    }
}, { rootMargin: '-30% 0px -69% 0px' });
document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

document.getElementById('year').textContent = new Date().getFullYear();

// ===== Ask this page: BM25 search over every element with a data-chunk title =====
const STOP_WORDS = new Set(('a an and any are as at be been by can could did do does for from had has have he his him how i in is it its '
    + 'me my of on or she show tell that the their them there they this to was were what when where which who why will with you your about '
    + 'project work worked working use used using know build built make made balamurugan bala').split(' '));

// Words visitors may type, mapped to the words this page uses.
const SYNONYMS = {
    job: ['role', 'intern'], hire: ['role', 'contact'], hiring: ['role', 'contact'], available: ['role'],
    intern: ['internship'], experience: ['intern', 'internship'], company: ['intern', 'internship'],
    study: ['degree', 'university', 'college'], education: ['degree', 'university', 'college'],
    college: ['university', 'degree'], school: ['secondary', 'matriculation'], qualification: ['degree', 'certification'],
    certificate: ['certification'], course: ['certification', 'programme'],
    ai: ['rag', 'gemini'], ml: ['machine', 'learning', 'tensorflow'], llm: ['gemini', 'groq', 'rag'],
    database: ['mongodb', 'mysql', 'postgresql', 'supabase', 'pgvector'], db: ['mongodb', 'mysql', 'postgresql'],
    security: ['bcrypt', 'jwt', 'password'], auth: ['login', 'jwt', 'bcrypt'], authentication: ['login', 'jwt', 'bcrypt'],
    frontend: ['react', 'interface'], backend: ['api', 'flask', 'node'], cloud: ['aws', 'vercel'],
    reach: ['contact', 'email'], live: ['based', 'location'], relocate: ['on-site', 'remote'],
};

const stem = (word) => {
    if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
    if (word.length > 3 && word.endsWith('s') && !/(ss|us|is|js)$/.test(word)) return word.slice(0, -1);
    return word;
};
const tokenize = (text) => (text.toLowerCase().match(/[a-z0-9]+(?:[.-][a-z0-9]+)*/g) ?? [])
    .map(stem)
    .filter((word) => !STOP_WORDS.has(word));

const chunks = [...document.querySelectorAll('[data-chunk]')].map((element, index) => {
    element.id ||= `passage-${index + 1}`;
    // Join text nodes with spaces, so neighbouring blocks don't run together, and leave out link rows.
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
        if (!walker.currentNode.parentElement.closest('.links, .pipeline strong, h2, h3, dt')) parts.push(walker.currentNode.data);
    }
    const title = element.dataset.chunk;
    const text = parts.join(' ').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim();
    const words = tokenize(`${title} ${title} ${text}`); // a match in the title counts double
    return { id: element.id, title, text, words };
});
const averageLength = chunks.reduce((sum, chunk) => sum + chunk.words.length, 0) / chunks.length;

function search(question) {
    const weights = new Map();
    for (const term of tokenize(question)) {
        weights.set(term, 1);
        for (const synonym of SYNONYMS[term] ?? []) {
            const key = stem(synonym);
            if (!weights.has(key)) weights.set(key, 0.5);
        }
    }

    const scores = chunks.map(() => 0);
    for (const [term, weight] of weights) {
        const counts = chunks.map((chunk) => chunk.words.filter((word) => word === term).length);
        const matches = counts.filter(Boolean).length;
        const rarity = Math.log(1 + (chunks.length - matches + 0.5) / (matches + 0.5));
        counts.forEach((count, i) => {
            const lengthFactor = 1.2 * (0.25 + 0.75 * chunks[i].words.length / averageLength);
            scores[i] += weight * rarity * (count * 2.2) / (count + lengthFactor);
        });
    }

    const results = chunks
        .map((chunk, i) => ({ ...chunk, score: scores[i] }))
        .filter((chunk) => chunk.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
    return { results, terms: weights };
}

function highlight(text, terms) {
    const paragraph = document.createElement('p');
    for (const piece of text.split(/([A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*)/)) {
        if (piece && terms.has(stem(piece.toLowerCase()))) {
            const mark = document.createElement('mark');
            mark.textContent = piece;
            paragraph.append(mark);
        } else {
            paragraph.append(piece);
        }
    }
    return paragraph;
}

const questionInput = document.getElementById('question');
const askStatus = document.getElementById('askStatus');
const resultList = document.getElementById('results');

function ask() {
    const question = questionInput.value.trim();
    resultList.replaceChildren();
    if (!question) {
        askStatus.textContent = 'Type a question first.';
        return;
    }

    const { results, terms } = search(question);
    askStatus.textContent = results.length
        ? `Searched ${chunks.length} passages. Closest ${results.length === 1 ? 'match' : 'matches'}:`
        : 'Nothing on this page matches that. Try other words, or email me and ask.';

    for (const result of results) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${result.id}`;
        link.textContent = result.title;
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.setAttribute('role', 'img');
        bar.setAttribute('aria-label', `Score ${result.score.toFixed(1)}`);
        const fill = document.createElement('i');
        fill.style.width = `${100 * result.score / results[0].score}%`;
        bar.append(fill);
        item.append(link, highlight(result.text, terms), bar);
        resultList.append(item);
    }
}

document.getElementById('askForm').addEventListener('submit', (event) => {
    event.preventDefault();
    ask();
});
document.getElementById('suggest').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    questionInput.value = button.textContent;
    ask();
});
ask();

// ===== Contact form: opens the visitor's email app with the message filled in =====
const EMAIL = 'balaworkspace1@gmail.com';
const form = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

const clearError = (input) => {
    input.closest('.field').classList.remove('error');
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    document.getElementById(`${input.id}-error`)?.remove();
};
const setError = (input, message) => {
    const error = document.createElement('span');
    error.className = 'field-error';
    error.id = `${input.id}-error`;
    error.textContent = message;
    input.closest('.field').classList.add('error');
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', error.id);
    input.after(error);
};

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { name, email, subject, message } = form.elements;
    const checks = [
        [name, (value) => value.length >= 2, 'Please enter your name.'],
        [email, (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Please enter a valid email address.'],
        [subject, (value) => value.length > 0, 'Please add a subject.'],
        [message, (value) => value.length >= 10, 'Please write at least 10 characters.'],
    ];

    checks.forEach(([input]) => clearError(input));
    const failed = checks.filter(([input, isValid]) => !isValid(input.value.trim()));
    failed.forEach(([input, , text]) => setError(input, text));
    if (failed.length) {
        failed[0][0].focus();
        return;
    }

    const body = `${message.value.trim()}\n\n${name.value.trim()} (${email.value.trim()})`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject.value.trim())}&body=${encodeURIComponent(body)}`;
    formStatus.textContent = `Your email app should open. If it doesn't, write to ${EMAIL}.`;
});
form.addEventListener('input', (event) => clearError(event.target));
