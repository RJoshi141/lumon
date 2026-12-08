/*
 * MACRODATA REFINEMENT
 *
 * Scary numbers hide in the grid in clusters. Each cluster carries one of
 * the Four Tempers (Woe, Frolic, Dread, Malice) and moves in its own way.
 * Drag a box around a cluster and send it to a bin (click the bin or press
 * 1-5). Each bin wants a set amount of each temper. Fill all five and the
 * file is complete.
 */
(() => {
    'use strict';
    const L = window.Lumon;
    const { randInt, pick, sfx } = L;

    const TEMPER_KEYS = ['WO', 'FC', 'DR', 'MA'];
    const FILE_NAMES = [
        'Dranesville', 'Bellingham', 'Siena', 'Tumwater', 'Allentown', 'Jesup', 'Coleman',
        'Culpepper', 'Labrador', 'Le Mars', 'Longbranch', 'Moonbeam', 'Nanning', 'Ocula',
        'Pacoima', 'Wellington', 'Yakima', 'Kingsport', 'Waynesboro', 'Zurich', 'Eminence'
    ];
    const COLD_HARBOR_INDEX = 4; // the fifth file is always Cold Harbor
    const INCENTIVES = [
        { name: 'Finger Trap', desc: 'One (1) woven finger trap, Lumon blue. Please do not wear it to the break room.' },
        { name: 'Eraser', desc: 'A scented eraser in the shape of a Lumon globe. Smell responsibly.' },
        { name: 'Caricature Portrait', desc: 'A hand-drawn caricature of you, by a professional caricaturist.' },
        { name: 'Melon Bar', desc: 'A melon bar will be set up for your department. Assorted melons.' },
        { name: 'Music Dance Experience', desc: 'Five minutes of music and dancing, by order of your supervisor.', mde: true },
        { name: 'Waffle Party', desc: 'The highest honor a refiner can receive. Held in the Perpetuity Wing.', waffle: true }
    ];
    const KIER_GIF_ID = '17923364343827974538'; // tenor.com: "Praise Kier" MDR end screen
    const MAX_ACTIVE_CLUSTERS = 4;
    const CELL_TARGET = 66;
    const MAG_RADIUS = 170;

    // DOM
    const field = document.getElementById('field');
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');
    const binsEl = document.getElementById('bins');
    const marquee = document.getElementById('marquee');
    const hexEl = document.getElementById('hex');
    const percentEl = document.getElementById('file-percent');
    const fileNameEl = document.getElementById('file-name');
    const folderScreen = document.getElementById('folder-screen');
    const folderBtn = document.getElementById('folder');
    const folderName = document.getElementById('folder-name');
    const intro = document.getElementById('intro');

    // ------------------------------------------------------------------
    // Persistent state
    // ------------------------------------------------------------------
    function makeFile(filesCompleted, previousName) {
        let name;
        if (filesCompleted === COLD_HARBOR_INDEX) {
            name = 'Cold Harbor';
        } else {
            const choices = FILE_NAMES.filter(n => n !== previousName);
            name = pick(choices);
        }
        const bins = Array.from({ length: 5 }, () => {
            const target = {};
            const filled = {};
            TEMPER_KEYS.forEach(t => { target[t] = randInt(2, 6); filled[t] = 0; });
            return { target, filled };
        });
        return { name, bins };
    }

    let profile = L.store.get('profile', null);
    if (!profile || !profile.file || !Array.isArray(profile.file.bins)) {
        profile = {
            refinerId: 'R-' + randInt(1000, 9999),
            filesCompleted: 0,
            incentives: [],
            strikes: 0,
            numbersRefined: 0,
            file: makeFile(0, null)
        };
    }
    const save = () => L.store.set('profile', profile);
    save();

    // ------------------------------------------------------------------
    // Grid
    // ------------------------------------------------------------------
    let cells = [];
    let cols = 0;
    let rows = 0;
    const clusters = new Map();
    let nextClusterId = 1;
    let active = false; // refinement started (folder opened)

    function layout() {
        const top = header.getBoundingClientRect().bottom + 14;
        const bottom = footer.getBoundingClientRect().top - 4;
        const height = Math.max(160, bottom - top);
        field.style.top = top + 'px';
        field.style.height = height + 'px';
        const width = field.clientWidth;
        cols = Math.max(8, Math.floor(width / CELL_TARGET));
        rows = Math.max(4, Math.floor(height / CELL_TARGET));
        field.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        field.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

        clusters.clear();
        field.innerHTML = '';
        cells = [];
        const frag = document.createDocumentFragment();
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const node = document.createElement('div');
                node.className = 'num';
                const span = document.createElement('span');
                node.appendChild(span);
                frag.appendChild(node);
                const cell = { el: node, span, r, c, x: 0, y: 0, digit: 0, temper: null, cluster: null, selected: false, scale: 1, near: false, busy: false };
                setDigit(cell);
                floatStyle(cell);
                cells.push(cell);
            }
        }
        field.appendChild(frag);
        measure();
        if (active) fillClusters();
    }

    function measure() {
        cells.forEach(cell => {
            const rect = cell.el.getBoundingClientRect();
            cell.x = rect.left + rect.width / 2;
            cell.y = rect.top + rect.height / 2;
        });
    }

    function setDigit(cell) {
        cell.digit = randInt(0, 9);
        cell.span.textContent = cell.digit;
    }

    function floatStyle(cell) {
        const s = cell.span.style;
        s.animationName = Math.random() < 0.5 ? 'drift-y' : 'drift-x';
        s.animationDuration = (3 + Math.random() * 4).toFixed(2) + 's';
        s.animationDelay = (-Math.random() * 6).toFixed(2) + 's';
    }

    const cellAt = (r, c) => (r >= 0 && c >= 0 && r < rows && c < cols) ? cells[r * cols + c] : null;

    // ------------------------------------------------------------------
    // Clusters of scary numbers
    // ------------------------------------------------------------------
    function deficit() {
        const d = { WO: 0, FC: 0, DR: 0, MA: 0 };
        profile.file.bins.forEach(b => TEMPER_KEYS.forEach(t => { d[t] += b.target[t] - b.filled[t]; }));
        cells.forEach(c => { if (c.temper) d[c.temper]--; });
        return d;
    }

    function fillClusters() {
        let guard = 0;
        while (clusters.size < MAX_ACTIVE_CLUSTERS && guard++ < 10) {
            if (!spawnCluster()) break;
        }
    }

    function spawnCluster() {
        const d = deficit();
        const options = TEMPER_KEYS.filter(t => d[t] > 0);
        if (!options.length) return false;
        // Weight by how much of each temper is still needed
        const total = options.reduce((s, t) => s + d[t], 0);
        let roll = Math.random() * total;
        let temper = options[0];
        for (const t of options) { roll -= d[t]; if (roll <= 0) { temper = t; break; } }
        const size = Math.min(d[temper], randInt(3, 7));

        // Find a seed away from other clusters
        for (let attempt = 0; attempt < 40; attempt++) {
            const seed = cells[randInt(0, cells.length - 1)];
            if (seed.temper || seed.busy || tooClose(seed)) continue;
            const members = [seed];
            const frontier = [seed];
            while (members.length < size && frontier.length) {
                const from = frontier[randInt(0, frontier.length - 1)];
                const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]].sort(() => Math.random() - 0.5);
                let added = false;
                for (const [dr, dc] of dirs) {
                    const n = cellAt(from.r + dr, from.c + dc);
                    if (n && !n.temper && !n.busy && !members.includes(n)) {
                        members.push(n);
                        frontier.push(n);
                        added = true;
                        break;
                    }
                }
                if (!added) frontier.splice(frontier.indexOf(from), 1);
            }
            if (members.length < Math.min(size, 2)) continue;
            const id = nextClusterId++;
            clusters.set(id, { id, temper, members: new Set(members) });
            members.forEach(m => {
                m.temper = temper;
                m.cluster = id;
                m.span.classList.add('scary', 't-' + temper);
                m.span.style.animationName = '';
                m.span.style.animationDelay = (-Math.random()).toFixed(2) + 's';
                m.span.style.animationDuration = '';
            });
            return true;
        }
        return false;
    }

    function tooClose(seed) {
        for (const cl of clusters.values()) {
            for (const m of cl.members) {
                if (Math.abs(m.r - seed.r) < 3 && Math.abs(m.c - seed.c) < 3) return true;
            }
        }
        return false;
    }

    function clearScary(cell) {
        if (cell.cluster) {
            const cl = clusters.get(cell.cluster);
            if (cl) {
                cl.members.delete(cell);
                if (!cl.members.size) clusters.delete(cell.cluster);
            }
        }
        cell.temper = null;
        cell.cluster = null;
        cell.span.classList.remove('scary', 'near', 't-WO', 't-FC', 't-DR', 't-MA');
        floatStyle(cell);
    }

    // ------------------------------------------------------------------
    // Cursor: magnify nearby numbers, agitate scary ones
    // ------------------------------------------------------------------
    let mx = -9999;
    let my = -9999;
    let framePending = false;

    function requestFrame() {
        if (framePending) return;
        framePending = true;
        requestAnimationFrame(frame);
    }

    let hoverCell = null;

    function frame() {
        framePending = false;
        let nearest = null;
        let nearestD = CELL_TARGET * 0.6;
        for (const cell of cells) {
            const dx = cell.x - mx;
            const dy = cell.y - my;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < nearestD) { nearestD = d; nearest = cell; }
            let s = d < MAG_RADIUS ? 1 + 1.7 * Math.pow(1 - d / MAG_RADIUS, 2) : 1;
            if (cell.selected) s = Math.max(s, 1.5);
            s = Math.round(s * 50) / 50;
            if (s !== cell.scale) {
                cell.scale = s;
                cell.el.style.transform = s === 1 ? '' : `scale(${s})`;
                cell.el.style.zIndex = s > 1.25 ? '2' : '';
            }
            const near = !!cell.temper && d < 190;
            if (near !== cell.near) {
                cell.near = near;
                cell.span.classList.toggle('near', near);
            }
        }
        if (nearest !== hoverCell) {
            hoverCell = nearest;
            if (nearest && active && !drag) sfx.hover();
        }
    }

    function updateHex() {
        const hx = (0x150B4A + Math.max(0, Math.floor(mx)) * 37).toString(16).toUpperCase().padStart(6, '0');
        const hy = (0x0AEAFC + Math.max(0, Math.floor(my)) * 53).toString(16).toUpperCase().padStart(6, '0');
        hexEl.textContent = `0x ${hx} : 0x ${hy}`;
    }

    // ------------------------------------------------------------------
    // Selection
    // ------------------------------------------------------------------
    let drag = null;

    function setSelected(cell, on) {
        if (cell.busy) on = false;
        cell.selected = on;
        cell.el.classList.toggle('selected', on);
    }
    const clearSelection = () => cells.forEach(c => c.selected && setSelected(c, false));
    const selection = () => cells.filter(c => c.selected);

    field.addEventListener('pointerdown', e => {
        if (!active || e.button !== 0) return;
        L.audio.ensure();
        drag = { x: e.clientX, y: e.clientY, additive: e.shiftKey || e.metaKey || e.ctrlKey, moved: false };
        field.setPointerCapture(e.pointerId);
        e.preventDefault();
    });

    field.addEventListener('pointermove', e => {
        mx = e.clientX;
        my = e.clientY;
        requestFrame();
        updateHex();
        if (!drag) return;
        const w = Math.abs(mx - drag.x);
        const h = Math.abs(my - drag.y);
        if (w > 6 || h > 6) drag.moved = true;
        if (drag.moved) {
            marquee.hidden = false;
            marquee.style.left = Math.min(mx, drag.x) + 'px';
            marquee.style.top = Math.min(my, drag.y) + 'px';
            marquee.style.width = w + 'px';
            marquee.style.height = h + 'px';
        }
    });

    field.addEventListener('pointerup', e => {
        if (!drag) return;
        const d = drag;
        drag = null;
        marquee.hidden = true;
        if (!d.moved) {
            // Click: toggle the nearest number
            let best = null;
            let bestD = Infinity;
            for (const c of cells) {
                const dist = Math.hypot(c.x - e.clientX, c.y - e.clientY);
                if (dist < bestD) { bestD = dist; best = c; }
            }
            if (best && bestD < CELL_TARGET) {
                setSelected(best, !best.selected);
                sfx.tick();
            }
        } else {
            if (!d.additive) clearSelection();
            const x1 = Math.min(d.x, e.clientX);
            const x2 = Math.max(d.x, e.clientX);
            const y1 = Math.min(d.y, e.clientY);
            const y2 = Math.max(d.y, e.clientY);
            let n = 0;
            cells.forEach(c => {
                if (c.x >= x1 && c.x <= x2 && c.y >= y1 && c.y <= y2) { setSelected(c, true); n++; }
            });
            if (n) sfx.select();
        }
        requestFrame();
    });

    field.addEventListener('pointerleave', () => {
        if (drag) return;
        mx = -9999;
        my = -9999;
        requestFrame();
    });

    // ------------------------------------------------------------------
    // Bins
    // ------------------------------------------------------------------
    const binEls = [];
    const binTimers = [];

    function buildBins() {
        binsEl.innerHTML = '';
        binEls.length = 0;
        profile.file.bins.forEach((bin, i) => {
            const label = String(i + 1).padStart(2, '0');
            const wrap = document.createElement('div');
            wrap.className = 'bin';
            wrap.innerHTML = `
                <div class="bin-panel" aria-hidden="true">
                    <div class="bin-panel-title">${label}</div>
                    ${TEMPER_KEYS.map(t => `
                        <div class="temper-row" data-t="${t}">
                            <span class="temper-key">${t}</span>
                            <span class="temper-bar"><i></i></span>
                        </div>`).join('')}
                </div>
                <button type="button" class="bin-box" aria-label="Send selection to bin ${label}">
                    <span class="flap left"></span><span class="flap right"></span>
                    <span class="bin-label">${label}</span>
                </button>
                <div class="bin-progress"><i></i><span class="bin-pct">0%</span></div>`;
            wrap.querySelector('.bin-box').addEventListener('click', () => send(i));
            binsEl.appendChild(wrap);
            binEls.push(wrap);
        });
        renderBins();
    }

    const binTotal = b => TEMPER_KEYS.reduce((s, t) => s + b.target[t], 0);
    const binFilled = b => TEMPER_KEYS.reduce((s, t) => s + Math.min(b.filled[t], b.target[t]), 0);

    function renderBins() {
        let filled = 0;
        let total = 0;
        profile.file.bins.forEach((b, i) => {
            const wrap = binEls[i];
            if (!wrap) return;
            const pct = Math.floor(binFilled(b) / binTotal(b) * 100);
            filled += binFilled(b);
            total += binTotal(b);
            wrap.querySelector('.bin-progress i').style.width = pct + '%';
            wrap.querySelector('.bin-pct').textContent = pct + '%';
            wrap.classList.toggle('full', pct >= 100);
            TEMPER_KEYS.forEach(t => {
                const row = wrap.querySelector(`.temper-row[data-t="${t}"] i`);
                row.style.width = Math.min(100, b.filled[t] / b.target[t] * 100) + '%';
            });
        });
        const overall = total ? Math.floor(filled / total * 100) : 0;
        percentEl.textContent = overall;
        fileNameEl.textContent = profile.file.name;
        return overall;
    }

    const closeTimers = [];
    function openBin(i, hold = 1900) {
        const wrap = binEls[i];
        clearTimeout(closeTimers[i]);
        wrap.classList.remove('closing');
        if (!wrap.classList.contains('open')) sfx.lid();
        wrap.classList.add('open');
        clearTimeout(binTimers[i]);
        binTimers[i] = setTimeout(() => {
            // Swing the flaps shut, then let the bin settle
            wrap.classList.remove('open');
            wrap.classList.add('closing');
            sfx.lidClose();
            closeTimers[i] = setTimeout(() => wrap.classList.remove('closing'), 700);
        }, hold);
    }

    // ------------------------------------------------------------------
    // Sending numbers to a bin
    // ------------------------------------------------------------------
    let hintedEmpty = false;

    function send(i) {
        if (!active || L.modalOpen) return;
        L.audio.ensure();
        const sel = selection();
        if (!sel.length) {
            openBin(i, 1200);
            if (!hintedEmpty) {
                hintedEmpty = true;
                L.memo('Drag a box around numbers that feel wrong, then choose a bin.', { from: 'Refinement Tip' });
            }
            return;
        }
        const bin = profile.file.bins[i];
        const room = {};
        TEMPER_KEYS.forEach(t => { room[t] = bin.target[t] - bin.filled[t]; });
        const accepted = [];
        const rejected = [];
        const neutral = [];
        sel.forEach(c => {
            if (!c.temper) neutral.push(c);
            else if (room[c.temper] > 0) { room[c.temper]--; accepted.push(c); }
            else rejected.push(c);
        });
        clearSelection();

        [...neutral, ...rejected].forEach(c => shake(c));

        if (neutral.length) {
            const before = profile.strikes;
            profile.strikes += neutral.length;
            if (before < 10 && profile.strikes >= 10) L.memo('Let’s be mindful about which numbers we refine.', { from: 'Mr. Milchick' });
            if (before < 20 && profile.strikes >= 20) L.memo('Ms. Cobel has been made aware of your refinement habits.', { from: 'Mr. Milchick', tone: 'alert' });
            if (profile.strikes >= 32) {
                profile.strikes = 0;
                save();
                // Finishing the file takes priority: no Break Room on the send that completes it
                const incoming = t => accepted.filter(c => c.temper === t).length;
                const willComplete = profile.file.bins.every((b, j) =>
                    TEMPER_KEYS.every(t => b.filled[t] + (j === i ? incoming(t) : 0) >= b.target[t]));
                if (!willComplete) {
                    setTimeout(() => {
                        if (active && !document.querySelector('.complete-overlay')) {
                            L.breakRoom('Too many good numbers were sent to the bins. The numbers did not deserve that.');
                        }
                    }, 600);
                }
            }
        }

        if (!accepted.length) {
            if (rejected.length) {
                openBin(i, 1500);
                sfx.error();
                const t = rejected[0].temper;
                const row = binEls[i].querySelector(`.temper-row[data-t="${t}"]`);
                row.classList.remove('reject');
                void row.offsetWidth;
                row.classList.add('reject');
            } else {
                sfx.error();
            }
            save();
            return;
        }

        profile.strikes = Math.max(0, profile.strikes - Math.ceil(accepted.length / 2));
        openBin(i, 2400);
        sfx.send();
        const box = binEls[i].querySelector('.bin-box').getBoundingClientRect();
        const tx = box.left + box.width / 2;
        const ty = box.top + box.height / 2;

        accepted.forEach((c, k) => {
            c.busy = true;
            const fly = document.createElement('span');
            fly.className = 'flyer';
            fly.textContent = c.digit;
            document.body.appendChild(fly);
            const anim = fly.animate([
                { transform: `translate(${c.x}px, ${c.y}px) translate(-50%, -50%) scale(1.8)`, opacity: 1 },
                { transform: `translate(${(c.x + tx) / 2}px, ${Math.min(c.y, ty) - 40}px) translate(-50%, -50%) scale(1.4)`, opacity: 1, offset: 0.45 },
                { transform: `translate(${tx}px, ${ty}px) translate(-50%, -50%) scale(0.4)`, opacity: 0.2 }
            ], { duration: 650 + k * 60, easing: 'cubic-bezier(.45,0,.7,1)', fill: 'forwards' });
            anim.onfinish = () => { fly.remove(); sfx.numberIn(k); };
            const t = c.temper;
            clearScary(c);
            c.span.textContent = '';
            bin.filled[t]++;
            profile.numbersRefined++;
            setTimeout(() => {
                setDigit(c);
                c.span.classList.add('regrow');
                setTimeout(() => { c.span.classList.remove('regrow'); c.busy = false; }, 700);
            }, 1400 + Math.random() * 1200);
        });
        save();

        // Bars rise once the numbers land
        setTimeout(() => {
            sfx.accept();
            const overall = renderBins();
            fillClusters();
            if (overall >= 100) setTimeout(completeFile, 1400);
        }, 700 + accepted.length * 60);
    }

    function shake(cell) {
        cell.el.animate([
            { translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '-3px 0' }, { translate: '0 0' }
        ], { duration: 320 });
    }

    // ------------------------------------------------------------------
    // File completion & incentives
    // ------------------------------------------------------------------
    function completeFile() {
        const finished = profile.file.name;
        const wasColdHarbor = finished === 'Cold Harbor';
        const incentive = INCENTIVES[Math.min(profile.filesCompleted, INCENTIVES.length - 1)];
        const repeatIncentive = profile.filesCompleted >= INCENTIVES.length ? INCENTIVES[randInt(0, 3)] : null;
        const award = repeatIncentive || incentive;
        profile.filesCompleted++;
        profile.incentives.push(award.name);
        profile.file = makeFile(profile.filesCompleted, finished);
        save();

        active = false;
        clearSelection();
        sfx.complete();
        document.body.classList.add('file-done');

        // The show's "Praise Kier" end screen, played through Tenor's official embed.
        // If it can't load (offline, blocked), the glowing Lumon globe is shown instead.
        const overlay = L.el('div', 'complete-overlay', `
            <div class="complete-inner">
                <div class="kier-screen">
                    <div class="kier-fallback">${L.LUMON_MARK}</div>
                    <iframe class="kier-video" src="https://tenor.com/embed/${KIER_GIF_ID}" title="Praise Kier"
                        loading="eager" referrerpolicy="no-referrer" allow="autoplay" tabindex="-1"></iframe>
                </div>
                <div class="complete-name">${L.escapeHtml(finished)}</div>
                <div class="complete-pct">100%</div>
                <div class="complete-sub">${wasColdHarbor ? 'The Board thanks you. A celebration has been prepared in your honor.' : 'File complete. Praise Kier.'}</div>
                <button type="button" class="lumon-btn complete-continue">Continue</button>
            </div>`);
        document.body.appendChild(overlay);

        const screen = overlay.querySelector('.kier-screen');
        const video = overlay.querySelector('.kier-video');
        let loaded = false;
        video.addEventListener('load', () => { loaded = true; screen.classList.add('loaded'); });
        // No network, or the embed never arrives: keep the globe
        if (!navigator.onLine) video.remove();
        setTimeout(() => { if (!loaded) video.remove(); }, 6000);

        let done = false;
        const finish = () => {
            if (done) return;
            done = true;
            clearTimeout(autoTimer);
            overlay.classList.add('closing');
            setTimeout(() => overlay.remove(), 600);
            document.body.classList.remove('file-done');
            if (wasColdHarbor) coldHarborEpilogue(() => awardIncentive(award));
            else awardIncentive(award);
        };
        overlay.querySelector('.complete-continue').addEventListener('click', finish);
        // The clip runs about ten seconds; move on once it has played through
        const autoTimer = setTimeout(finish, 12500);
    }

    function coldHarborEpilogue(next) {
        L.modal({
            title: 'Cold Harbor',
            className: 'cold-harbor-modal',
            body: `<p>The lights on the testing floor flicker once, somewhere far below.</p>
                   <p>Mr. Milchick is waiting by the elevator with a cake. Ms. Huang is holding a party hat she does not seem to understand.</p>
                   <p class="modal-foot">You will never know what Cold Harbor was for. That is the point.</p>`,
            buttons: [{ label: 'Accept the cake', primary: true }],
            onClose: next
        });
    }

    function awardIncentive(award) {
        L.modal({
            title: 'Incentive Awarded',
            className: 'incentive-modal',
            body: `<div class="incentive-name">${award.name}</div>
                   <p>${award.desc}</p>
                   <p class="modal-foot">Files refined: ${profile.filesCompleted} · Next file: ${L.escapeHtml(profile.file.name)}</p>`,
            buttons: [{
                label: award.mde ? 'Begin Experience' : award.waffle ? 'Proceed to the Perpetuity Wing' : 'Thank you, Kier',
                primary: true,
                onClick: () => {
                    if (award.mde) setTimeout(() => L.offerMDE(), 300);
                    if (award.waffle) setTimeout(L.waffleParty, 300);
                }
            }],
            onClose: () => setTimeout(showFolder, award.mde || award.waffle ? 600 : 0)
        });
    }

    // ------------------------------------------------------------------
    // Folder screen
    // ------------------------------------------------------------------
    function showFolder() {
        active = false;
        L.setIdleEnabled(false);
        document.body.classList.add('at-folder');
        folderName.textContent = profile.file.name;
        document.getElementById('folder-quote').textContent = pick(L.HANDBOOK_LINES);
        folderScreen.hidden = false;
        folderScreen.classList.remove('opening');
        if (!intro.isConnected) folderBtn.focus({ preventScroll: true });
    }

    function openFolder() {
        if (folderScreen.classList.contains('opening')) return;
        L.audio.ensure();
        sfx.lid();
        folderScreen.classList.add('opening');
        setTimeout(() => {
            folderScreen.hidden = true;
            document.body.classList.remove('at-folder');
            buildBins();
            layout();
            active = true;
            L.setIdleEnabled(true);
            L.audio.startAmbient();
            field.classList.remove('reveal');
            void field.offsetWidth;
            field.classList.add('reveal');
            fillClusters();
            if (!L.store.get('tutorialSeen', false)) {
                L.store.set('tutorialSeen', true);
                setTimeout(showHelp, 900);
            }
        }, 750);
    }
    folderBtn.addEventListener('click', openFolder);

    // ------------------------------------------------------------------
    // Help
    // ------------------------------------------------------------------
    function showHelp() {
        L.modal({
            title: 'How to Refine',
            className: 'help-modal',
            body: `
                <p class="modal-sub">Welcome to Macrodata Refinement. The work is mysterious and important.</p>
                <ol class="help-list">
                    <li>Some numbers are <strong>scary</strong>. You will know them by how they move. They gather in small groups.</li>
                    <li><strong>Drag a box</strong> around a group to select it. Click a single number to add or remove it. Hold Shift to add to a selection.</li>
                    <li><strong>Click a bin</strong> (or press <kbd>1</kbd> to <kbd>5</kbd>) to refine the selection. <kbd>Esc</kbd> clears it.</li>
                    <li>Each bin needs a set amount of each of the Four Tempers: <strong>WO</strong> Woe, <strong>FC</strong> Frolic, <strong>DR</strong> Dread, <strong>MA</strong> Malice. When a bin has enough of a temper, it sends the rest back.</li>
                    <li>Do not refine good numbers. Management notices.</li>
                    <li>Fill all five bins to complete the file and earn an incentive.</li>
                </ol>
                <div class="temper-legend">
                    ${TEMPER_KEYS.map(t => `<div class="legend-item" style="--t: var(--${t.toLowerCase()})">${L.TEMPER_ICONS[t]}<div><span class="scary t-${t} demo">${randInt(0, 9)}</span><b>${t}</b> ${L.TEMPERS[t].name}<small>${L.TEMPER_FIGURES[t]}. ${L.TEMPERS[t].feel}</small></div></div>`).join('')}
                </div>`,
            buttons: [{ label: 'Begin', primary: true }]
        });
    }
    document.getElementById('help-btn').addEventListener('click', showHelp);

    // ------------------------------------------------------------------
    // Keyboard
    // ------------------------------------------------------------------
    document.addEventListener('keydown', e => {
        if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) return;
        if (!folderScreen.hidden && (e.key === 'Enter' || e.key === ' ') && document.activeElement !== folderBtn) {
            openFolder();
            return;
        }
        if (!active || L.modalOpen) return;
        if (/^[1-5]$/.test(e.key)) send(Number(e.key) - 1);
        else if (e.key === 'Escape') clearSelection();
        requestFrame();
    });

    // The header logo: click it nine times
    let logoClicks = [];
    document.getElementById('lumon-logo').addEventListener('click', () => {
        const now = Date.now();
        logoClicks = logoClicks.filter(t => now - t < 5000);
        logoClicks.push(now);
        sfx.tick();
        if (logoClicks.length >= 9) {
            logoClicks = [];
            L.trackFound('ninelogo');
            L.showPrinciples();
        }
    });

    // Rebuild the grid when the window changes shape
    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { clearSelection(); layout(); }, 200);
    });

    // ------------------------------------------------------------------
    // Boot
    // ------------------------------------------------------------------
    buildBins();
    layout();
    // The folder waits behind the intro, so the grid is never seen before the file is opened
    showFolder();

    // The logo draws itself on the terminal, then we go inside the screen
    let booted = false;
    let entering = false;
    function finishIntro() {
        if (booted) return;
        booted = true;
        document.body.classList.remove('booting');
        intro.classList.add('done');
        setTimeout(() => intro.remove(), 550);
        folderBtn.focus({ preventScroll: true });
    }

    function enterSystem() {
        if (entering || booted) return;
        entering = true;
        const rig = document.getElementById('rig');
        const screen = document.getElementById('rig-screen');
        const r = rig.getBoundingClientRect();
        const sc = screen.getBoundingClientRect();
        // Scale until the screen covers the viewport, rounded corners included
        const k = Math.max(innerWidth / sc.width, innerHeight / sc.height) * 1.25;
        const cx = sc.left + sc.width / 2 - r.left;
        const cy = sc.top + sc.height / 2 - r.top;
        const tx = innerWidth / 2 - r.left - cx * k;
        const ty = innerHeight / 2 - r.top - cy * k;
        rig.classList.add('entering');
        rig.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
        setTimeout(() => document.body.classList.remove('booting'), 900);
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(finishIntro, reduce ? 0 : 1500);
    }

    intro.addEventListener('click', () => (entering ? finishIntro() : enterSystem()));
    setTimeout(enterSystem, 3300);
})();
