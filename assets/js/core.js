/*
     ▄▄██████▄▄
   ▄████████████▄
  ██▄███████████▀
   ▀███▀▀▀███▀▀
*/
// Shared helpers: kirpi signature, store buttons and procedural pixel icons.

const KIRPI_PATH = "M5 4h6v1H5zM3 5h10v1H3zM2 6h12v1H2zM1 7h14v1H1zM0 8h15v1H0zM0 9h14v1H0zM1 10h12v1H1zM2 11h3v1H2zM8 11h3v1H8z";

const KIRPI_SIGNATURE = [
    "   ▄▄██████▄▄",
    " ▄████████████▄",
    "██▄███████████▀",
    " ▀███▀▀▀███▀▀"
].join("\n");

// Signature for anyone who opens the browser console
console.log('%c' + KIRPI_SIGNATURE, 'color:#00ff88; font-family:monospace; font-size:14px; line-height:1.1;');

function kirpiSvg(size, extraClass = '') {
    return `<svg class="kirpi-svg ${extraClass}" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">
        <path fill="var(--accent)" d="${KIRPI_PATH}" />
        <rect fill="#0b0d10" x="2" y="8" width="1" height="1" />
    </svg>`;
}


const ITEM_ICONS = { language: '{ }', engine: '▣', tool: '⚒', field: '◆', spoken: '✉' };

// Generic store icons (no brand logos)
const STORE_ICONS = {
    android: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>',
    ios: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1h6a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm0 2v9h6V3zm2 10v1h2v-1z"/></svg>'
};
const STORE_NAMES = { android: 'Google Play', ios: 'App Store' };
// ---------------------------------------------------------------------------
// Procedural pixel icon: each project gets a unique, stable sprite from its name
// ---------------------------------------------------------------------------
function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

// Each palette entry: [main, light] tones for a two-tone sprite
const ICON_PALETTES = [
    ['#00ff88', '#b6ffd9'],
    ['#38d6ff', '#c2f1ff'],
    ['#ffd166', '#fff0c4'],
    ['#ff7ad9', '#ffd1f2'],
    ['#b39cff', '#e4dbff']
];

function iconColor(seed) {
    return ICON_PALETTES[hashString(seed + '#') % ICON_PALETTES.length];
}

// Mirrored 8x8 two-tone sprite, like a tiny game character
function pixelIcon(seed) {
    let state = hashString(seed) || 1;
    const rand = () => {
        state ^= state << 13; state >>>= 0;
        state ^= state >>> 17;
        state ^= state << 5; state >>>= 0;
        return state / 4294967296;
    };
    const [main, light] = iconColor(seed);
    const size = 8;
    const half = size / 2;
    let rects = '';
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < half; x++) {
            // Denser toward the center so the sprite reads as one shape
            const centerBias = (x + 1) / half * 0.35;
            const r = rand();
            if (r > 0.42 + centerBias) continue;
            const fill = r < 0.12 ? light : main;
            const mirror = size - 1 - x;
            rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`;
            rects += `<rect x="${mirror}" y="${y}" width="1" height="1" fill="${fill}"/>`;
        }
    }
    return `<svg viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

function projectIcon(project, seed) {
    const color = iconColor(seed)[0];
    if (project.icon) {
        return `<div class="project-icon has-image" style="--icon-color:${color}"><img src="${escapeHtml(project.icon)}" alt="" width="64" height="64" loading="lazy" decoding="async"></div>`;
    }
    return `<div class="project-icon" style="--icon-color:${color}">${pixelIcon(seed)}</div>`;
}

// Stable fake "detection confidence" between 0.90 and 0.99
function confidence(seed) {
    return (0.9 + (hashString(seed) % 10) / 100).toFixed(2);
}

// The email is stored in parts in cv.json so simple scrapers can't read it
function getEmail(email) {
    if (!email) return '';
    if (typeof email === 'string') return email;
    return `${email.user}@${email.domain}`;
}

const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => HTML_ESCAPE_MAP[ch]);
}

function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

// Untranslated (plain string) values are English names: keep Turkish casing off them
function langAttr(value) {
    return typeof value === 'string' ? ' lang="en"' : '';
}

function storeButton(platform, url) {
    const inner = `${STORE_ICONS[platform]}<span>${STORE_NAMES[platform]}</span>`;
    if (url) {
        return `<a class="store-btn" href="${escapeHtml(url)}" target="_blank" rel="noopener">${inner}</a>`;
    }
    return `<span class="store-btn is-empty" aria-disabled="true" title="${escapeHtml(t('store.soon'))}">${inner}</span>`;
}
