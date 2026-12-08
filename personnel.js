/* Personnel Files: innie dossiers, outie data redacted */
(() => {
    'use strict';
    const L = window.Lumon;
    const esc = L.escapeHtml;

    const STAFF = [
        {
            dept: 'Macrodata Refinement',
            people: [
                { name: 'Mark S.', role: 'Department Chief', compliance: 74, notes: 'Promoted to chief after Petey K. left the company. Steady hands, a kind manner, and a growing habit of asking questions.', outie: 'Mark Scout, a former history professor. He chose severance to escape the grief of losing his wife, Gemma.' },
                { name: 'Helly R.', role: 'Refiner', compliance: 31, notes: 'Newest member of MDR. Has filed a record number of resignation requests, all denied. Once tried to leave by the stairwell.', outie: 'Helena Eagan, daughter of CEO Jame Eagan and a direct descendant of Kier. She was severed as a publicity exercise.' },
                { name: 'Irving B.', role: 'Refiner', compliance: 96, notes: 'Knows the Handbook by heart. Sometimes falls asleep at his desk. Makes frequent, unexplained trips to Optics & Design.', outie: 'A Navy veteran who paints the same dark corridor again and again, and who has been quietly tracking down severed employees.' },
                { name: 'Dylan G.', role: 'Refiner', compliance: 88, notes: 'Top incentive earner in the department: finger traps, erasers, caricatures, and a waffle party. Fiercely competitive about all of it.', outie: 'A father. During the Overtime Contingency, his innie met his son for the first time.' }
            ]
        },
        {
            dept: 'Optics & Design',
            people: [
                { name: 'Burt G.', role: 'Department Chief', compliance: 93, notes: 'Gentle, courteous and much loved. Gave Irving a tour of O&D, including the paintings.', outie: 'Married to a man named Fields. His history with Lumon goes back further than his innie knows.' },
                { name: 'Felicia', role: 'Designer', compliance: 90, notes: 'Speaks rarely. Appears to know where the hidden supplies are.', outie: '[NO RECORD]' }
            ]
        },
        {
            dept: 'Management',
            people: [
                { name: 'Seth Milchick', role: 'Supervisor', compliance: 99, notes: 'Unfailingly polite. Runs incentives, the Break Room and morale. Fond of large words.', quote: 'Devour feculence.', outie: 'Not severed. Answers to the Board, as everyone eventually does.' },
                { name: 'Harmony Cobel', role: 'Severed Floor Manager (former)', compliance: 100, notes: 'Devoted to Kier above all. Unusual interest in the personal life of Mark S.', outie: 'Lives next door to Mark Scout as “Mrs. Selvig.” It was later revealed that she invented the severance procedure.' },
                { name: 'Miss Huang', role: 'Deputy Supervisor', compliance: 97, notes: 'Assigned to the severed floor partway through the year. Takes notes on everyone. Nobody has asked her age.', outie: 'Little is known. Her departure from the floor was as sudden as her arrival.' },
                { name: 'Natalie', role: 'Board Liaison', compliance: 100, notes: 'Speaks for the Board. Smiles exactly as long as necessary.', outie: 'Rarely seen without a phone line to the Board. Her own wishes are unclear.' }
            ]
        },
        {
            dept: 'Wellness',
            people: [
                { name: 'Ms. Casey', role: 'Wellness Counselor', compliance: 100, notes: 'Runs wellness sessions in a soft voice. Seems to remember nothing outside of them. Very good at being still.', quote: 'Please try to enjoy each fact equally.', outie: 'Gemma Scout, Mark’s wife. She did not die. She is being held on the testing floor.' }
            ]
        },
        {
            dept: 'Former Personnel',
            people: [
                { name: 'Petey K.', role: 'MDR Department Chief (former)', compliance: 12, terminated: true, notes: 'Left without notice. His desk was cleared the same afternoon. Do not discuss Petey.', outie: 'He had his memories reintegrated in secret, then died of complications soon after. He left Mark a map of the severed floor.' }
            ]
        },
        {
            dept: 'The Eagan Line',
            people: [
                { name: 'Kier Eagan', role: 'Founder', compliance: 100, notes: 'Founded Lumon Industries and wrote down the Four Tempers and the Nine Core Principles. Lives on in the Perpetuity Wing.', quote: 'Praise Kier.', outie: 'He has no outie. He is beyond such things.' },
                { name: 'Jame Eagan', role: 'Chief Executive Officer', compliance: 100, notes: 'Current CEO, a descendant of the founder. Visits the severed floor very rarely, and with great ceremony.', outie: 'Helena’s father. Shows unusual interest in one particular innie.' }
            ]
        }
    ];

    const initials = name => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();

    // Your own file, built from your refinement history
    const profile = L.store.get('profile', null);
    const you = document.getElementById('you-card');
    const incentives = profile && profile.incentives.length
        ? profile.incentives.reduce((acc, n) => { acc[n] = (acc[n] || 0) + 1; return acc; }, {})
        : null;
    you.innerHTML = `
        <div class="badge" style="width:90px;height:90px;font-size:16px">YOU</div>
        <div>
            <div class="dept-heading" style="margin-top:0">Your File · Refiner ${esc(profile ? profile.refinerId : 'unassigned')}</div>
            <div class="you-stats">
                <div><small>Files refined</small><b>${profile ? profile.filesCompleted : 0}</b></div>
                <div><small>Numbers refined</small><b>${profile ? profile.numbersRefined : 0}</b></div>
                <div><small>Current file</small><b>${esc(profile ? profile.file.name : '—')}</b></div>
                <div><small>Discoveries</small><b>${L.eggCount}</b></div>
                <p class="you-incentives">Incentives: ${incentives
                    ? Object.entries(incentives).map(([n, c]) => `${esc(n)}${c > 1 ? ' ×' + c : ''}`).join(' · ')
                    : 'None yet. Your outie would be disappointed, if they knew.'}</p>
            </div>
        </div>`;

    const list = document.getElementById('report-list');
    list.innerHTML = STAFF.map(group => `
        <h2 class="dept-heading">${esc(group.dept)}</h2>
        <div class="dossiers">
            ${group.people.map(p => `
                <article class="dossier${p.terminated ? ' terminated' : ''}">
                    <div class="dossier-head">
                        <div class="badge">${initials(p.name)}</div>
                        <div>
                            <h3>${esc(p.name)}</h3>
                            <div class="role">${esc(p.role)}</div>
                        </div>
                    </div>
                    <p class="notes">${esc(p.notes)}</p>
                    ${p.quote ? `<p class="quote">“${esc(p.quote)}”</p>` : ''}
                    <div class="compliance">Compliance ${p.compliance}%<div class="compliance-bar"><i style="width:${p.compliance}%"></i></div></div>
                    <div class="outie">
                        <button type="button" class="outie-toggle" aria-expanded="false">▸ Outie data (spoilers)</button>
                        <p class="outie-text redacted" aria-hidden="true">${esc(p.outie)}</p>
                    </div>
                </article>`).join('')}
        </div>`).join('');

    let reveals = 0;
    list.addEventListener('click', e => {
        const btn = e.target.closest('.outie-toggle');
        if (!btn) return;
        const text = btn.nextElementSibling;
        const open = text.classList.toggle('redacted') === false;
        btn.setAttribute('aria-expanded', String(open));
        text.setAttribute('aria-hidden', String(!open));
        btn.textContent = (open ? '▾' : '▸') + ' Outie data (spoilers)';
        if (open) {
            L.sfx.tick();
            reveals++;
            if (reveals === 3) L.memo('Accessing outie data is a violation of the Handbook. This has been noted.', { from: 'Security', tone: 'alert' });
            if (reveals === 6) L.memo('Please report to the Break Room at your earliest convenience. Kidding. Mostly.', { from: 'Mr. Milchick' });
        }
    });
})();
