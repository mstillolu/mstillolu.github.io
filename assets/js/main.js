/*
                      ▄▄██████▄▄
                     ████████████
   ▄▄██████▄▄        ███ ████ ███
 ▄████████████▄       ██████████
██▄███████████▀     ▄█▀ ██  ██ ▀█▄
 ▀███▀▀▀███▀▀      ▀▀   ▀    ▀   ▀▀
*/
// Page start-up: layout, language, home page interactions and content loading.

document.addEventListener("DOMContentLoaded", () => {
    renderLayout();
    syncMascotDom(false);
    applyStaticI18n();

    // Glitch effect on the logo text (on load and on hover)
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$^*()_+-=";
    const cyberLogo = document.getElementById('cyber-logo');

    function playGlitchEffect(element) {
        if (prefersReducedMotion()) {
            element.textContent = element.dataset.value;
            return;
        }
        let iteration = 0;
        clearInterval(element.dataset.glitchInterval);

        element.dataset.glitchInterval = setInterval(() => {
            element.innerText = element.innerText
                .split("")
                .map((letter, index) => {
                    if (index < iteration) return element.dataset.value[index];
                    return letters[Math.floor(Math.random() * letters.length)];
                })
                .join("");

            if (iteration >= element.dataset.value.length) {
                clearInterval(element.dataset.glitchInterval);
            }
            iteration += 1 / 3;
        }, 30);
    }

    if (cyberLogo) {
        playGlitchEffect(cyberLogo);
        cyberLogo.addEventListener('mouseenter', () => playGlitchEffect(cyberLogo));
    }

    // Highlight the current page in the navbar
    const page = document.body.dataset.page;
    const activeHref = { about: 'about.html', projects: 'projects.html' }[page];
    if (activeHref) {
        document.querySelectorAll('.nav-link').forEach(link => {
            if (link.getAttribute('href') === activeHref) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            }
        });
    }

    startTypewriter();

    // Home page interactions
    if (page === 'home') {
        // Clicking empty space spawns a tiny jumping mascot
        document.body.addEventListener('click', (e) => {
            if (e.target.closest('#kirpi-game-overlay, .start-menu, .navbar, footer, #mascot-toggle')) return;

            const kirpi = document.createElement('div');
            kirpi.className = 'dynamic-kirpi';
            kirpi.style.left = e.pageX + 'px';
            kirpi.style.top = e.pageY + 'px';
            kirpi.innerHTML = kirpiSvg(28);
            document.body.appendChild(kirpi);
            setTimeout(() => kirpi.remove(), isOctopus() ? 1080 : 920);
        });

        // Kirpi Runner minigame (game.js)
        const mainKirpi = document.querySelector('svg.kirpi-svg.holo-kirpi');
        let openGame = null;
        let isGameOpen = () => false;

        if (mainKirpi && typeof KirpiRunner !== 'undefined') {
            const game = KirpiRunner.init(mainKirpi);
            openGame = game.open;
            isGameOpen = game.isOpen;
            window.kirpiGame = game;

            mainKirpi.addEventListener('click', (e) => {
                e.stopPropagation();
                openGame(mainKirpi);
            });

            // Keyboard access: Tab to focus, Enter/Space to open
            mainKirpi.addEventListener('keydown', (e) => {
                if (e.code === 'Enter' || e.code === 'Space') {
                    e.preventDefault();
                    e.stopPropagation();
                    openGame(mainKirpi);
                }
            });
        }

        // Game-style start menu: arrow keys to move, Enter to select
        const menuItems = [...document.querySelectorAll('.start-menu .menu-item')];
        if (menuItems.length) {
            let selected = 0;

            function select(index, focus) {
                selected = (index + menuItems.length) % menuItems.length;
                menuItems.forEach((item, i) => item.classList.toggle('selected', i === selected));
                if (focus) menuItems[selected].focus();
            }

            menuItems.forEach((item, i) => {
                item.addEventListener('mouseenter', () => select(i));
                item.addEventListener('focus', () => select(i));
                item.addEventListener('click', (e) => {
                    const action = item.dataset.action;
                    if (action === 'play' && openGame) {
                        e.preventDefault();
                        openGame(item);
                    } else if (action === 'contact') {
                        e.preventDefault();
                        const footer = document.getElementById('contact');
                        footer.scrollIntoView({ behavior: 'smooth', block: 'end' });
                        footer.classList.remove('flash');
                        void footer.offsetWidth; // restart the animation
                        footer.classList.add('flash');
                        const firstLink = footer.querySelector('a');
                        if (firstLink) firstLink.focus({ preventScroll: true });
                    }
                });
            });

            document.addEventListener('keydown', (e) => {
                if (isGameOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
                const active = document.activeElement;
                const inMenuOrBody = !active || active === document.body || menuItems.includes(active);
                if (!inMenuOrBody) return;

                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    select(selected + (e.key === 'ArrowDown' ? 1 : -1), true);
                } else if (e.key === 'Enter' && !menuItems.includes(active)) {
                    e.preventDefault();
                    menuItems[selected].click();
                }
            });

            select(0);
        }
    }

    // Load CV data for all dynamic sections
    fetch('data/cv.json', { cache: 'no-cache' })
        .then(response => {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        })
        .then(data => {
            cvData = data;
            renderCv(data);
        })
        .catch(error => {
            console.error('Error fetching CV data:', error);
            // Tell the visitor instead of leaving empty sections
            ['about-container', 'project-container'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.innerHTML = `<p class="load-error" data-i18n="error.load">${t('error.load')}</p>`;
            });
        });
});
