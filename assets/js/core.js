/*
                      ▄▄██████▄▄
                     ████████████
   ▄▄██████▄▄        ███ ████ ███
 ▄████████████▄       ██████████
██▄███████████▀     ▄█▀ ██  ██ ▀█▄
 ▀███▀▀▀███▀▀      ▀▀   ▀    ▀   ▀▀
*/
// Shared helpers: mascot registry, store buttons and procedural pixel icons.

const KIRPI_PATH = "M5 4h6v1H5zM3 5h10v1H3zM2 6h12v1H2zM1 7h14v1H1zM0 8h15v1H0zM0 9h14v1H0zM1 10h12v1H1zM2 11h3v1H2zM8 11h3v1H8z";

const MASCOTS = {
    kirpi: {
        bodyPath: KIRPI_PATH,
        hiPath: '',
        eyePath: 'M2 8h1v1H2z',
        edgePath: 'M5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM11 5h1v1h-1zM12 5h1v1h-1zM2 6h1v1h-1zM13 6h1v1h-1zM1 7h1v1h-1zM14 7h1v1h-1zM0 8h1v1h-1zM14 8h1v1h-1zM0 9h1v1h-1zM13 9h1v1h-1zM1 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM11 10h1v1h-1zM12 10h1v1h-1zM2 11h1v1h-1zM3 11h1v1h-1zM4 11h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1zM10 11h1v1h-1z',
        previewColors: { body: '#00ff88', hi: '#b6ffd9', eye: '#0b0d10' },
        themeColor: '#0b0d10',
        logColor: '#00ff88',
        ascii: [
            "   ▄▄██████▄▄",
            " ▄████████████▄",
            "██▄███████████▀",
            " ▀███▀▀▀███▀▀"
        ].join("\n")
    },
    octopus: {
        bodyPath: 'M5 2h6v1H5zM3 3h10v1H3zM2 4h12v4H2zM3 8h10v2H3zM2 10h2v1H2zM5 10h2v1H5zM9 10h2v1H9zM12 10h2v1H12zM1 11h2v1H1zM5 11h2v1H5zM9 11h2v1H9zM13 11h2v1H13zM0 12h2v1H0zM5 12h1v1H5zM10 12h1v1H10zM14 12h2v1H14z',
        hiPath: 'M5 3h3v1H5zM4 4h1v2H4z',
        eyePath: 'M5 6h1v2H5zM10 6h1v2H10z',
        edgePath: 'M5 2h6v1H5zM3 3h2v1H3zM11 3h2v1H11zM2 4h1v4H2zM13 4h1v4H13zM3 8h1v1H3zM12 8h1v1H12zM3 9h2v1H3zM7 9h2v1H7zM11 9h2v1H11zM2 10h2v1H2zM5 10h2v1H5zM9 10h2v1H9zM12 10h2v1H12zM1 11h2v1H1zM5 11h2v1H5zM9 11h2v1H9zM13 11h2v1H13zM0 12h2v1H0zM5 12h1v1H5zM10 12h1v1H10zM14 12h2v1H14z',
        previewColors: { body: '#274c9e', hi: '#6cb8ff', eye: '#e2f5ff' },
        themeColor: '#060a14',
        logColor: '#5b9bff',
        ascii: [
            "   ▄▄██████▄▄",
            "  ████████████",
            "  ███ ████ ███",
            "   ██████████",
            " ▄█▀ ██  ██ ▀█▄",
            "▀▀   ▀    ▀   ▀▀"
        ].join("\n")
    }
};

function getMascot() {
    const ds = document.documentElement.dataset.mascot;
    if (ds === 'octopus' || ds === 'kirpi') return ds;
    try {
        if (localStorage.getItem('mascot') === 'octopus') return 'octopus';
    } catch (e) { /* storage may be blocked */ }
    return 'kirpi';
}

function isOctopus() {
    return getMascot() === 'octopus';
}

function mascotPathsHtml(mascot = getMascot(), fixedColors = false) {
    const m = MASCOTS[mascot] || MASCOTS.kirpi;
    const bodyFill = fixedColors ? m.previewColors.body : 'var(--mascot-body)';
    const hiFill = fixedColors ? m.previewColors.hi : 'var(--mascot-hi)';
    const eyeFill = fixedColors ? m.previewColors.eye : 'var(--mascot-eye)';
    return `<path fill="${bodyFill}" d="${m.bodyPath}" />${m.hiPath ? `<path fill="${hiFill}" d="${m.hiPath}" />` : ''}<path fill="${eyeFill}" d="${m.eyePath}" />`;
}

function mascotSvg(size, extraClass = '', mascot = getMascot(), fixedColors = false) {
    return `<svg class="kirpi-svg ${extraClass}" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${mascotPathsHtml(mascot, fixedColors)}</svg>`;
}

function kirpiSvg(size, extraClass = '') {
    return mascotSvg(size, extraClass);
}

function logMascotSignature(mascot) {
    if (!mascot) {
        const kLines = ['', '', ...MASCOTS.kirpi.ascii.split('\n')];
        const oLines = MASCOTS.octopus.ascii.split('\n');
        const rows = Math.max(kLines.length, oLines.length);
        const styles = [];
        let fmt = '';
        for (let i = 0; i < rows; i++) {
            const k = (kLines[i] || '').padEnd(16, ' ');
            const o = oLines[i] || '';
            fmt += `%c${k}   %c${o}\n`;
            styles.push(`color:${MASCOTS.kirpi.logColor}; font-family:monospace; font-size:13px; line-height:1.1;`);
            styles.push(`color:${MASCOTS.octopus.logColor}; font-family:monospace; font-size:13px; line-height:1.1;`);
        }
        console.log(fmt.trimEnd(), ...styles);
        return;
    }
    const m = MASCOTS[mascot] || MASCOTS.kirpi;
    console.log('%c' + m.ascii, `color:${m.logColor}; font-family:monospace; font-size:14px; line-height:1.1;`);
}

function updateFavicon(mascot = getMascot()) {
    const m = MASCOTS[mascot] || MASCOTS.kirpi;
    const iconLink = document.querySelector('link[rel="icon"]');
    if (iconLink) {
        if (mascot === 'octopus') {
            const c = m.previewColors;
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="${c.body}" d="${m.bodyPath}"/><path fill="${c.hi}" d="${m.hiPath}"/><path fill="${c.eye}" d="${m.eyePath}"/></svg>`;
            iconLink.href = 'data:image/svg+xml,' + encodeURIComponent(svg);
        } else {
            iconLink.href = 'assets/img/favicon.svg';
        }
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', m.themeColor);
}

// Signature for anyone who opens the browser console
logMascotSignature();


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
