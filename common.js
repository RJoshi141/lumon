/*
 * LUMON INDUSTRIES · Severed Floor shared terminal services
 * Sound, memos, modals, the Music Dance Experience and assorted
 * matters that are not your concern.
 * Loaded on every page.
 */
(() => {
    'use strict';

    // ------------------------------------------------------------------
    // Storage
    // ------------------------------------------------------------------
    const store = {
        get(key, fallback) {
            try {
                const v = localStorage.getItem('lumon.' + key);
                return v === null ? fallback : JSON.parse(v);
            } catch (e) {
                return fallback;
            }
        },
        set(key, value) {
            try { localStorage.setItem('lumon.' + key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
        }
    };

    const rand = (min, max) => Math.random() * (max - min) + min;
    const randInt = (min, max) => Math.floor(rand(min, max + 1));
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const escapeHtml = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ------------------------------------------------------------------
    // Audio: everything is synthesized, nothing is sampled
    // ------------------------------------------------------------------
    const audio = (() => {
        let ctx = null;
        let master = null;
        let reverb = null;
        let ambient = null;
        let muted = store.get('muted', false);
        const VOLUME = 0.55;

        // A soft, roomy tail: a decaying noise impulse in a convolver
        function makeImpulse(c, seconds, decay) {
            const len = Math.floor(c.sampleRate * seconds);
            const buf = c.createBuffer(2, len, c.sampleRate);
            for (let ch = 0; ch < 2; ch++) {
                const d = buf.getChannelData(ch);
                for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
            }
            return buf;
        }

        function ensure() {
            if (!ctx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return null;
                ctx = new AC();
                master = ctx.createGain();
                master.gain.value = muted ? 0 : VOLUME;
                const comp = ctx.createDynamicsCompressor();
                master.connect(comp).connect(ctx.destination);
                reverb = ctx.createConvolver();
                reverb.buffer = makeImpulse(ctx, 2.2, 3);
                const wet = ctx.createGain();
                wet.gain.value = 0.32;
                reverb.connect(wet).connect(master);
            }
            if (ctx.state === 'suspended') ctx.resume();
            return ctx;
        }

        function tone(freq, dur = 0.08, opts = {}) {
            const { type = 'sine', vol = 0.06, when = 0, slideTo = null, attack = 0.01, wet = true, filter = null } = opts;
            const c = ensure();
            if (!c || muted) return;
            const t = c.currentTime + when;
            const o = c.createOscillator();
            const g = c.createGain();
            o.type = type;
            o.frequency.setValueAtTime(freq, t);
            if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol, t + attack);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            let out = o;
            if (filter) {
                const f = c.createBiquadFilter();
                f.type = 'lowpass';
                f.frequency.value = filter;
                out = o.connect(f);
            }
            out.connect(g);
            g.connect(master);
            if (wet) g.connect(reverb);
            o.start(t);
            o.stop(t + dur + 0.05);
        }

        // Office room tone: filtered brown noise, a faint mains hum and a slow breathing filter
        function startAmbient() {
            const c = ensure();
            if (!c || ambient) return;
            const len = c.sampleRate * 4;
            const buf = c.createBuffer(1, len, c.sampleRate);
            const d = buf.getChannelData(0);
            let last = 0;
            for (let i = 0; i < len; i++) {
                last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
                d[i] = last * 3.5;
            }
            const src = c.createBufferSource();
            src.buffer = buf;
            src.loop = true;
            const lp = c.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.value = 260;
            const lfo = c.createOscillator();
            const lfoGain = c.createGain();
            lfo.frequency.value = 0.07;
            lfoGain.gain.value = 90;
            lfo.connect(lfoGain).connect(lp.frequency);
            const g = c.createGain();
            g.gain.setValueAtTime(0.0001, c.currentTime);
            g.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 4);
            src.connect(lp).connect(g).connect(master);
            const hums = [[60, 0.006], [120, 0.004], [180, 0.0015]].map(([f, v]) => {
                const o = c.createOscillator();
                const hg = c.createGain();
                o.frequency.value = f;
                hg.gain.value = v;
                o.connect(hg).connect(g);
                o.start();
                return o;
            });
            src.start();
            lfo.start();
            ambient = { src, lfo, hums, g };
        }

        let noiseBuffer = null;
        function noise(dur = 0.05, opts = {}) {
            const { vol = 0.04, when = 0, hp = 6000, dur: _d, bp = null, sweepTo = null } = opts;
            const c = ensure();
            if (!c || muted) return;
            if (!noiseBuffer) {
                noiseBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
                const data = noiseBuffer.getChannelData(0);
                for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
            }
            const t = c.currentTime + when;
            const src = c.createBufferSource();
            src.buffer = noiseBuffer;
            const filter = c.createBiquadFilter();
            filter.type = bp ? 'bandpass' : 'highpass';
            filter.frequency.setValueAtTime(bp || hp, t);
            if (bp && sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
            if (bp) filter.Q.value = 2.5;
            const g = c.createGain();
            g.gain.setValueAtTime(vol, t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            src.connect(filter).connect(g).connect(master);
            src.start(t);
            src.stop(t + dur + 0.05);
        }

        return {
            ensure,
            tone,
            noise,
            startAmbient,
            get muted() { return muted; },
            setMuted(m) {
                muted = m;
                store.set('muted', m);
                if (master) master.gain.value = m ? 0 : VOLUME;
                document.querySelectorAll('[data-sound-toggle]').forEach(b => { b.textContent = 'Sound: ' + (m ? 'Off' : 'On'); });
            }
        };
    })();

    // A pentatonic scale keeps every combination of blips pleasant
    const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
    let lastHover = 0;
    const sfx = {
        tick() { audio.tone(1900, 0.025, { vol: 0.012, wet: false }); },
        hover() {
            const now = performance.now();
            if (now - lastHover < 45) return;
            lastHover = now;
            audio.tone(rand(2300, 2700), 0.018, { vol: 0.007, wet: false });
        },
        select() {
            audio.tone(659.25, 0.16, { vol: 0.035 });
            audio.tone(987.77, 0.22, { vol: 0.03, when: 0.06 });
        },
        send() { audio.noise(0.45, { vol: 0.035, bp: 600, sweepTo: 2400 }); },
        numberIn(i) { audio.tone(PENTA[i % PENTA.length], 0.45, { vol: 0.03, type: 'triangle', filter: 2400 }); },
        accept() {
            audio.tone(783.99, 0.6, { vol: 0.03 });
            audio.tone(1174.66, 0.8, { vol: 0.025, when: 0.08 });
        },
        error() {
            audio.tone(196, 0.22, { vol: 0.05, type: 'triangle', filter: 900 });
            audio.tone(185, 0.3, { vol: 0.05, type: 'triangle', filter: 900, when: 0.12 });
        },
        lid() {
            audio.tone(95, 0.22, { vol: 0.07, slideTo: 60, wet: false });
            audio.noise(0.12, { vol: 0.02, bp: 1800, sweepTo: 700 });
        },
        lidClose() {
            audio.tone(80, 0.18, { vol: 0.06, slideTo: 50, wet: false });
            audio.noise(0.06, { vol: 0.03, hp: 3000 });
        },
        ding() { audio.tone(1046.5, 1.4, { vol: 0.045 }); audio.tone(1318.51, 1.4, { vol: 0.03, when: 0.02 }); },
        complete() {
            [261.63, 329.63, 392, 523.25].forEach(f => audio.tone(f, 3.2, { vol: 0.035, attack: 0.6, filter: 1800 }));
            [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => audio.tone(f, 0.7, { vol: 0.035, when: 0.4 + i * 0.12, type: 'triangle' }));
        },
        alarm() { for (let i = 0; i < 6; i++) audio.tone(i % 2 ? 660 : 440, 0.22, { vol: 0.05, type: 'sawtooth', when: i * 0.25 }); },
        glitch() { for (let i = 0; i < 10; i++) audio.tone(rand(80, 2400), 0.04, { vol: 0.03, type: 'square', when: i * 0.05 }); }
    };

    // ------------------------------------------------------------------
    // DOM helpers
    // ------------------------------------------------------------------
    function el(tag, className, html) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (html !== undefined) node.innerHTML = html;
        return node;
    }

    const LUMON_MARK = `
        <svg class="lumon-mark" viewBox="0 0 220 110" aria-hidden="true">
            <defs>
                <mask id="lumon-mark-cut" maskUnits="userSpaceOnUse">
                    <rect width="220" height="110" fill="#fff" />
                    <rect x="30" y="40" width="160" height="30" fill="#000" />
                </mask>
            </defs>
            <g mask="url(#lumon-mark-cut)">
                <ellipse cx="110" cy="55" rx="104" ry="50" />
                <ellipse cx="110" cy="55" rx="74" ry="50" />
                <ellipse cx="110" cy="55" rx="36" ry="50" />
                <line x1="18" y1="34" x2="202" y2="34" />
                <line x1="18" y1="76" x2="202" y2="76" />
            </g>
            <text x="110" y="64" text-anchor="middle">LUMON</text>
        </svg>`;

    // ------------------------------------------------------------------
    // Modals
    // ------------------------------------------------------------------
    let openModals = 0;

    function modal({ title = '', body = '', buttons = [{ label: 'Close' }], className = '', dismissable = true, onClose = null } = {}) {
        const backdrop = el('div', 'lumon-modal-backdrop ' + className);
        const box = el('div', 'lumon-modal');
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        if (title) box.appendChild(el('div', 'lumon-modal-title', title));
        const bodyEl = el('div', 'lumon-modal-body');
        if (typeof body === 'string') bodyEl.innerHTML = body; else if (body) bodyEl.appendChild(body);
        box.appendChild(bodyEl);
        const actions = el('div', 'lumon-modal-actions');
        box.appendChild(actions);
        backdrop.appendChild(box);

        let closed = false;
        function close() {
            if (closed) return;
            closed = true;
            openModals--;
            document.removeEventListener('keydown', onKey, true);
            backdrop.classList.add('closing');
            setTimeout(() => backdrop.remove(), 250);
            if (onClose) onClose();
        }
        function onKey(e) {
            if (e.key === 'Escape' && dismissable) { e.stopPropagation(); close(); }
        }

        buttons.forEach(b => {
            const btn = el('button', 'lumon-btn' + (b.primary ? ' primary' : ''), escapeHtml(b.label));
            btn.type = 'button';
            btn.addEventListener('click', () => {
                const keepOpen = b.onClick ? b.onClick(close, bodyEl) === false : false;
                if (!keepOpen) close();
            });
            actions.appendChild(btn);
        });
        if (dismissable) {
            backdrop.addEventListener('pointerdown', e => { if (e.target === backdrop) close(); });
        }

        document.addEventListener('keydown', onKey, true);
        document.body.appendChild(backdrop);
        openModals++;
        const focusTarget = box.querySelector('textarea, input, .lumon-btn.primary, .lumon-btn');
        if (focusTarget) setTimeout(() => focusTarget.focus(), 50);
        return { close, root: backdrop, body: bodyEl, actions };
    }

    // ------------------------------------------------------------------
    // Memos (toasts)
    // ------------------------------------------------------------------
    let memoStack = null;
    function memo(text, { from = 'Lumon Industries', duration = 6000, tone = '' } = {}) {
        if (!memoStack) {
            memoStack = el('div', 'memo-stack');
            memoStack.setAttribute('aria-live', 'polite');
            document.body.appendChild(memoStack);
        }
        const m = el('div', 'memo ' + tone,
            `<div class="memo-from">${escapeHtml(from)}</div><div class="memo-text">${text}</div>`);
        memoStack.appendChild(m);
        sfx.tick();
        setTimeout(() => {
            m.classList.add('leaving');
            setTimeout(() => m.remove(), 400);
        }, duration);
        return m;
    }

    // ------------------------------------------------------------------
    // Canon
    // ------------------------------------------------------------------
    const CORE_PRINCIPLES = [
        ['Vision', 'See the work whole, even when shown only a part.'],
        ['Verve', 'Refine with vigor. Lethargy is a temper of its own.'],
        ['Wit', 'A quick mind is a gift from Kier. Do not waste it on questions.'],
        ['Cheer', 'Smile. Your face belongs to the company for eight hours.'],
        ['Humility', 'You are a part. Be glad of it.'],
        ['Benevolence', 'Be kind to your colleagues, and kinder to your supervisors.'],
        ['Nimbleness', 'Move swiftly between the numbers, and between the halls.'],
        ['Probity', 'Be honest in all things. Report what is reportable.'],
        ['Wiles', 'Be clever on the company\u2019s behalf, never your own.']
    ];

    const TEMPERS = {
        WO: { name: 'Woe', feel: 'Sinks, slow and heavy. A sadness that pulls the numbers down.' },
        FC: { name: 'Frolic', feel: 'Hops and bounces. Mirth that cannot sit still.' },
        DR: { name: 'Dread', feel: 'Trembles, small and fast. The shiver before a bad thing.' },
        MA: { name: 'Malice', feel: 'Still, then a sudden jerk. A twitch with intent.' }
    };

    // ------------------------------------------------------------------
    // 8-bit pixel art. A grid of palette letters becomes a crisp SVG,
    // merging horizontal runs so it stays small.
    // ------------------------------------------------------------------
    function gridToSVG(rows, palette, className = 'pixel-art', label = '') {
        const h = rows.length;
        const w = rows[0].length;
        let rects = '';
        for (let y = 0; y < h; y++) {
            let x = 0;
            while (x < w) {
                const ch = rows[y][x];
                const col = palette[ch];
                if (!col) { x++; continue; }
                let run = 1;
                while (x + run < w && rows[y][x + run] === ch) run++;
                rects += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${col}"/>`;
                x += run;
            }
        }
        const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
        return `<svg class="${className}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" ${aria}>${rects}</svg>`;
    }

    // The Four Tempers as the dancers wear them at the waffle party:
    // the Gaunt Bride (Woe), the Jester (Frolic), the Crone (Dread) and the Ram (Malice).
    const TEMPER_FIGURES = { WO: 'The Gaunt Bride', FC: 'The Jester', DR: 'The Crone', MA: 'The Ram' };
    const TEMPER_SPRITES = {
        WO: {
            rows: [
                '......wwww......',
                '....wwwwwwww....',
                '...wwwwwwwwww...',
                '...wwssssssww...',
                '..wwwsksskswwww.',
                '..wwwcssssswwww.',
                '..wwwsskksswwww.',
                '..wwwsksskswwww.',
                '..wwwwsssswwww..',
                '.wwwwwwsswwwwww.',
                '.wwwwwwwwwwwwww.',
                'wwwwwwwwwwwwwwww',
                'wwwgwwwwwwwwgwww',
                'wwwgwwwwwwwwgwww',
                'wwgwwwwwwwwwwgww',
                'wwgwwwwwwwwwwgww'
            ],
            palette: { w: 'rgba(233, 238, 245, 0.88)', s: '#F1C9A5', k: '#3A2A3A', c: '#7FD4F0', g: '#AEB9C8' }
        },
        FC: {
            rows: [
                '.r............r.',
                '.bb..........rr.',
                '..bb........rr..',
                '..bbb.yyyy.rrr..',
                '...bbbyyyyrrr...',
                '....yyyyyyyy....',
                '....wwwwwwww....',
                '....wkwwwwkw....',
                '....wwwwwwww....',
                '....wrwwwwrw....',
                '....wkwwwwkw....',
                '.....wkkkkw.....',
                '......wwww......',
                '...rrbbrrbbrr...',
                '..rrbbrrbbrrbb..',
                '.bbrrbbrrbbrrbb.'
            ],
            palette: { r: '#D23A3A', b: '#2A2438', y: '#E2CF58', w: '#F3EFE6', k: '#2A1D2A' }
        },
        DR: {
            rows: [
                '.....hhhhhh.....',
                '...hhhhhhhhhh...',
                '..hhhhhhhhhhhh..',
                '.hhhhqqqqqqhhhh.',
                '.hhhqqqqqqqqhhh.',
                '.hhhqkkqqkkqhhh.',
                '.hhhqkkqqkkqhhh.',
                'hhhhqqqqnqqqhhhh',
                'hhhhqqqqqqqqhhhh',
                'hhhhqqqkkqqqhhhh',
                'hhh.qqqkkqqq.hhh',
                'hh...qqqqqq...hh',
                'h....bbbbbb....h',
                '...bbbbbbbbbb...',
                '..bbbbbbbbbbbb..',
                '.bbbbbbbbbbbbbb.'
            ],
            palette: { h: '#EEF0F4', q: '#D9CFC2', k: '#241C24', n: '#A89888', b: '#22202C' }
        },
        MA: {
            rows: [
                '................',
                '..nnn......nnn..',
                '.nn.nn....nn.nn.',
                '.n...nwwwwn...n.',
                '.n..nwwwwwwn..n.',
                '..nnnwwwwwwnnn..',
                '...wkkwwwwkkw...',
                '....wwkwwkww....',
                '....wwwwwwww....',
                '.....wwwwww.....',
                '.....wwwwww.....',
                '.....wpwwpw.....',
                '......wwww......',
                '......wkkw......',
                '.....bbbbbb.....',
                '...bbbbbbbbbb...'
            ],
            palette: { n: '#C9A46A', w: '#F2EEE4', k: '#241C24', p: '#E89AA8', b: '#4A3030' }
        }
    };
    const TEMPER_ICONS = {};
    Object.entries(TEMPER_SPRITES).forEach(([k, sp]) => {
        TEMPER_ICONS[k] = gridToSVG(sp.rows, sp.palette, 'temper-icon pixel-art', TEMPER_FIGURES[k]);
    });

    const COMPLIANCE_STATEMENT = 'Forgive me for the harm I have caused this world. None may atone for my actions but me, and only in Kier can I be forgiven.';

    const HANDBOOK_LINES = [
        'The work is mysterious and important.',
        'Please try to enjoy each fact equally.',
        'Kier, chosen one, Kier, our founder.',
        'Tame in me the tempers four.',
        'Let not weakness live in your veins.',
        'Your outie is doing well. You need not worry for them.',
        'A handshake is available upon request.',
        'Refinement is clarity. Compliance is contentment.',
        'The remembered man does not decay.',
        'Be content in your work, for your work is content.'
    ];

    const SUPERVISOR_MEMOS = [
        ['Mr. Milchick', 'Reminder: the Music Dance Experience is a privilege, not a right.'],
        ['Mr. Milchick', 'A handshake is available upon request.'],
        ['Mr. Milchick', 'Please refrain from discussing your outie in shared spaces.'],
        ['Ms. Cobel', 'Quarterly numbers are being reviewed. Refine accordingly.'],
        ['Optics & Design', 'A new painting has been hung in the hallway. Please do not stare at it.'],
        ['Wellness', 'Ms. Casey has availability this afternoon. Your attendance is not optional.'],
        ['Mammalians Nurturable', 'If you hear bleating, it is not your concern.'],
        ['Lumon Industries', 'The Board is pleased. Probably.'],
        ['Lumon Industries', 'Melon bar has been postponed until further notice.'],
        ['Mr. Milchick', 'The egg bar will be open briefly. Please take only your allotted eggs.']
    ];

    // ------------------------------------------------------------------
    // Music Dance Experience
    // ------------------------------------------------------------------
    const GENRES = {
        'Defiant Jazz': { bpm: 150, swing: 0.33, wave: 'triangle', root: 110, bass: [0, 4, 7, 9, 10, 9, 7, 4, 5, 9, 12, 9, 7, 5, 4, 2], kick: [0, 8], snare: [4, 12], hat: [0, 3, 4, 7, 8, 11, 12, 15], stab: [6, 14] },
        'Combative Electronic': { bpm: 138, swing: 0, wave: 'sawtooth', root: 55, bass: [0, 0, 12, 0, 0, 12, 0, 10, 0, 0, 12, 0, 7, 0, 10, 12], kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], stab: [] },
        'Effervescent Pop': { bpm: 120, swing: 0, wave: 'square', root: 110, bass: [0, 0, 7, 7, 9, 9, 7, 7, 5, 5, 4, 4, 2, 2, 0, 0], kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], stab: [2, 10] },
        'Contemplative Folk': { bpm: 96, swing: 0.15, wave: 'sine', root: 110, bass: [0, 7, 12, 7, 5, 9, 12, 9, 3, 7, 10, 7, 7, 11, 14, 11], kick: [0], snare: [8], hat: [4, 12], stab: [0, 8] }
    };

    let mdeState = null;

    function startMDE(genreName, seconds = 30) {
        stopMDE(true);
        const genre = GENRES[genreName] || GENRES['Defiant Jazz'];
        audio.ensure();
        const slug = genreName.toLowerCase().replace(/[^a-z]+/g, '-');
        document.body.classList.add('mde', 'mde-' + slug);

        const banner = el('div', 'mde-banner',
            `<span class="mde-title">Music Dance Experience</span>
             <span class="mde-genre">${escapeHtml(genreName)}</span>
             <span class="mde-timer">0:${String(seconds).padStart(2, '0')}</span>
             <button type="button" class="lumon-btn">End Experience</button>`);
        banner.querySelector('button').addEventListener('click', () => stopMDE());
        document.body.appendChild(banner);

        const stepMs = 60000 / genre.bpm / 4;
        let step = 0;
        let remaining = seconds;
        const freq = n => genre.root * Math.pow(2, n / 12);

        const interval = setInterval(() => {
            const s = step % 16;
            const swingDelay = (s % 2 === 1) ? genre.swing * stepMs / 1000 : 0;
            if (genre.kick.includes(s)) {
                audio.tone(150, 0.25, { vol: 0.12, slideTo: 40 });
                document.body.classList.add('beat');
                setTimeout(() => document.body.classList.remove('beat'), 110);
            }
            if (genre.snare.includes(s)) audio.noise(0.14, { vol: 0.06, hp: 1500, when: swingDelay });
            if (genre.hat.includes(s)) audio.noise(0.04, { vol: 0.025, hp: 8000, when: swingDelay });
            const quarter = genreName === 'Defiant Jazz' ? s % 4 === 0 : s % 2 === 0;
            if (quarter) audio.tone(freq(genre.bass[s] - 12), stepMs / 1000 * 1.8, { vol: 0.07, type: genre.wave === 'sine' ? 'sine' : 'triangle' });
            if (genre.stab.includes(s)) {
                [0, 4, 7, 10].forEach(n => audio.tone(freq(genre.bass[s] + n + 12), 0.18, { vol: 0.022, type: genre.wave, when: swingDelay }));
            }
            step++;
        }, stepMs);

        const countdown = setInterval(() => {
            remaining--;
            const t = banner.querySelector('.mde-timer');
            if (t) t.textContent = '0:' + String(Math.max(0, remaining)).padStart(2, '0');
            if (remaining <= 0) stopMDE();
        }, 1000);

        mdeState = { interval, countdown, banner, slug };
    }

    function stopMDE(silent) {
        if (!mdeState) return;
        clearInterval(mdeState.interval);
        clearInterval(mdeState.countdown);
        mdeState.banner.remove();
        document.body.classList.remove('mde', 'mde-' + mdeState.slug, 'beat');
        mdeState = null;
        if (!silent) memo('Your Music Dance Experience has concluded. Please return to your work.', { from: 'Mr. Milchick' });
    }

    function offerMDE(intro) {
        const body = el('div', 'mde-offer');
        body.innerHTML = `<p>${intro || 'Congratulations. You have earned a Music Dance Experience. Please select a genre.'}</p>
            <div class="genre-list">${Object.keys(GENRES).map(g => `<button type="button" class="lumon-btn genre" data-genre="${g}">${g}</button>`).join('')}</div>`;
        const m = modal({ title: 'Music Dance Experience', body, buttons: [{ label: 'Decline' }] });
        body.querySelectorAll('.genre').forEach(btn => btn.addEventListener('click', () => {
            m.close();
            startMDE(btn.dataset.genre);
        }));
    }

    // ------------------------------------------------------------------
    // Full-screen events
    // ------------------------------------------------------------------
    function flashOverlay(className, html, duration) {
        const o = el('div', 'event-overlay ' + className, html);
        document.body.appendChild(o);
        if (duration) setTimeout(() => { o.classList.add('closing'); setTimeout(() => o.remove(), 600); }, duration);
        return o;
    }

    function showPrinciples() {
        sfx.ding();
        modal({
            title: 'The Nine Core Principles',
            className: 'principles-modal',
            body: `<p class="modal-sub">As set down by Kier Eagan, for the betterment of all who toil.</p>
                <ol class="principles">${CORE_PRINCIPLES.map(([n, d]) => `<li><strong>${n}</strong><span>${d}</span></li>`).join('')}</ol>`,
            buttons: [{ label: 'Praise Kier', primary: true }]
        });
    }

    function praiseKier() {
        sfx.ding();
        flashOverlay('kier-overlay',
            `${LUMON_MARK}<div class="kier-line">Praise Kier.</div><div class="kier-sub">${escapeHtml(pick(HANDBOOK_LINES))}</div>`, 4200);
    }

    function breakRoom(reason) {
        let attempts = 0;
        const body = el('div', 'break-room');
        body.innerHTML = `
            <p class="br-reason">${escapeHtml(reason || 'You have been referred to the Break Room.')}</p>
            <p>Please read the compliance statement aloud, and type it as you read. The session concludes when the statement is sincerely meant.</p>
            <blockquote class="br-statement">${COMPLIANCE_STATEMENT}</blockquote>
            <textarea class="br-input" rows="4" spellcheck="false" aria-label="Compliance statement"></textarea>
            <p class="br-feedback" aria-live="assertive"></p>`;
        sfx.alarm();
        const m = modal({
            title: 'The Break Room',
            className: 'break-room-modal',
            body,
            dismissable: false,
            buttons: [{
                label: 'Submit Statement', primary: true, onClick: () => {
                    attempts++;
                    const input = body.querySelector('.br-input');
                    const score = similarity(input.value, COMPLIANCE_STATEMENT);
                    const fb = body.querySelector('.br-feedback');
                    if (attempts >= 2 && score >= 0.85 || attempts >= 5) {
                        fb.textContent = attempts >= 5 ? 'Your sincerity has been noted. You may return to work.' : 'Thank you. You may return to work.';
                        sfx.accept();
                        setTimeout(() => m.close(), 1600);
                        return false;
                    }
                    sfx.error();
                    fb.textContent = 'Again.' + (attempts === 1 ? ' (You did not mean it.)' : score < 0.85 ? ' (Accuracy is a form of sincerity.)' : '');
                    input.value = '';
                    input.focus();
                    body.classList.remove('shake');
                    void body.offsetWidth;
                    body.classList.add('shake');
                    return false;
                }
            }]
        });
        return m;
    }

    function similarity(a, b) {
        const words = s => s.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean);
        const x = words(a);
        const y = words(b);
        if (!y.length) return 0;
        // Longest common subsequence over words
        const dp = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
        for (let i = 1; i <= x.length; i++) {
            for (let j = 1; j <= y.length; j++) {
                dp[i][j] = x[i - 1] === y[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        return dp[x.length][y.length] / Math.max(y.length, x.length);
    }

    const WELLNESS_FACTS = [
        'Your outie is generous.',
        'Your outie is well liked by acquaintances.',
        'Your outie can hold their breath for a long time.',
        'Your outie has a pleasant singing voice.',
        'Your outie once helped a stranger carry groceries.',
        'Your outie is an accomplished sleeper.',
        'Your outie enjoys the smell of rain.',
        'Your outie has never been to a waffle party.',
        'Your outie owns a hat.'
    ];

    function wellness() {
        const facts = [...WELLNESS_FACTS].sort(() => Math.random() - 0.5).slice(0, 5);
        let i = 0;
        const body = el('div', 'wellness',
            `<p class="wellness-intro">Please sit in the chair. Try to enjoy each fact equally, and do not show preference for any over the others.</p>
             <p class="wellness-fact" aria-live="polite"></p>
             <p class="wellness-count"></p>`);
        const show = () => {
            body.querySelector('.wellness-fact').textContent = facts[i];
            body.querySelector('.wellness-count').textContent = `Fact ${i + 1} of ${facts.length}`;
            sfx.tick();
        };
        modal({
            title: 'Wellness Session',
            className: 'wellness-modal',
            body,
            buttons: [{
                label: 'Next Fact', primary: true, onClick: (close, b) => {
                    i++;
                    if (i >= facts.length) {
                        b.querySelector('.wellness-fact').textContent = 'Your wellness session is complete. You are now well.';
                        b.querySelector('.wellness-count').textContent = '';
                        setTimeout(close, 2200);
                        return false;
                    }
                    show();
                    return false;
                }
            }]
        });
        show();
    }

    function overtimeContingency() {
        sfx.alarm();
        const o = flashOverlay('overtime-overlay', `
            <div class="ot-warning">Overtime Contingency</div>
            <div class="ot-sub">Activated</div>
            <div class="ot-outside">
                <p>You are standing in a kitchen you have never seen.</p>
                <p>A child is calling you by a name you do not know.</p>
                <p class="ot-whisper">They are not your colleagues. They are your family.</p>
            </div>`, 0);
        setTimeout(() => o.classList.add('phase-2'), 1600);
        setTimeout(() => {
            o.classList.add('closing');
            setTimeout(() => {
                o.remove();
                memo('Overtime Contingency disengaged. You have not left the severed floor. Nothing happened.', { from: 'Security', tone: 'alert' });
            }, 600);
        }, 7600);
    }

    function reintegrate() {
        sfx.glitch();
        document.body.classList.add('glitching');
        const frags = ['a hallway that never ends', 'Gemma?', 'the goats were real', 'cake and a birthday', 'Ms. Casey', 'who is Mark Scout', 'the elevator remembers', 'it\u2019s a code'];
        const o = flashOverlay('reintegration-overlay',
            frags.map(f => `<span style="left:${randInt(5, 75)}%;top:${randInt(10, 85)}%;animation-delay:${rand(0, 1.6).toFixed(2)}s">${f}</span>`).join(''), 3400);
        setTimeout(() => document.body.classList.remove('glitching'), 3400);
        return o;
    }

    function irvingCorridor() {
        flashOverlay('corridor-overlay',
            `<div class="corridor">${Array.from({ length: 12 }, (_, i) => `<span style="--i:${i}"></span>`).join('')}<div class="corridor-door"></div></div>
             <p class="corridor-caption">Irving keeps painting the same hallway. Nobody has asked why.</p>`, 5000);
    }

    function goat() {
        const g = el('pre', 'goat', '   _))\n  /* \\     _~\n  `\\=/\\___/\n      |\\  /\\\n     _/ \\_/ \\_');
        document.body.appendChild(g);
        audio.tone(330, 0.5, { vol: 0.05, type: 'sawtooth', slideTo: 290 });
        memo('A goat has been spotted on the severed floor. It is not your concern.', { from: 'Mammalians Nurturable' });
        setTimeout(() => g.remove(), 9000);
    }

    function waffleParty() {
        sfx.complete();
        flashOverlay('waffle-overlay', `
            <div class="waffle"></div>
            <div class="waffle-title">Waffle Party</div>
            <p>You have been selected for the quarterly Waffle Party.</p>
            <p>Please proceed to the Perpetuity Wing. Masks will be provided.</p>`, 6000);
    }

    function perpetuityWing() {
        sfx.ding();
        modal({
            title: 'The Perpetuity Wing',
            className: 'perpetuity-modal',
            body: `<p class="modal-sub">Here, Kier lives on.</p>
                <ul class="exhibits">
                    <li><strong>Gallery of the Eagan line</strong><span>Portraits of every CEO since the founder, painted with uncommon care.</span></li>
                    <li><strong>Kier\u2019s bedchamber (wax)</strong><span>Recreated faithfully. Please do not touch the figure.</span></li>
                    <li><strong>The founder\u2019s desk</strong><span>Where the Four Tempers were first written down.</span></li>
                    <li><strong>The animatronic Kier</strong><span>Speaks on the hour. Do not answer back.</span></li>
                    <li><strong>The waffle room</strong><span>Access is limited to quarterly award winners.</span></li>
                </ul>
                <p class="modal-foot">You found a wing that is closed to most refiners. Tell no one.</p>`,
            buttons: [{ label: 'Leave quietly', primary: true }]
        });
    }

    // ------------------------------------------------------------------
    // Typed easter eggs. Listen for words typed anywhere on the page.
    // ------------------------------------------------------------------
    const EGGS = {
        praisekier: praiseKier,
        kier: praiseKier,
        defiantjazz: () => startMDE('Defiant Jazz'),
        mde: () => offerMDE('A Music Dance Experience has been authorized. Please select a genre.'),
        waffle: waffleParty,
        breakroom: () => breakRoom('You have asked for the Break Room. This is unusual, and it has been noted.'),
        wellness: wellness,
        casey: wellness,
        overtime: overtimeContingency,
        petey: reintegrate,
        reintegrate: reintegrate,
        irving: irvingCorridor,
        goat: goat,
        goats: goat,
        emile: goat,
        perpetuity: perpetuityWing,
        legacy: () => { if (!/legacy\.html$/.test(location.pathname)) location.href = 'legacy.html'; },
        principles: showPrinciples,
        milchick: () => memo('Devour feculence.', { from: 'Mr. Milchick' }),
        handshake: () => memo('Your handshake request has been approved. Please wait at your desk.', { from: 'Mr. Milchick' }),
        cobel: () => memo('Your neighbor Mrs. Selvig stopped by. She would like to know whether you\u2019ve been sleeping.', { from: 'Front Desk' }),
        selvig: () => memo('Who? There is no one by that name on the severed floor.', { from: 'Ms. Cobel' }),
        helly: () => memo('\u201CI am a person. You are not.\u201D', { from: 'Recorded message from your outie', tone: 'alert' }),
        helena: () => memo('Ms. Eagan is not on the severed floor. Why do you ask?', { from: 'Mr. Milchick', tone: 'alert' }),
        dylan: () => memo('Dylan G. has earned another finger trap. He would like everyone to know.', { from: 'MDR' }),
        burt: () => memo('Optics & Design would like to remind MDR that O&D is fine and you should not visit.', { from: 'Burt G.' }),
        ortbo: () => memo('Outdoor Retreat & Team-Building Occurrence has been scheduled. Pack layers.', { from: 'Mr. Milchick' }),
        eggbar: () => memo('An egg bar has been placed in the break area. Please do not take more than your allotted eggs.', { from: 'Lumon Industries' }),
        melonbar: () => memo('A melon bar has been approved for the next quarter. Do not get excited.', { from: 'Ms. Cobel' }),
        coldharbor: () => memo('That file is not yet assigned to you.', { from: 'Lumon Industries', tone: 'alert' }),
        lexington: () => memo('There is no letter. Please return to your work.', { from: 'Lumon Industries', tone: 'alert' }),
        outie: () => memo('Your outie is doing well. You need not worry about them.', { from: 'Wellness' }),
        innie: () => memo('You are an innie. That is a good thing to be.', { from: 'Wellness' }),
        severance: () => memo('The procedure is safe, reversible, and kind.', { from: 'Lumon Industries' })
    };
    const EGG_KEYS = Object.keys(EGGS).sort((a, b) => b.length - a.length);
    let typed = '';
    let lastKeyTime = 0;
    let lastEggTime = 0;

    const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiPos = 0;

    function trackFound(key) {
        const found = store.get('eggs', []);
        if (!found.includes(key)) {
            found.push(key);
            store.set('eggs', found);
        }
    }

    document.addEventListener('keydown', e => {
        const target = e.target;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;

        // Konami code leads to the Perpetuity Wing
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (k === KONAMI[konamiPos]) {
            konamiPos++;
            if (konamiPos === KONAMI.length) {
                konamiPos = 0;
                trackFound('konami');
                perpetuityWing();
            }
        } else {
            konamiPos = k === KONAMI[0] ? 1 : 0;
        }

        if (!/^[a-z]$/i.test(e.key)) return;
        const now = Date.now();
        if (now - lastKeyTime > 2500) typed = '';
        lastKeyTime = now;
        typed = (typed + e.key.toLowerCase()).slice(-24);

        if (now - lastEggTime < 800) return;
        for (const key of EGG_KEYS) {
            if (typed.endsWith(key)) {
                // "kier" is contained in "praisekier": let the longer one win
                typed = '';
                lastEggTime = now;
                trackFound(key);
                EGGS[key]();
                break;
            }
        }
    });

    // ------------------------------------------------------------------
    // Code detector: nothing leaves the severed floor
    // ------------------------------------------------------------------
    document.addEventListener('copy', e => {
        if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) return;
        e.preventDefault();
        sfx.alarm();
        trackFound('codedetector');
        memo('CODE DETECTOR: outgoing written material detected. Please leave all writing on the severed floor.', { from: 'Security', tone: 'alert' });
    });

    // ------------------------------------------------------------------
    // Idle screensaver: the Lumon globe from the terminals
    // ------------------------------------------------------------------
    const IDLE_MS = 75000;
    let idleTimer = null;
    let saver = null;
    let idleEnabled = true;

    function resetIdle() {
        if (saver) {
            saver.remove();
            saver = null;
        }
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
            if (!idleEnabled || openModals > 0 || mdeState) return resetIdle();
            saver = el('div', 'screensaver', `<div class="saver-mark">${LUMON_MARK}</div>`);
            document.body.appendChild(saver);
        }, IDLE_MS);
    }
    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, resetIdle, { passive: true }));
    resetIdle();

    // ------------------------------------------------------------------
    // Elevator transitions between departments
    // ------------------------------------------------------------------
    function elevatorDoors(closing) {
        const doors = el('div', 'elevator ' + (closing ? 'closing' : 'opening'),
            '<div class="door left"></div><div class="door right"></div>');
        document.body.appendChild(doors);
        return doors;
    }

    document.addEventListener('click', e => {
        const a = e.target.closest && e.target.closest('a[data-elevator]');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        elevatorDoors(true);
        sfx.ding();
        try { sessionStorage.setItem('lumon.elevator', '1'); } catch (err) { /* ignore */ }
        setTimeout(() => { window.location.href = a.href; }, reducedMotion ? 50 : 900);
    });

    function arriveByElevator() {
        let arrived = false;
        try {
            arrived = sessionStorage.getItem('lumon.elevator') === '1';
            sessionStorage.removeItem('lumon.elevator');
        } catch (err) { /* ignore */ }
        if (!arrived) return false;
        const doors = elevatorDoors(false);
        setTimeout(() => doors.remove(), 1200);
        return true;
    }

    // ------------------------------------------------------------------
    // Ambient touches
    // ------------------------------------------------------------------
    const originalTitle = document.title;
    document.addEventListener('visibilitychange', () => {
        document.title = document.hidden ? 'Please return to your work.' : originalTitle;
    });

    document.addEventListener('click', e => {
        const t = e.target.closest && e.target.closest('[data-sound-toggle]');
        if (!t) return;
        audio.ensure();
        audio.setMuted(!audio.muted);
        if (!audio.muted) sfx.select();
    });

    function startMemos() {
        const next = () => setTimeout(() => {
            if (openModals === 0 && !mdeState && !document.hidden) {
                const [from, text] = pick(SUPERVISOR_MEMOS);
                memo(text, { from });
            }
            next();
        }, rand(150000, 300000));
        next();
    }

    console.log('%cLUMON', 'font: bold 32px sans-serif; letter-spacing: 10px; color: #C8F4FC; background: #01223D; padding: 8px 20px;');
    console.log('%cThe inspector is not part of your work. Please close it and return to your desk.\nIf you are looking for secrets, try typing words that matter to you. Kier is listening.', 'color: #C8F4FC; font-family: monospace;');

    document.addEventListener('DOMContentLoaded', () => {
        audio.setMuted(audio.muted);
        arriveByElevator();
        startMemos();
    });

    // ------------------------------------------------------------------
    // Public API
    // ------------------------------------------------------------------
    window.Lumon = {
        store, audio, sfx, modal, memo, el, escapeHtml,
        rand, randInt, pick,
        LUMON_MARK, CORE_PRINCIPLES, TEMPERS, TEMPER_FIGURES, TEMPER_ICONS, TEMPER_SPRITES, gridToSVG, HANDBOOK_LINES, COMPLIANCE_STATEMENT,
        startMDE, stopMDE, offerMDE, breakRoom, showPrinciples, praiseKier,
        waffleParty, wellness, reintegrate, overtimeContingency, perpetuityWing,
        trackFound,
        get eggCount() { return store.get('eggs', []).length; },
        totalEggs: Object.keys(EGGS).length + 2,
        setIdleEnabled(v) { idleEnabled = v; },
        get modalOpen() { return openModals > 0; },
        get mdeActive() { return !!mdeState; }
    };
})();
