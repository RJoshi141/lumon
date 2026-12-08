/*
 * Personnel Files: the security office console.
 * ID cards on the left, a command terminal on the right, as on the
 * security desk in the Season 1 finale.
 */
(() => {
    'use strict';
    const L = window.Lumon;
    const esc = L.escapeHtml;

    const STAFF = [
        {
            dept: 'Macrodata Refinement', code: 'MDR',
            people: [
                { name: 'Mark S.', role: 'Department Chief', compliance: 74, notes: 'Promoted to chief after Petey K. left the company. Steady hands, a kind manner, and a growing habit of asking questions.', outie: 'Mark Scout, a former history professor. He chose severance to escape the grief of losing his wife, Gemma.' },
                { name: 'Helly R.', role: 'Refiner', compliance: 31, notes: 'Newest member of MDR. Has filed a record number of resignation requests, all denied. Once tried to leave by the stairwell.', outie: 'Helena Eagan, daughter of CEO Jame Eagan and a direct descendant of Kier. She was severed as a publicity exercise.' },
                { name: 'Irving B.', role: 'Refiner', compliance: 96, notes: 'Knows the Handbook by heart. Sometimes falls asleep at his desk. Makes frequent, unexplained trips to Optics & Design.', outie: 'A Navy veteran who paints the same dark corridor again and again, and who has been quietly tracking down severed employees.' },
                { name: 'Dylan G.', role: 'Refiner', compliance: 88, notes: 'Top incentive earner in the department: finger traps, erasers, caricatures, and a waffle party. Fiercely competitive about all of it.', outie: 'A father. During the Overtime Contingency, his innie met his son for the first time.' }
            ]
        },
        {
            dept: 'Optics & Design', code: 'O&D',
            people: [
                { name: 'Burt G.', role: 'Department Chief', compliance: 93, notes: 'Gentle, courteous and much loved. Gave Irving a tour of O&D, including the paintings.', outie: 'Married to a man named Fields. His history with Lumon goes back further than his innie knows.' },
                { name: 'Felicia', role: 'Designer', compliance: 90, notes: 'Speaks rarely. Appears to know where the hidden supplies are.', outie: '[NO RECORD]' }
            ]
        },
        {
            dept: 'Management', code: 'MGMT',
            people: [
                { name: 'Seth Milchick', role: 'Supervisor', compliance: 99, notes: 'Unfailingly polite. Runs incentives, the Break Room and morale. Fond of large words.', quote: 'Devour feculence.', outie: 'Not severed. Answers to the Board, as everyone eventually does.' },
                { name: 'Harmony Cobel', role: 'Severed Floor Manager (former)', compliance: 100, notes: 'Devoted to Kier above all. Unusual interest in the personal life of Mark S.', outie: 'Lives next door to Mark Scout as “Mrs. Selvig.” It was later revealed that she invented the severance procedure.' },
                { name: 'Miss Huang', role: 'Deputy Supervisor', compliance: 97, notes: 'Assigned to the severed floor partway through the year. Takes notes on everyone. Nobody has asked her age.', outie: 'Little is known. Her departure from the floor was as sudden as her arrival.' },
                { name: 'Natalie', role: 'Board Liaison', compliance: 100, notes: 'Speaks for the Board. Smiles exactly as long as necessary.', outie: 'Rarely seen without a phone line to the Board. Her own wishes are unclear.' }
            ]
        },
        {
            dept: 'Wellness', code: 'W&A',
            people: [
                { name: 'Ms. Casey', role: 'Wellness Counselor', compliance: 100, notes: 'Runs wellness sessions in a soft voice. Seems to remember nothing outside of them. Very good at being still.', quote: 'Please try to enjoy each fact equally.', outie: 'Gemma Scout, Mark’s wife. She did not die. She is being held on the testing floor.' }
            ]
        },
        {
            dept: 'Former Personnel', code: 'EX',
            people: [
                { name: 'Petey K.', role: 'MDR Department Chief (former)', compliance: 12, terminated: true, notes: 'Left without notice. His desk was cleared the same afternoon. Do not discuss Petey.', outie: 'He had his memories reintegrated in secret, then died of complications soon after. He left Mark a map of the severed floor.' }
            ]
        },
        {
            dept: 'The Eagan Line', code: 'EAGAN',
            people: [
                { name: 'Kier Eagan', role: 'Founder', compliance: 100, notes: 'Founded Lumon Industries and wrote down the Four Tempers and the Nine Core Principles. Lives on in the Perpetuity Wing.', quote: 'Praise Kier.', outie: 'He has no outie. He is beyond such things.' },
                { name: 'Jame Eagan', role: 'Chief Executive Officer', compliance: 100, notes: 'Current CEO, a descendant of the founder. Visits the severed floor very rarely, and with great ceremony.', outie: 'Helena’s father. Shows unusual interest in one particular innie.' }
            ]
        }
    ];

    // Show-accurate ID numbers where the show displays them; the rest are stable fakes
    const KNOWN_IDS = { 'Helly R.': '109827-2938', 'Mark S.': '112954-1004', 'Irving B.': '764523-2236' };
    const people = [];
    STAFF.forEach(g => g.people.forEach(p => people.push({ ...p, dept: g.dept, code: g.code })));
    people.forEach(p => {
        let h = 7;
        for (const ch of p.name) h = (h * 31 + ch.charCodeAt(0)) % 999999937;
        p.id = KNOWN_IDS[p.name] || `${String(100000 + h % 899999)}-${String(1000 + (h >> 5) % 8999)}`;
        p.sec = p.code === 'EAGAN' ? 'A-0' : p.code === 'MGMT' ? 'A-2' : p.code === 'EX' ? 'X-0' : 'A-1';
        p.feeds = `${1 + h % 8}-${2 + h % 8}`;
        p.up = `${1 + h % 3}X BIT`;
        p.down = `${10 + h % 40}/${12 + (h >> 3) % 40}`;
        p.short = p.name.replace(/\s+/, '. ').replace(/\.\s*$/, '').replace('.. ', '. ').toUpperCase();
    });

    // Your own card, built from your refinement history
    const profile = L.store.get('profile', null);
    const you = {
        you: true,
        name: 'You',
        short: 'YOU.',
        code: 'MDR',
        dept: 'Macrodata Refinement',
        role: 'Refiner',
        id: profile ? `${profile.refinerId.replace('R-', '')}00-${String(profile.numbersRefined).padStart(4, '0')}` : '000000-0000',
        sec: 'A-1',
        feeds: '5-6',
        up: '1X BIT',
        down: `${profile ? profile.filesCompleted : 0}/${profile ? profile.numbersRefined : 0}`
    };

    const TABS = ['ALL', 'MDR', 'O&D', 'MGMT', 'W&A', 'EX', 'EAGAN'];
    let tab = 'ALL';
    let sortBy = 'dept';

    // ------------------------------------------------------------------
    // ID cards
    // ------------------------------------------------------------------
    const cardsEl = document.getElementById('id-cards');
    const tabsEl = document.getElementById('dept-tabs');

    function renderTabs() {
        tabsEl.innerHTML = TABS.map(t => `<button type="button" class="dept-tab${t === tab ? ' active' : ''}" data-tab="${esc(t)}">${esc(t)}</button>`).join('');
    }

    function visible() {
        let list = [you, ...people].filter(p => tab === 'ALL' || p.code === tab);
        if (sortBy === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        if (sortBy === 'compliance') list = [...list].sort((a, b) => (b.compliance || 0) - (a.compliance || 0));
        return list;
    }

    function renderCards() {
        cardsEl.innerHTML = visible().map(p => `
            <button type="button" class="id-card${p.terminated ? ' terminated' : ''}${p.you ? ' you' : ''}" data-id="${esc(p.id)}">
                <span class="id-tab">${esc(p.code)}</span>
                <span class="id-name">${esc(p.short)}</span>
                <span class="id-line">DIVISION: ${esc(p.code)}</span>
                <span class="id-line">ID.NO: ${esc(p.id)}</span>
                <span class="id-line">SEC: ${esc(p.sec)}</span>
                <span class="id-meta">
                    <span><i class="led${p.terminated ? ' off' : ''}"></i> ${p.terminated ? 'OFF' : 'ON'}</span>
                    <span>FEEDS ${esc(p.feeds)}</span>
                    <span class="eeg">EEG</span>
                </span>
                <span class="id-meta small"><span>UPLOAD ${esc(p.up)}</span><span>DOWNLOAD ${esc(p.down)}</span></span>
            </button>`).join('');
    }

    tabsEl.addEventListener('click', e => {
        const b = e.target.closest('.dept-tab');
        if (!b) return;
        tab = b.dataset.tab;
        L.sfx.tick();
        renderTabs();
        renderCards();
    });

    cardsEl.addEventListener('click', e => {
        const c = e.target.closest('.id-card');
        if (!c) return;
        const p = [you, ...people].find(x => x.id === c.dataset.id);
        cardsEl.querySelectorAll('.id-card').forEach(x => x.classList.toggle('selected', x === c));
        L.sfx.select();
        openFile(p);
    });

    // ------------------------------------------------------------------
    // Command terminal
    // ------------------------------------------------------------------
    const screen = document.getElementById('term-screen');
    const out = document.getElementById('term-out');
    const pathEl = document.getElementById('term-path');
    const codeEl = document.getElementById('term-code');
    const thumb = document.getElementById('term-thumb');

    const FUNCTIONS = [
        { name: 'BEEHIVE', run: () => print('C:\\BEEHIVE', [
            'Monitoring hive activity on the severed floor...',
            '',
            'MDR ........ 4 refiners at desks',
            'O&D ........ 2 designers, 1 crate of handbooks',
            'WELLNESS ... session in progress',
            'GOATS ...... [NOT YOUR CONCERN]',
            '',
            'Note: Irving B. appears to be asleep.'
        ]) },
        { name: 'BRANCH TRANSFER', run: () => print('C:\\BRANCH_TRANSFER', [
            'Transfer request queued.',
            'Destination: [REDACTED]',
            'Estimated time: never.'
        ]) },
        { name: 'CLEAN SLATE', run: cleanSlate },
        { name: 'ELEPHANT', run: () => print('C:\\ELEPHANT', [
            'Memory retention check.',
            '',
            'An elephant never forgets.',
            'An innie never remembers.',
            '',
            'Result: PROCEDURE HOLDING.'
        ]) },
        { name: 'FREEZE FRAME', run: () => {
            const on = document.body.classList.toggle('frozen');
            print('C:\\FREEZE_FRAME', [on ? 'All motion on the floor has been frozen.' : 'Motion restored.']);
        } },
        { name: 'GLASGOW', run: () => print('C:\\GLASGOW', ['Connecting to GLASGOW...', '', 'CONNECTION REFUSED. Nobody goes to Glasgow.']) },
        { name: 'MUSIC DANCE EXPERIENCE', run: () => { print('C:\\MDE', ['Authorizing Music Dance Experience...']); setTimeout(() => L.offerMDE(), 500); } },
        { name: 'OVERTIME CONTINGENCY', run: overtimeFlow },
        { name: 'PERPETUITY WING', run: () => { print('C:\\PERPETUITY', ['Unlocking the Perpetuity Wing...']); setTimeout(L.perpetuityWing, 500); } },
        { name: 'WELLNESS SESSION', run: () => { print('C:\\WELLNESS', ['Paging Ms. Casey...']); setTimeout(L.wellness, 500); } }
    ];

    let mode = 'menu';
    let sel = 0;
    let typing = null;

    function menu() {
        mode = 'menu';
        pathEl.textContent = 'C:\\SYSTEM_FUNCTIONS';
        out.innerHTML = '<ul class="fn-list">' + FUNCTIONS.map((f, i) =>
            `<li><button type="button" class="fn${i === sel ? ' sel' : ''}" data-i="${i}">${esc(f.name)}</button></li>`).join('') + '</ul>';
        const s = out.querySelector('.fn.sel');
        if (s) s.scrollIntoView({ block: 'nearest' });
        updateThumb();
    }

    function print(path, lines, cls = '') {
        mode = 'text';
        pathEl.textContent = path;
        clearInterval(typing);
        out.innerHTML = `<div class="term-text ${cls}"></div>`;
        const box = out.firstChild;
        let i = 0;
        typing = setInterval(() => {
            if (i >= lines.length) { clearInterval(typing); updateThumb(); return; }
            const line = lines[i++];
            const div = document.createElement('div');
            if (typeof line === 'string') div.textContent = line || '\u00A0';
            else { div.innerHTML = line.html; }
            box.appendChild(div);
            screen.scrollTop = screen.scrollHeight;
            L.sfx.tick();
        }, 45);
    }

    function openFile(p) {
        const lines = [
            `${p.name.toUpperCase()}`,
            `DIVISION ....... ${p.dept}`,
            `POSITION ....... ${p.role}`,
            `ID.NO .......... ${p.id}`,
            `SECURITY ....... ${p.sec}`
        ];
        if (p.you) {
            const inc = profile && profile.incentives.length ? profile.incentives.join(', ') : 'none';
            lines.push(
                `FILES REFINED .. ${profile ? profile.filesCompleted : 0}`,
                `NUMBERS ........ ${profile ? profile.numbersRefined : 0}`,
                `CURRENT FILE ... ${profile ? profile.file.name : '-'}`,
                `INCENTIVES ..... ${inc}`,
                `DISCOVERIES .... ${L.eggCount}`,
                '',
                'OUTIE DATA ..... Your outie is doing well. You need not worry.'
            );
        } else {
            lines.push(
                `COMPLIANCE ..... ${p.compliance}% ${'▮'.repeat(Math.round(p.compliance / 10))}${'▯'.repeat(10 - Math.round(p.compliance / 10))}`,
                `STATUS ......... ${p.terminated ? 'NO LONGER WITH THE COMPANY' : 'ACTIVE'}`,
                '',
                p.notes
            );
            if (p.quote) lines.push('', `"${p.quote}"`);
            lines.push('', { html: `OUTIE DATA ..... <button type="button" class="decrypt" data-id="${esc(p.id)}">[ENCRYPTED · DECRYPT (SPOILERS)]</button>` });
        }
        print(`C:\\PERSONNEL\\${p.name.toUpperCase().replace(/[^A-Z]+/g, '_').replace(/_$/, '')}`, lines);
    }

    let decrypts = 0;
    out.addEventListener('click', e => {
        const d = e.target.closest('.decrypt');
        if (d) {
            const p = people.find(x => x.id === d.dataset.id);
            d.outerHTML = `<span class="decrypted">${esc(p.outie)}</span>`;
            L.sfx.glitch();
            decrypts++;
            if (decrypts === 3) L.memo('Accessing outie data is a violation of the Handbook. This has been noted.', { from: 'Security', tone: 'alert' });
            return;
        }
        const f = e.target.closest('.fn');
        if (f) {
            sel = Number(f.dataset.i);
            run();
        }
    });

    function run() {
        L.sfx.select();
        FUNCTIONS[sel].run();
    }

    function cleanSlate() {
        mode = 'confirm';
        pathEl.textContent = 'C:\\CLEAN_SLATE';
        out.innerHTML = `<div class="term-text">
            <div>This will erase your refinement history, incentives and discoveries.</div>
            <div>&nbsp;</div>
            <div>Proceed? <button type="button" class="confirm yes">[Y]ES</button> <button type="button" class="confirm no">[N]O</button></div></div>`;
        out.querySelector('.yes').addEventListener('click', doClean);
        out.querySelector('.no').addEventListener('click', menu);
    }

    function doClean() {
        try {
            Object.keys(localStorage).filter(k => k.startsWith('lumon.') && k !== 'lumon.muted').forEach(k => localStorage.removeItem(k));
        } catch (err) { /* ignore */ }
        print('C:\\CLEAN_SLATE', ['Wiping...', 'Done. You have never refined a single number.', 'Reloading...']);
        setTimeout(() => location.reload(), 1800);
    }

    // Buttons above the terminal
    const BUTTONS = {
        'SEQUENCE': () => print('C:\\SEQUENCE', [
            'Refinement sequence for this terminal:',
            '',
            `Files refined ...... ${profile ? profile.filesCompleted : 0}`,
            `Numbers refined .... ${profile ? profile.numbersRefined : 0}`,
            `Next file .......... ${profile ? profile.file.name : 'unassigned'}`,
            `Fifth file ......... Cold Harbor`
        ]),
        'UPLINK': () => print('C:\\UPLINK', ['Opening uplink to the Board...', '', '. . .', '', 'The Board is listening.', 'The Board has nothing to say to you.']),
        'DISPLAY': () => {
            const on = document.body.classList.toggle('term-large');
            print('C:\\DISPLAY', [on ? 'Display magnification: HIGH.' : 'Display magnification: NORMAL.']);
        },
        'GEO PARAMETER': () => print('C:\\GEO_PARAMETER', [
            'LOCATION ....... Lumon Industries, severed floor',
            'LEVEL .......... sublevel (exact depth restricted)',
            'NEAREST EXIT ... the elevator',
            'GOATS .......... further down the hall',
            'TESTING FLOOR .. there is no testing floor'
        ]),
        'TRANSITION HISTORY': () => {
            const lines = ['Elevator transitions on record:', ''];
            const incs = profile ? profile.incentives : [];
            if (!incs.length) lines.push('No transitions recorded. You have only ever been here.');
            incs.forEach((inc, i) => lines.push(`${String(i + 1).padStart(2, '0')}  file complete  ->  ${inc}`));
            print('C:\\TRANSITION_HISTORY', lines);
        }
    };

    document.getElementById('term-buttons').addEventListener('click', e => {
        const b = e.target.closest('[data-cmd]');
        if (!b) return;
        L.sfx.select();
        BUTTONS[b.dataset.cmd]();
    });

    // Function keys, as printed under the terminal
    const FKEYS = [
        ['F1', 'HELP', () => print('C:\\HELP', [
            'Click an ID card to open a personnel file.',
            'Use the arrow keys and Enter to run a system function.',
            'Esc or Clear returns to the function list.',
            '',
            'F1 HELP   F2 SETUP  F3 SEARCH',
            'F4 FILTER F5 TREE   F6 SORTBY',
            'F7 NICE   F8 QUIT   F9 KILL'
        ])],
        ['F2', 'SETUP', () => print('C:\\SETUP', ['Setup is managed by the Board.', 'Your preferences have been noted and discarded.'])],
        ['F3', 'SEARCH', search],
        ['F4', 'FILTER', () => {
            tab = TABS[(TABS.indexOf(tab) + 1) % TABS.length];
            renderTabs();
            renderCards();
            print('C:\\FILTER', [`Showing division: ${tab}`]);
        }],
        ['F5', 'TREE', tree],
        ['F6', 'SORTBY', () => {
            sortBy = sortBy === 'dept' ? 'name' : sortBy === 'name' ? 'compliance' : 'dept';
            renderCards();
            print('C:\\SORTBY', [`Sorted by: ${sortBy.toUpperCase()}`]);
        }],
        ['F7', 'NICE', () => print('C:\\NICE', ['Be nice.', '', 'A handshake is available upon request.'])],
        ['F8', 'QUIT', () => print('C:\\QUIT', ['There is no quitting.', 'Your resignation request has been denied.'])],
        ['F9', 'KILL', () => {
            codeEl.textContent = 'DENIED';
            L.sfx.error();
            print('C:\\KILL', ['ACCESS DENIED.', 'Only the Board may KILL a process on the severed floor.']);
            setTimeout(() => { codeEl.textContent = 'ADMINISTRATOR'; }, 2500);
        }]
    ];

    document.getElementById('fkeys').innerHTML = FKEYS.map(([k, n], i) =>
        `<button type="button" class="fkey" data-i="${i}"><b>${k}</b> : ${n}</button>`).join('');
    document.getElementById('fkeys').addEventListener('click', e => {
        const b = e.target.closest('.fkey');
        if (!b) return;
        L.sfx.tick();
        FKEYS[Number(b.dataset.i)][2]();
    });

    function tree() {
        const lines = ['LUMON INDUSTRIES', '└─ THE BOARD'];
        const groups = STAFF.filter(g => g.code !== 'EAGAN');
        const eagans = STAFF.find(g => g.code === 'EAGAN');
        lines.push(`   ├─ ${eagans.people.map(p => p.name).join(' / ')}`);
        groups.forEach((g, gi) => {
            const last = gi === groups.length - 1;
            lines.push(`   ${last ? '└' : '├'}─ ${g.dept.toUpperCase()}`);
            g.people.forEach((p, pi) => lines.push(`   ${last ? ' ' : '│'}   ${pi === g.people.length - 1 ? '└' : '├'}─ ${p.name}`));
        });
        print('C:\\TREE', lines, 'tree');
    }

    // As in the security office: pick a mode, confirm it, confirm the list, then open the circuit in time
    let otTimer = null;
    function overtimeFlow() {
        clearInterval(typing);
        clearInterval(otTimer);
        mode = 'modes';
        pathEl.textContent = 'C:\\OVERTIME_CONTINGENCY';
        const modes = ['ADMIN MODE', 'DIRECTORY MODE', 'VIEW MODE', 'MANAGE MODE'];
        out.innerHTML = '<ul class="fn-list">' + modes.map(m => `<li><button type="button" class="fn mode" data-mode="${m}">${m}</button></li>`).join('') + '</ul>';
        out.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => {
            L.sfx.select();
            if (b.dataset.mode !== 'MANAGE MODE') {
                print('C:\\' + b.dataset.mode.replace(' ', '_'), [`${b.dataset.mode} does not have access to the contingency.`, '', 'Try another mode.']);
                setTimeout(overtimeFlow, 2200);
                return;
            }
            confirmBox('CONFIRM MANAGE MODE?', [], confirmList);
        }));
    }

    function confirmBox(title, lines, onYes, countdown) {
        mode = 'confirm-box';
        out.innerHTML = `<div class="confirm-box">
            <div class="confirm-title">${esc(title)}</div>
            ${lines.length ? `<pre class="confirm-lines">${lines.map(esc).join('\n')}</pre>` : ''}
            ${countdown ? '<div class="circuit" id="circuit"></div>' : ''}
            <div class="confirm-actions"><button type="button" class="cb yes">YES</button><button type="button" class="cb no">CANCEL</button></div>
        </div>`;
        out.querySelector('.yes').addEventListener('click', () => { clearInterval(otTimer); L.sfx.select(); onYes(); });
        out.querySelector('.no').addEventListener('click', () => { clearInterval(otTimer); menu(); });
        if (countdown) {
            let t = countdown;
            const circuit = document.getElementById('circuit');
            const tick = () => {
                circuit.textContent = `YOU HAVE 00:00:${String(t).padStart(2, '0')} TO OPEN CIRCUIT`;
                if (t <= 5) L.sfx.tick();
                if (t-- <= 0) {
                    clearInterval(otTimer);
                    print('C:\\OVERTIME_CONTINGENCY', ['CIRCUIT CLOSED.', 'The contingency window has expired.']);
                }
            };
            tick();
            otTimer = setInterval(tick, 1000);
        }
    }

    function confirmList() {
        const list = ['Helly R.', 'Mark S.', 'Irving B.'].map(n => people.find(p => p.name === n));
        confirmBox('CONFIRM LIST?', list.map(p => `${p.name.replace(' ', '. ').replace('..', '.')}...MDR....ID. NO//${p.id}`), () => {
            print('C:\\OVERTIME_CONTINGENCY', ['CIRCUIT OPEN.', '', 'Engaging Overtime Contingency...']);
            setTimeout(L.overtimeContingency, 900);
        }, 20);
    }

    function search() {
        mode = 'search';
        pathEl.textContent = 'C:\\SEARCH';
        out.innerHTML = `<div class="jump">
            <div class="jump-label">JUMP TO</div>
            <input class="term-input jump-input" id="term-input" spellcheck="false" autocomplete="off" aria-label="Jump to employee">
            <div id="search-results"></div>
        </div>`;
        const input = document.getElementById('term-input');
        const results = document.getElementById('search-results');
        input.focus();
        input.addEventListener('input', () => {
            const q = input.value.trim().toLowerCase();
            const hits = q ? people.filter(p => (p.name + ' ' + p.dept + ' ' + p.role).toLowerCase().includes(q)) : [];
            const net = p => p.id.replace('-', '').replace(/(\d{3})(\d{2})(\d{2})(\d+)/, '$1.$2.$3.$4');
            results.innerHTML = hits.length
                ? `<table class="hits"><thead><tr><th>NAME</th><th>DIVISION</th><th>ID. NO</th><th>NET</th></tr></thead><tbody>${hits.map(p =>
                    `<tr class="hit" data-id="${esc(p.id)}" tabindex="0"><td>${esc(p.name)}</td><td>${esc(p.dept)}</td><td>${esc(p.id)}</td><td>${net(p)}</td></tr>`).join('')}</tbody></table>`
                : (q ? '<div class="no-record">NO RECORD FOUND.</div>' : '');
        });
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                const first = results.querySelector('.hit');
                if (first) openFile(people.find(x => x.id === first.dataset.id));
            }
            if (e.key === 'Escape') { e.stopPropagation(); menu(); screen.focus(); }
        });
        results.addEventListener('click', e => {
            const h = e.target.closest('.hit');
            if (h) openFile(people.find(x => x.id === h.dataset.id));
        });
    }

    function updateThumb() {
        const ratio = screen.clientHeight / Math.max(screen.scrollHeight, 1);
        thumb.style.height = Math.max(12, Math.min(100, ratio * 100)) + '%';
        thumb.style.top = (screen.scrollTop / Math.max(screen.scrollHeight, 1) * 100) + '%';
    }
    screen.addEventListener('scroll', updateThumb);

    document.getElementById('term-clear').addEventListener('click', () => { clearInterval(typing); clearInterval(otTimer); menu(); });

    document.addEventListener('keydown', e => {
        if (L.modalOpen) return;
        const tag = e.target && e.target.tagName;
        const fk = /^F([1-9])$/.exec(e.key);
        if (fk) {
            e.preventDefault();
            L.sfx.tick();
            FKEYS[Number(fk[1]) - 1][2]();
            return;
        }
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'Escape') { clearInterval(typing); clearInterval(otTimer); menu(); return; }
        if (mode === 'confirm') {
            if (e.key.toLowerCase() === 'y') doClean();
            if (e.key.toLowerCase() === 'n') menu();
            return;
        }
        if (mode !== 'menu') return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            sel = (sel + (e.key === 'ArrowDown' ? 1 : FUNCTIONS.length - 1)) % FUNCTIONS.length;
            L.sfx.hover();
            menu();
        } else if (e.key === 'Enter' && document.activeElement && !document.activeElement.closest('.id-card, .dept-tab, .term-buttons, .fkeys, .desk-nav')) {
            e.preventDefault();
            run();
        }
    });

    renderTabs();
    renderCards();
    menu();
})();
