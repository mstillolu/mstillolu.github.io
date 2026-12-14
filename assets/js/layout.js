/*
     ▄▄██████▄▄
   ▄████████████▄
  ██▄███████████▀
   ▀███▀▀▀███▀▀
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
                        ${kirpiSvg(26)}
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
                <p class="footer-sign">&copy; ${new Date().getFullYear()} mstillolu ${kirpiSvg(18)}</p>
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
