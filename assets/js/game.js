/*
                      ▄▄██████▄▄
                     ████████████
   ▄▄██████▄▄        ███ ████ ███
 ▄████████████▄       ██████████
██▄███████████▀     ▄█▀ ██  ██ ▀█▄
 ▀███▀▀▀███▀▀      ▀▀   ▀    ▀   ▀▀
*/
// Kirpi Runner: a tiny pixel-art canvas runner opened from the home page kirpi.
// Uses t() and applyStaticI18n() from i18n.js, data from game-data.js.
'use strict';

const KirpiRunner = (() => {
    // World size in "game pixels"; the canvas is scaled up to fit its box.
    // Narrow (portrait) screens get a shorter world so the game isn't tiny.
    const WIDE_W = 320;
    const NARROW_W = 220;
    let W = WIDE_W;
    const H = 150;
    const GROUND = 128;
    const FRAME_MS = 1000 / 60;

    function bestKey() {
        return isOctopus() ? 'octoDiveBest' : 'kirpiRunnerBest';
    }

    // Balance values and sprites live in game-data.js
    const CFG = KIRPI_RUNNER_CFG;
    const { KIRPI_RIGHT, KIRPI_LEGS_RIGHT, EYE_X, OCTO_BODY, OCTO_LEGS, OCTO_EYES_X, PEARL, BUG, TOWER, DRONE, APPLE, MINE, CORAL, JELLY } = KIRPI_RUNNER_SPRITES;
    const BODY_ROWS = KIRPI_RUNNER_SPRITES.bodyRows;

    let colors = {};
    let canvas, ctx, scale = 1;
    let overlay, startScreen, overScreen, hud, finalScore, newBest;
    let returnFocusTo = null;

    // Game state
    let state = 'ready'; // ready | play | dead
    let rafId = null, lastTime = null;
    let speed = 0, score = 0, best = 0, distance = 0, gapLeft = 0, frame = 0, deathT = 0, shakeT = 0, nextMilestone = 100;
    let kirpi, entities, particles, popups, stars, hills, hillOffset, groundOffset;
    let holding = false, bufferT = 0;

    // -----------------------------------------------------------------------
    // Helpers
    // -----------------------------------------------------------------------
    function readColors() {
        const css = getComputedStyle(document.documentElement);
        const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
        colors = {
            bg: v('--bg', '#0b0d10'),
            hill: v('--surface-2', '#161b21'),
            line: v('--line-strong', '#34404b'),
            muted: v('--muted', '#8d9aa3'),
            text: v('--text', '#e7ece9'),
            accent: v('--accent', '#00ff88'),
            vision: v('--vision', '#38d6ff'),
            danger: v('--danger', '#ff4d6d'),
            gold: v('--gold', '#ffd166'),
            violet: v('--violet', '#a78bfa'),
            mascotBody: v('--mascot-body', '#00ff88'),
            mascotHi: v('--mascot-hi', '#b6ffd9'),
            mascotEye: v('--mascot-eye', '#0b0d10'),
        };
    }

    function loadBest() {
        try { return parseInt(localStorage.getItem(bestKey()), 10) || 0; } catch (e) { return 0; }
    }

    function saveBest(value) {
        try { localStorage.setItem(bestKey(), String(value)); } catch (e) { /* private mode */ }
    }

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    function drawSprite(rows, x, y, px, main, second) {
        x = Math.round(x);
        y = Math.round(y);
        for (let r = 0; r < rows.length; r++) {
            const row = rows[r];
            for (let c = 0; c < row.length; c++) {
                const ch = row[c];
                if (ch === '.') continue;
                ctx.fillStyle = ch === 's' ? second : main;
                ctx.fillRect(x + c * px, y + r * px, px, px);
            }
        }
    }

    function overlaps(a, b, inset) {
        return a.x + inset < b.x + b.w - inset &&
            a.x + a.w - inset > b.x + inset &&
            a.y + inset < b.y + b.h - inset &&
            a.y + a.h - inset > b.y + inset;
    }

    // Detection-style corner brackets with a small label, like the rest of the site
    function drawDetection(box, label, color) {
        const x = Math.round(box.x) - 2.5, y = Math.round(box.y) - 2.5;
        const w = box.w + 4, h = box.h + 4, len = 4;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
        ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
        ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
        ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
        ctx.stroke();
        if (!label) return;
        ctx.font = '500 5px "IBM Plex Mono", monospace';
        const tw = Math.ceil(ctx.measureText(label).width) + 3;
        ctx.fillStyle = color;
        ctx.fillRect(x - 0.5, y - 7.5, tw, 7);
        ctx.fillStyle = colors.bg;
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x + 1, y - 3.8);
    }

    function burst(x, y, color, count, power) {
        for (let i = 0; i < count; i++) {
            particles.push({
                x, y, color,
                vx: rand(-power, power),
                vy: rand(-power * 1.4, -0.2),
                life: rand(18, 32),
                size: Math.random() < 0.5 ? 1 : 2,
                gravity: 0.12,
            });
        }
    }

    // -----------------------------------------------------------------------
    // World setup
    // -----------------------------------------------------------------------
    function resetWorld() {
        speed = CFG.startSpeed;
        score = 0;
        distance = 0;
        gapLeft = 120;
        frame = 0;
        deathT = 0;
        shakeT = 0;
        nextMilestone = 100;
        kirpi = { x: 36, y: GROUND - 16, w: 30, h: 16, vy: 0, onGround: true, squash: 0, airJumps: isOctopus() ? 1 : 0 };
        entities = [];
        particles = [];
        popups = [];
        holding = false;
        bufferT = 0;

        stars = Array.from({ length: 26 }, () => ({ x: rand(0, W), y: rand(6, 70), b: Math.random() }));
        hills = [];
        for (let i = 0; i < W / 8 + 2; i++) hills.push(Math.round(rand(6, 22)));
        hillOffset = 0;
        groundOffset = 0;
        updateHud();
    }

    function spawn() {
        const roll = Math.random();
        let e;
        if (score >= CFG.droneFrom && roll < 0.25) {
            // Drone hangs just above the kirpi: stay low and run under it
            e = { kind: 'drone', x: W + 4, y: GROUND - 30, w: 20, h: 8, label: 'game.label.drone' };
        } else if (roll < 0.55) {
            e = { kind: 'bug', x: W + 4, y: GROUND - 12, w: 16, h: 12, label: 'game.label.bug' };
        } else if (roll < 0.8) {
            e = { kind: 'tower', x: W + 4, y: GROUND - 24, w: 10, h: 24, label: 'game.label.tower' };
        } else {
            e = { kind: 'bugs', x: W + 4, y: GROUND - 12, w: 34, h: 12, label: 'game.label.bug', count: 2 };
        }
        e.conf = (0.8 + Math.random() * 0.19).toFixed(2);
        entities.push(e);

        // Gap to the next obstacle grows with speed so jumps stay fair
        gapLeft = speed * 46 + rand(0, speed * 55) + e.w;

        if (Math.random() < CFG.appleChance) {
            entities.push({
                kind: 'apple', x: W + 4 + gapLeft * 0.5, y: GROUND - 40 + rand(-4, 10),
                w: 10, h: 12, bob: rand(0, 6),
            });
        }
    }

    function physics() {
        return isOctopus()
            ? { gravity: CFG.octoGravity, jumpVelocity: CFG.octoJumpVelocity, jumpCut: CFG.octoJumpCut }
            : { gravity: CFG.gravity, jumpVelocity: CFG.jumpVelocity, jumpCut: CFG.jumpCut };
    }

    // -----------------------------------------------------------------------
    // Input
    // -----------------------------------------------------------------------
    function press() {
        holding = true;
        if (state === 'ready') return startGame();
        if (state !== 'play') return;
        if (kirpi.onGround) jump();
        else if (isOctopus() && kirpi.airJumps > 0) inkBoost();
        else bufferT = CFG.jumpBuffer;
    }

    function release() {
        holding = false;
        const cut = physics().jumpCut;
        if (state === 'play' && kirpi.vy < cut) kirpi.vy = cut;
    }

    function jump() {
        const octo = isOctopus();
        kirpi.vy = physics().jumpVelocity;
        kirpi.onGround = false;
        kirpi.squash = -4; // stretch upward
        kirpi.airJumps = octo ? 1 : 0;
        bufferT = 0;
        burst(kirpi.x + 8, GROUND, octo ? colors.vision : colors.muted, 4, 0.8);
    }

    function inkBoost() {
        kirpi.vy = CFG.octoInkVelocity;
        kirpi.airJumps = 0;
        kirpi.squash = -4;
        bufferT = 0;
        burst(kirpi.x + 12, kirpi.y + kirpi.h, colors.mascotBody, 8, 1.3);
        burst(kirpi.x + 12, kirpi.y + kirpi.h, colors.vision, 5, 1.0);
    }

    // -----------------------------------------------------------------------
    // Update
    // -----------------------------------------------------------------------
    function update(dt) {
        frame += dt;

        if (state === 'dead') {
            deathT += dt;
            if (deathT >= CFG.deathDelay && overScreen.style.display !== 'flex') showGameOver();

            // Knocked back upside down: small hop, then a soft bounce on the ground
            if (!kirpi.onGround) {
                kirpi.vy += CFG.gravity * dt;
                kirpi.y += kirpi.vy * dt;
                kirpi.x = Math.max(4, kirpi.x - 0.5 * dt);
                if (kirpi.y >= GROUND - kirpi.h) {
                    kirpi.y = GROUND - kirpi.h;
                    if (kirpi.vy > 1.2) {
                        kirpi.vy = -kirpi.vy * 0.35;
                        burst(kirpi.x + 15, GROUND, colors.muted, 4, 0.8);
                    } else {
                        kirpi.vy = 0;
                        kirpi.onGround = true;
                    }
                }
            }
        }

        const moving = state === 'play';
        const worldSpeed = moving ? speed : (state === 'ready' ? 0.4 : 0);

        // Background parallax (stars or rising underwater bubbles in octopus mode)
        const octo = isOctopus();
        stars.forEach(s => {
            s.x -= worldSpeed * 0.08 * dt;
            if (octo) {
                s.y -= (0.12 + s.b * 0.14) * dt;
                if (s.y < 4) { s.y = GROUND - 6; s.x = rand(0, W); }
            }
            if (s.x < 0) { s.x += W; s.y = rand(6, octo ? GROUND - 10 : 70); }
        });
        hillOffset += worldSpeed * 0.3 * dt;
        while (hillOffset >= 8) { hillOffset -= 8; hills.shift(); hills.push(Math.round(rand(6, 22))); }
        groundOffset = (groundOffset + worldSpeed * dt) % 16;

        // Particles and score popups always animate (also on the death freeze)
        particles.forEach(p => {
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gravity * dt; p.life -= dt;
            if (p.y > GROUND) { p.y = GROUND; p.vy *= -0.3; }
        });
        particles = particles.filter(p => p.life > 0);
        popups.forEach(p => { p.y -= 0.35 * dt; p.life -= dt; });
        popups = popups.filter(p => p.life > 0);
        if (shakeT > 0) shakeT -= dt;
        kirpi.squash *= Math.pow(0.8, dt);

        if (!moving) return;

        speed = Math.min(speed + CFG.accel * dt, CFG.maxSpeed);
        distance += speed * dt;
        score += speed * dt * 0.1;

        // Kirpi / Octopus physics
        if (!kirpi.onGround) {
            kirpi.vy += physics().gravity * dt;
            kirpi.y += kirpi.vy * dt;
            if (kirpi.y < 10) {
                kirpi.y = 10;
                if (kirpi.vy < 0) kirpi.vy = 0;
            }
            if (kirpi.y >= GROUND - kirpi.h) {
                kirpi.y = GROUND - kirpi.h;
                kirpi.vy = 0;
                kirpi.onGround = true;
                kirpi.squash = 4; // squash on landing
                kirpi.airJumps = octo ? 1 : 0;
                burst(kirpi.x + 15, GROUND, octo ? colors.vision : colors.muted, 6, 1);
                if (bufferT > 0) jump();
            }
        }
        if (bufferT > 0) bufferT -= dt;

        // Running dust (or tiny bubbles in octopus mode)
        if (kirpi.onGround && Math.floor(frame) % 6 === 0) {
            particles.push({
                x: kirpi.x + 2,
                y: GROUND - 1,
                vx: -speed * 0.3,
                vy: octo ? -0.35 : -0.2,
                life: 14,
                size: 1,
                color: octo ? colors.vision : colors.line,
                gravity: octo ? -0.02 : 0
            });
        }

        // Obstacles and apples
        gapLeft -= speed * dt;
        if (gapLeft <= 0) spawn();

        const hitbox = { x: kirpi.x + 2, y: kirpi.y + 2, w: kirpi.w - 4, h: kirpi.h - 3 };
        for (const e of entities) {
            e.x -= speed * dt;
            if (e.kind === 'apple') {
                if (!e.taken && overlaps(hitbox, e, 0)) {
                    e.taken = true;
                    score += CFG.applePoints;
                    burst(e.x + 5, e.y + 6, colors.gold, 10, 1.4);
                    popups.push({ x: e.x, y: e.y - 2, text: '+' + CFG.applePoints, life: 40 });
                }
            } else if (overlaps(hitbox, e, 1)) {
                return die();
            }
        }
        entities = entities.filter(e => e.x + e.w > -10 && !e.taken);

        // Milestones flash the score
        if (score >= nextMilestone) {
            nextMilestone += 100;
            hud.classList.remove('flash');
            void hud.offsetWidth; // restart the CSS animation
            hud.classList.add('flash');
        }
        updateHud();
    }

    function die() {
        state = 'dead';
        deathT = 0;
        shakeT = prefersReducedMotion() ? 0 : 18;
        kirpi.vy = -3.2;
        kirpi.onGround = false;
        if (isOctopus()) {
            // Deep-navy ink cloud + coral sparks + cyan bubbles
            burst(kirpi.x + 15, kirpi.y + 6, colors.mascotBody, 12, 1.6);
            burst(kirpi.x + 15, kirpi.y + 8, colors.danger, 6, 1.2);
            burst(kirpi.x + 15, kirpi.y + 4, colors.vision, 5, 1.1);
        } else {
            // A few quills fly off
            burst(kirpi.x + 15, kirpi.y + 4, colors.accent, 12, 1.6);
            burst(kirpi.x + 15, kirpi.y + 8, colors.danger, 6, 1.2);
        }
    }

    // -----------------------------------------------------------------------
    // Draw
    // -----------------------------------------------------------------------
    function draw() {
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.fillStyle = colors.bg;
        ctx.fillRect(0, 0, W, H);

        if (shakeT > 0) ctx.translate(Math.round(rand(-2, 2)), Math.round(rand(-2, 2)));

        // Stars / underwater bubbles
        const octo = isOctopus();
        stars.forEach(s => {
            ctx.fillStyle = s.b > 0.7 ? colors.vision : colors.line;
            const sx = Math.round(s.x), sy = Math.round(s.y);
            if (octo && s.b > 0.75) {
                ctx.fillRect(sx, sy, 2, 2);
                ctx.fillStyle = colors.bg;
                ctx.fillRect(sx, sy, 1, 1);
            } else {
                ctx.fillRect(sx, sy, 1, 1);
            }
        });

        // Pixel hills
        ctx.fillStyle = colors.hill;
        hills.forEach((h, i) => {
            ctx.fillRect(Math.round(i * 8 - hillOffset), GROUND - h, 8, h);
        });

        // Ground: solid line plus scrolling dashes
        ctx.fillStyle = colors.line;
        ctx.fillRect(0, GROUND, W, 1);
        ctx.fillStyle = colors.accent;
        for (let x = -groundOffset; x < W; x += 16) ctx.fillRect(Math.round(x), GROUND + 3, 7, 1);
        ctx.fillStyle = colors.hill;
        for (let x = -groundOffset * 1.3 % 23; x < W; x += 23) ctx.fillRect(Math.round(x), GROUND + 9, 2, 1);

        // Entities
        for (const e of entities) {
            if (e.kind === 'apple') {
                const bob = Math.round(Math.sin((frame + e.bob * 10) / 10) * 1.5);
                if (octo) {
                    drawSprite(PEARL, e.x, e.y + bob, 2, colors.gold, colors.text);
                } else {
                    drawSprite(APPLE, e.x, e.y + bob, 2, colors.gold, colors.accent);
                }
                continue;
            }
            if (octo) {
                if (e.kind === 'bug') drawSprite(MINE, e.x, e.y, 2, colors.danger, colors.gold);
                if (e.kind === 'bugs') {
                    drawSprite(MINE, e.x, e.y, 2, colors.danger, colors.gold);
                    drawSprite(MINE, e.x + 18, e.y, 2, colors.danger, colors.gold);
                }
                if (e.kind === 'tower') drawSprite(CORAL, e.x, e.y, 2, colors.violet, colors.danger);
                if (e.kind === 'drone') drawSprite(JELLY[Math.floor(frame / 6) % 2], e.x, e.y, 2, colors.danger, colors.vision);
            } else {
                if (e.kind === 'bug') drawSprite(BUG, e.x, e.y, 2, colors.danger);
                if (e.kind === 'bugs') {
                    drawSprite(BUG, e.x, e.y, 2, colors.danger);
                    drawSprite(BUG, e.x + 18, e.y, 2, colors.danger);
                }
                if (e.kind === 'tower') drawSprite(TOWER, e.x, e.y, 2, colors.violet);
                if (e.kind === 'drone') drawSprite(DRONE[Math.floor(frame / 4) % 2], e.x, e.y, 2, colors.danger, colors.vision);
            }
            drawDetection(e, `${t(e.label)}${e.count ? ' x' + e.count : ''} ${e.conf}`, colors.danger);
        }

        drawKirpi();

        // Particles
        particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        });

        // Score popups
        ctx.font = '500 7px "IBM Plex Mono", monospace';
        ctx.textBaseline = 'alphabetic';
        popups.forEach(p => {
            ctx.globalAlpha = Math.min(1, p.life / 15);
            ctx.fillStyle = colors.gold;
            ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
        });
        ctx.globalAlpha = 1;

        // Red flash when hit
        if (state === 'dead' && deathT < 12) {
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            ctx.fillStyle = colors.danger;
            ctx.globalAlpha = 0.25 * (1 - deathT / 12);
            ctx.fillRect(0, 0, W, H);
            ctx.globalAlpha = 1;
        }
    }

    function drawKirpi() {
        const px = 2;
        const octo = isOctopus();
        // Squash/stretch: change height a little, keep feet on the same line
        const sq = Math.round(kirpi.squash / 2);
        const bodySource = octo ? OCTO_BODY : KIRPI_RIGHT;
        const bodyRows = sq > 0 ? bodySource.slice(sq) : bodySource;
        const lift = sq < 0 ? -sq * px : 0;
        const baseY = kirpi.y + (BODY_ROWS - bodyRows.length) * px - lift;

        if (state === 'dead') {
            drawDeadKirpi(px);
            return;
        }

        drawSprite(bodyRows, kirpi.x, baseY, px, octo ? colors.mascotBody : colors.accent, colors.mascotHi);
        if (octo) {
            const legFrame = Math.floor(frame / 7) % 2;
            drawSprite([OCTO_LEGS[legFrame]], kirpi.x, kirpi.y + BODY_ROWS * px, px, colors.mascotBody);
        } else {
            const legFrame = kirpi.onGround && state === 'play' ? Math.floor(frame / 5) % 2 : 0;
            drawSprite([KIRPI_LEGS_RIGHT[legFrame]], kirpi.x, kirpi.y + BODY_ROWS * px, px, colors.accent);
        }

        // Eye(s), with a blink now and then
        const blink = Math.floor(frame) % 180 < 6;
        ctx.fillStyle = octo ? colors.mascotEye : colors.bg;
        const eyeY = Math.round(baseY + (4 - (BODY_ROWS - bodyRows.length)) * px);
        if (octo) {
            OCTO_EYES_X.forEach(ex => ctx.fillRect(Math.round(kirpi.x + ex * px), eyeY, px, blink ? 1 : px));
        } else {
            ctx.fillRect(Math.round(kirpi.x + EYE_X * px), eyeY, px, blink ? 1 : px);
        }

        drawDetection(kirpi, `${t('game.label.kirpi')} 0.99`, colors.vision);
    }

    // Defeated mascot: upside down, limbs kicking, X eye(s) and dizzy stars
    function drawDeadKirpi(px) {
        const octo = isOctopus();
        const kicking = deathT < 50 ? Math.floor(deathT / 4) % 2 : 0;
        const bodySource = octo ? OCTO_BODY : KIRPI_RIGHT;
        const legsSource = octo ? OCTO_LEGS : KIRPI_LEGS_RIGHT;
        const rows = [...bodySource, legsSource[kicking]].reverse();
        drawSprite(rows, kirpi.x, kirpi.y, px, octo ? colors.mascotBody : colors.accent, colors.mascotHi);

        // X eye(s) (the eye row moves to row 3 when flipped)
        const ey = Math.round(kirpi.y + 3 * px - 1);
        ctx.fillStyle = octo ? colors.mascotEye : colors.bg;
        const eyesX = octo ? OCTO_EYES_X : [EYE_X];
        eyesX.forEach(col => {
            const ex = Math.round(kirpi.x + col * px - 0.5);
            [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]].forEach(([dx, dy]) => ctx.fillRect(ex + dx, ey + dy, 1, 1));
        });

        drawDetection(kirpi, `${t('game.label.kirpi')} 0.12`, colors.danger);

        // Dizzy stars circling over it, drawn after the label so they stay visible
        if (kirpi.onGround) {
            const cx = kirpi.x + 15, cy = kirpi.y - 3;
            ctx.fillStyle = colors.gold;
            for (let i = 0; i < 3; i++) {
                const a = deathT / 8 + i * (Math.PI * 2 / 3);
                ctx.fillRect(Math.round(cx + Math.cos(a) * 10), Math.round(cy + Math.sin(a) * 2.5), 2, 2);
            }
        }
    }

    // -----------------------------------------------------------------------
    // Loop, screens, HUD
    // -----------------------------------------------------------------------
    function loop(now) {
        if (lastTime === null) lastTime = now;
        // Clamp big jumps after the tab was in the background
        const dt = Math.min((now - lastTime) / FRAME_MS, 3);
        lastTime = now;
        update(dt);
        draw();
        rafId = requestAnimationFrame(loop);
    }

    function pad(n) {
        return String(Math.floor(n)).padStart(5, '0');
    }

    function updateHud() {
        hud.textContent = `${t('game.best')} ${pad(Math.max(best || 0, score || 0))}   ${t('game.score')} ${pad(score || 0)}`;
    }

    function startGame() {
        resetWorld();
        state = 'play';
        startScreen.style.display = 'none';
        overScreen.style.display = 'none';
        canvas.focus({ preventScroll: true });
    }

    function showGameOver() {
        const final = Math.floor(score);
        const isBest = final > best;
        if (isBest) { best = final; saveBest(best); }
        finalScore.textContent = `${t('game.score')}: ${final}`;
        newBest.style.display = isBest ? 'block' : 'none';
        overScreen.style.display = 'flex';
        document.getElementById('restart-btn').focus();
        updateHud();
    }

    function resize() {
        W = window.matchMedia('(max-width: 600px)').matches ? NARROW_W : WIDE_W;
        if (Array.isArray(hills)) {
            const neededHills = Math.ceil(W / 8) + 2;
            while (hills.length < neededHills) hills.push(Math.round(rand(6, 22)));
        }
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        scale = Math.max(1, Math.ceil((rect.width * dpr) / W));
        canvas.width = W * scale;
        canvas.height = H * scale;
        ctx.imageSmoothingEnabled = false;
    }

    function open(focusAfter) {
        returnFocusTo = focusAfter || returnFocusTo;
        readColors();
        best = loadBest();
        overlay.style.display = 'block';
        resize();
        resetWorld();
        state = 'ready';
        startScreen.style.display = 'flex';
        overScreen.style.display = 'none';
        lastTime = null;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
        document.getElementById('start-btn').focus();
    }

    function close() {
        overlay.style.display = 'none';
        cancelAnimationFrame(rafId);
        state = 'ready';
        if (returnFocusTo) returnFocusTo.focus();
    }

    function isOpen() {
        return overlay.style.display === 'block';
    }

    function buildOverlay() {
        overlay = document.createElement('div');
        overlay.id = 'kirpi-game-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.dataset.i18nAria = 'game.dialog';
        overlay.innerHTML = `
            <div id="kirpi-minigame-container">
                <canvas id="game-canvas" tabindex="-1" aria-hidden="true"></canvas>
                <div id="game-score" aria-live="off"></div>

                <div id="game-start-screen" class="game-screen">
                    <h2 class="game-title" data-i18n="game.title"></h2>
                    <p class="game-hint" data-i18n="game.hint"></p>
                    <p class="game-hint" data-i18n="game.tip"></p>
                    <div class="game-actions">
                        <button id="start-btn" class="btn-pixel primary" data-i18n="game.start"></button>
                        <button class="close-game-btn btn-pixel ghost" data-i18n="game.exit"></button>
                    </div>
                </div>

                <div id="game-over-screen" class="game-screen" style="display:none;">
                    <h2 class="game-title over" data-i18n="game.over"></h2>
                    <p id="game-newbest" class="game-newbest" data-i18n="game.newBest"></p>
                    <p id="final-score" class="game-final"></p>
                    <div class="game-actions">
                        <button id="restart-btn" class="btn-pixel primary" data-i18n="game.restart"></button>
                        <button class="close-game-btn btn-pixel ghost" data-i18n="game.exit"></button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
        applyStaticI18n();

        canvas = document.getElementById('game-canvas');
        ctx = canvas.getContext('2d');
        hud = document.getElementById('game-score');
        startScreen = document.getElementById('game-start-screen');
        overScreen = document.getElementById('game-over-screen');
        finalScore = document.getElementById('final-score');
        newBest = document.getElementById('game-newbest');

        document.getElementById('start-btn').addEventListener('click', startGame);
        document.getElementById('restart-btn').addEventListener('click', startGame);
        overlay.querySelectorAll('.close-game-btn').forEach(btn => btn.addEventListener('click', close));

        let backdropDown = false;
        overlay.addEventListener('pointerdown', (e) => { backdropDown = (e.target === overlay); });
        overlay.addEventListener('click', (e) => {
            if (backdropDown && e.target === overlay) close();
            backdropDown = false;
        });

        // Pointer: press = jump, hold = higher jump (buttons keep their own clicks)
        const container = document.getElementById('kirpi-minigame-container');
        container.addEventListener('pointerdown', (e) => {
            if (e.target.closest('button, .game-screen')) return;
            e.preventDefault();
            press();
        });
        window.addEventListener('pointerup', () => { if (isOpen()) release(); });
        window.addEventListener('pointercancel', () => { if (isOpen()) release(); });

        document.addEventListener('keydown', (e) => {
            if (!isOpen()) return;
            if (e.code === 'Escape') return close();
            if (e.key === 'Tab') {
                const focusables = [...overlay.querySelectorAll('button')].filter(el => el.offsetParent !== null);
                if (!focusables.length) {
                    e.preventDefault();
                    canvas.focus({ preventScroll: true });
                    return;
                }
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                const active = document.activeElement;
                if (!focusables.includes(active)) {
                    e.preventDefault();
                    (e.shiftKey ? last : first).focus();
                } else if (e.shiftKey && active === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && active === last) {
                    e.preventDefault();
                    first.focus();
                }
                return;
            }
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
                e.preventDefault();
                if (e.repeat) return;
                if (state === 'dead') {
                    if (overScreen.style.display === 'flex') startGame();
                    return;
                }
                if (state === 'ready') return startGame();
                press();
            }
        });
        document.addEventListener('keyup', (e) => {
            if (!isOpen()) return;
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') release();
        });

        window.addEventListener('resize', () => { if (isOpen()) resize(); });
    }

    function refreshText() {
        if (hud) updateHud();
        if (overScreen && overScreen.style.display === 'flex') {
            finalScore.textContent = `${t('game.score')}: ${Math.floor(score)}`;
        }
    }

    function refreshTheme() {
        readColors();
        best = loadBest();
        refreshText();
        if (isOpen()) draw();
    }

    function init(trigger) {
        returnFocusTo = trigger;
        buildOverlay();
        return { open, isOpen, refreshText, refreshTheme };
    }

    return { init };
})();
