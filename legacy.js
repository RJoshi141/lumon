/*
 * Legacy Terminal: Bead Refinement.
 * Beads drift along the top row. Press the key (or click the slot) above a rod
 * to drop the bead onto it. Fill every rod exactly to its mark; overfilling
 * spills the rod. The drift speeds up each level.
 */
(() => {
    'use strict';
    const L = window.Lumon;
    const N = 12;
    const KEYS = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'];
    const GLYPHS = ['B', 'X', 'U', 'E', '◫', '⊞', '⊟', '▣', '◩', '⊠'];
    const SHIFT = 12;

    const saved = L.store.get('legacy2', { level: 1 });
    let level = saved.level;
    let feed = [];
    let target = [];
    let stack = [];
    let timer = null;
    let locked = false;
    let lastDrop = -1;

    const $ = id => document.getElementById(id);
    const feedEl = $('lg-feed');
    const rodsEl = $('lg-rods');
    const statusEl = $('lg-status');

    const save = () => L.store.set('legacy2', { level });
    const speed = () => Math.max(320, 950 - (level - 1) * 60);
    const status = t => { statusEl.textContent = t; };

    function newLevel() {
        locked = false;
        const maxH = Math.min(2 + Math.floor(level / 3), 5);
        do {
            target = Array.from({ length: N }, () => (Math.random() < 0.35 ? 0 : L.randInt(1, maxH)));
        } while (target.reduce((a, b) => a + b, 0) < 6);
        stack = new Array(N).fill(0);
        feed = Array.from({ length: N }, () => (Math.random() < 0.55 ? 1 : 0));
        $('lg-glyphs').textContent = Array.from({ length: 6 }, () => L.pick(GLYPHS)).join(' ');
        $('lg-level').textContent = String(level).padStart(2, '0');
        status('DROP BEADS ONTO THE RODS. FILL EACH ROD TO ITS MARK.');
        render();
        clearInterval(timer);
        timer = setInterval(drift, speed());
    }

    // The top row drifts one slot to the left; a new slot enters on the right
    function drift() {
        if (L.modalOpen || document.hidden || locked) return;
        feed.shift();
        feed.push(Math.random() < 0.55 ? 1 : 0);
        renderFeed();
    }

    function renderFeed() {
        feedEl.innerHTML = feed.map((b, i) =>
            `<button type="button" class="slot${b ? ' bead' : ''}" data-i="${i}" aria-label="Slot ${i + 1}: ${b ? 'bead' : 'empty'}">${b ? 'o' : '|'}</button>`).join('');
    }

    function renderRods() {
        rodsEl.innerHTML = target.map((t, i) => {
            const h = Math.max(t, stack[i]);
            let beads = '';
            for (let k = 0; k < h; k++) {
                const filled = k < stack[i];
                const cls = filled ? (k === stack[i] - 1 && i === lastDrop ? 'b on drop' : 'b on') : 'b mark';
                beads += `<span class="${cls}">o</span>`;
            }
            const state = stack[i] === t ? (t ? ' full' : ' none') : '';
            return `<div class="rod${state}">${beads}</div>`;
        }).join('');
        lastDrop = -1;
    }

    function render() {
        renderFeed();
        renderRods();
        $('lg-keys').innerHTML = KEYS.map(k => `<span>${k.toUpperCase()}</span>`).join('');
    }

    function drop(i) {
        if (locked) return;
        if (!feed[i]) {
            L.sfx.tick();
            return;
        }
        feed[i] = 0;
        stack[i]++;
        lastDrop = i;
        if (stack[i] > target[i]) {
            L.sfx.error();
            status(`ROD ${String(i + 1).padStart(2, '0')} OVERFILLED. THE BEADS HAVE SPILLED.`);
            stack[i] = 0;
            lastDrop = -1;
        } else {
            L.sfx.numberIn(stack[i]);
            if (stack[i] === target[i]) status(`ROD ${String(i + 1).padStart(2, '0')} REFINED.`);
        }
        renderFeed();
        renderRods();
        if (stack.every((h, j) => h === target[j])) complete();
    }

    function complete() {
        locked = true;
        clearInterval(timer);
        L.sfx.accept();
        rodsEl.classList.add('done');
        const finished = level >= SHIFT;
        status(finished ? 'SHIFT COMPLETE. THE BOARD IS PLEASED. PRAISE KIER.' : `LEVEL ${String(level).padStart(2, '0')} REFINED.`);
        if (finished) {
            L.sfx.complete();
            L.memo('Twelve levels refined on legacy hardware. Your diligence has been noted in your permanent file.', { from: 'Mr. Milchick' });
            level = 1;
        } else {
            level++;
        }
        save();
        setTimeout(() => { rodsEl.classList.remove('done'); newLevel(); }, 1800);
    }

    feedEl.addEventListener('click', e => {
        const s = e.target.closest('.slot');
        if (s) drop(Number(s.dataset.i));
    });

    document.addEventListener('keydown', e => {
        if (L.modalOpen || e.metaKey || e.ctrlKey || e.altKey) return;
        const i = KEYS.indexOf(e.key.toLowerCase());
        if (i >= 0) { e.preventDefault(); drop(i); }
    });

    $('lg-reset').addEventListener('click', () => {
        L.sfx.tick();
        newLevel();
    });

    newLevel();
    $('legacy-screen').focus({ preventScroll: true });
})();
