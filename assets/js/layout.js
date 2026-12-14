/*
                      ▄▄██████▄▄
                     ████████████
   ▄▄██████▄▄        ███ ████ ███
 ▄████████████▄       ██████████
██▄███████████▀     ▄█▀ ██  ██ ▀█▄
 ▀███▀▀▀███▀▀      ▀▀   ▀    ▀   ▀▀
*/
// Shared navbar and footer, plus the home page typewriter.

// ---------------------------------------------------------------------------
// Shared navbar and footer
// ---------------------------------------------------------------------------
function renderLayout() {
    const navSlot = document.getElementById('site-nav');
    if (navSlot) {
        navSlot.outerHTML = `
            <nav class="navbar fixed-top">
                <div class="container">
                    <a class="navbar-brand" href="index.html" data-i18n-aria="nav.home">
                        <span class="brand-mascot" aria-hidden="true">${mascotSvg(26)}</span>
                        <span id="cyber-logo" data-value="mstillolu" aria-hidden="true">mstillolu</span>
                    </a>
                    <button class="lang-toggle" type="button" data-i18n-aria="lang.label">
                        <span data-lang="tr">TR</span><span class="lang-sep">/</span><span data-lang="en">EN</span>
                    </button>
                    <button class="navbar-toggler" type="button" aria-controls="navMenu" aria-expanded="false" data-i18n-aria="nav.toggle">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="collapse navbar-collapse" id="navMenu">
                        <ul class="navbar-nav ms-auto">
                            <li class="nav-item"><a class="nav-link" href="about.html" data-i18n="nav.about">Hakkımda</a></li>
                            <li class="nav-item"><a class="nav-link" href="projects.html" data-i18n="nav.projects">Projeler</a></li>
                        </ul>
                    </div>
                </div>
            </nav>
        `;
    }

    const footer = document.getElementById('contact');
    if (footer) {
        footer.innerHTML = `
            <div class="container">
                <div id="footer-contact" class="footer-links"></div>
                <p class="footer-sign">&copy; ${new Date().getFullYear()} mstillolu <span class="footer-mascots"><button type="button" class="footer-mascot-btn" data-set-mascot="kirpi" data-i18n-aria="mascot.toKirpi" data-i18n-title="mascot.badge.kirpi">${mascotSvg(18, '', 'kirpi', true)}</button><button type="button" class="footer-mascot-btn" data-set-mascot="octopus" data-i18n-aria="mascot.toOctopus" data-i18n-title="mascot.badge.octopus">${mascotSvg(18, '', 'octopus', true)}</button></span></p>
            </div>
        `;
    }

    // Mobile menu toggle (replaces Bootstrap JS)
    const toggler = document.querySelector('.navbar-toggler');
    const navMenu = document.getElementById('navMenu');
    if (toggler && navMenu) {
        const setMenu = (open) => {
            navMenu.classList.toggle('show', open);
            toggler.setAttribute('aria-expanded', String(open));
        };
        toggler.addEventListener('click', (e) => {
            e.stopPropagation();
            setMenu(!navMenu.classList.contains('show'));
        });
        // Close on outside click, on a link click and with Escape
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('show') && (!e.target.closest('#navMenu') || e.target.closest('a'))) setMenu(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Escape' && navMenu.classList.contains('show')) {
                setMenu(false);
                toggler.focus();
            }
        });
    }

    const langToggle = document.querySelector('.lang-toggle');
    if (langToggle) {
        langToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            setLang(lang === 'tr' ? 'en' : 'tr');
        });
    }

    document.querySelectorAll('.footer-mascot-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetMascot = btn.dataset.setMascot;
            if (targetMascot && targetMascot !== getMascot()) {
                setMascot(targetMascot, { animate: true });
            }
        });
    });

    if (!document.getElementById('mascot-toggle')) {
        const btn = document.createElement('button');
        btn.id = 'mascot-toggle';
        btn.className = 'mascot-toggle';
        btn.type = 'button';
        btn.innerHTML = '<span class="mascot-toggle-icon" aria-hidden="true"></span><span class="mascot-toggle-label"></span>';
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMascot();
        });
        document.body.appendChild(btn);
    }

    // Keyboard shortcut: M switches mascot theme outside inputs and mini-game
    document.addEventListener('keydown', (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.code !== 'KeyM') return;
        if (window.kirpiGame && window.kirpiGame.isOpen()) return;
        const target = e.target;
        if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
        toggleMascot();
    });
}

// ---------------------------------------------------------------------------
// Mascot switcher & live DOM sync
// ---------------------------------------------------------------------------
function syncMascotDom(animate = false) {
    const m = getMascot();
    const data = MASCOTS[m] || MASCOTS.kirpi;
    const next = m === 'octopus' ? 'kirpi' : 'octopus';

    document.querySelectorAll('.brand-mascot').forEach(el => { el.innerHTML = mascotSvg(26, '', m); });
    document.querySelectorAll('.footer-mascot-btn').forEach(btn => {
        const active = btn.dataset.setMascot === m;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
    });

    const toggleBtn = document.getElementById('mascot-toggle');
    if (toggleBtn) {
        const iconEl = toggleBtn.querySelector('.mascot-toggle-icon');
        const labelEl = toggleBtn.querySelector('.mascot-toggle-label');
        const actionKey = next === 'octopus' ? 'mascot.toOctopus' : 'mascot.toKirpi';
        if (iconEl) iconEl.innerHTML = mascotSvg(22, '', next, true);
        toggleBtn.dataset.i18nAria = actionKey;
        toggleBtn.dataset.i18nTitle = actionKey;
        if (labelEl) labelEl.dataset.i18n = next === 'octopus' ? 'mascot.badge.octopus' : 'mascot.badge.kirpi';
    }

    const edgePathEl = document.querySelector('.kirpi-edge path');
    if (edgePathEl) edgePathEl.setAttribute('d', data.edgePath);

    const holoSvg = document.querySelector('.holo-kirpi');
    if (holoSvg) {
        const titleEl = holoSvg.querySelector('title');
        holoSvg.innerHTML = (titleEl ? titleEl.outerHTML : '') + mascotPathsHtml(m);
        if (animate && !prefersReducedMotion()) {
            const els = ['.holo-kirpi', '.scanline', '.kirpi-box']
                .map(sel => document.querySelector(sel))
                .filter(Boolean);
            els.forEach(el => { el.style.animation = 'none'; });
            void document.body.offsetWidth;
            els.forEach(el => { el.style.animation = ''; });
        }
    }

    const nfSvg = document.querySelector('.notfound-kirpi .kirpi-svg');
    if (nfSvg) nfSvg.innerHTML = mascotPathsHtml(m);

    updateFavicon(m);
}

let themeTransitionTimer;
function setMascot(next, { animate = false } = {}) {
    const chosen = next === 'octopus' ? 'octopus' : 'kirpi';
    if (animate && !prefersReducedMotion()) {
        document.documentElement.classList.add('theme-transitioning');
        clearTimeout(themeTransitionTimer);
        themeTransitionTimer = setTimeout(() => {
            document.documentElement.classList.remove('theme-transitioning');
        }, 350);
    }
    document.documentElement.dataset.mascot = chosen;
    try { localStorage.setItem('mascot', chosen); } catch (e) { /* ignore */ }
    if (window.location.search) {
        const url = new URL(window.location.href);
        if (url.searchParams.has('mode')) {
            url.searchParams.set('mode', chosen);
            window.history.replaceState(null, '', url);
        }
    }
    syncMascotDom(animate);
    applyStaticI18n();
    logMascotSignature(chosen);
    if (window.kirpiGame && window.kirpiGame.refreshTheme) window.kirpiGame.refreshTheme();
}

function toggleMascot() {
    setMascot(isOctopus() ? 'kirpi' : 'octopus', { animate: true });
    const btn = document.getElementById('mascot-toggle');
    if (btn && !prefersReducedMotion()) {
        btn.classList.remove('is-pop');
        void btn.offsetWidth;
        btn.classList.add('is-pop');
    }
}

// ---------------------------------------------------------------------------
// Typewriter (home page)
// ---------------------------------------------------------------------------
let typingInterval;
function startTypewriter() {
    const el = document.getElementById('welcome-text');
    if (!el) return;
    clearInterval(typingInterval);
    const text = t('home.welcome');
    el.setAttribute('aria-label', text);
    if (prefersReducedMotion()) {
        el.textContent = text;
        return;
    }
    let i = 0;
    el.innerHTML = "<span class='terminal-cursor' aria-hidden='true'></span>";
    typingInterval = setInterval(() => {
        if (i < text.length) {
            el.textContent = text.substring(0, i + 1);
            el.insertAdjacentHTML('beforeend', "<span class='terminal-cursor' aria-hidden='true'></span>");
            i++;
        } else {
            clearInterval(typingInterval);
        }
    }, 90);
}
