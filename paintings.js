/*
 * Hallway paintings: scenes from the life of Kier Eagan, in 8-bit.
 * Each painting is drawn onto a 64 x 48 pixel grid and rendered as a crisp SVG.
 */
(() => {
    'use strict';
    const L = window.Lumon;
    const W = 64;
    const H = 48;

    // Drawing helpers on a grid of colors
    const blank = () => Array.from({ length: H }, () => new Array(W).fill(null));
    const px = (c, x, y, col) => { if (x >= 0 && y >= 0 && x < W && y < H && col) c[y][x] = col; };
    const rect = (c, x, y, w, h, col) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(c, i, j, col); };
    const bands = (c, cols, y0 = 0, y1 = H) => {
        const step = (y1 - y0) / cols.length;
        cols.forEach((col, i) => rect(c, 0, Math.floor(y0 + i * step), W, Math.ceil(step) + 1, col));
    };
    const disc = (c, cx, cy, r, col) => {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) px(c, cx + i, cy + j, col);
    };
    const line = (c, x0, y0, x1, y1, col) => {
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
        const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let err = dx + dy;
        for (;;) {
            px(c, x0, y0, col);
            if (x0 === x1 && y0 === y1) break;
            const e2 = 2 * err;
            if (e2 >= dy) { err += dy; x0 += sx; }
            if (e2 <= dx) { err += dx; y0 += sy; }
        }
    };
    const sprite = (c, rows, pal, x, y) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) px(c, x + i, y + j, pal[ch]); }));
    const bird = (c, x, y, col) => { px(c, x - 1, y - 1, col); px(c, x, y, col); px(c, x + 1, y - 1, col); };
    const checker = (c, y0, size, a, b) => {
        for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) px(c, x, y, ((Math.floor(x / size) + Math.floor((y - y0) / size)) % 2) ? a : b);
    };

    // An 8 x 16 person. h hair, s skin, k eyes, B beard (or skin), t top, l legs
    const PERSON = [
        '..hhhh..',
        '.hhhhhh.',
        '.hssssh.',
        '.skssks.',
        '.ssssss.',
        '.BBBBBB.',
        '..BBBB..',
        '.tttttt.',
        'tttttttt',
        't.tttt.t',
        't.tttt.t',
        's.tttt.s',
        '..tttt..',
        '..llll..',
        '..l..l..',
        '..l..l..'
    ];
    const SKIN = '#E8B796';
    const KIER = { h: '#F2F2F2', s: SKIN, k: '#222', B: '#F2F2F2', t: '#2B2B3A', l: '#1D1D28' };
    const robe = color => ({ ...KIER, t: color, l: color });

    const PAINTINGS = [
        {
            title: 'The Founder Surveys the Waters',
            caption: 'Kier stands on a rock above a great lake, seeing what others cannot.',
            draw(c) {
                bands(c, ['#F6C26B', '#F3A35C', '#EC8A55', '#D9735A', '#C8645E'], 0, 30);
                disc(c, 48, 14, 4, '#FFE6A0');
                [[10, 8], [16, 5], [22, 10], [40, 6]].forEach(([x, y]) => bird(c, x, y, '#3A2A3A'));
                rect(c, 0, 29, W, 1, '#6B5A7A');
                bands(c, ['#3D6F9E', '#2F5A86', '#26496F'], 30, H);
                [[30, 34], [44, 38], [52, 33], [36, 42]].forEach(([x, y]) => rect(c, x, y, 4, 1, '#6FA0CC'));
                rect(c, 2, 36, 22, 12, '#4E4038');
                rect(c, 5, 32, 16, 5, '#5E4C42');
                rect(c, 8, 29, 9, 4, '#6E5A50');
                sprite(c, PERSON, KIER, 9, 13);
            }
        },
        {
            title: 'The Taming of the Tempers',
            caption: 'Robed and resolute, Kier stands over the Bride, the Jester, the Crone and the Ram as they recoil.',
            draw(c) {
                bands(c, ['#1C2E3A', '#21384A', '#264256'], 0, 34);
                [[6, 8], [56, 8]].forEach(([x, y]) => { rect(c, x, y, 2, 4, '#F6D58A'); rect(c, x - 1, y + 4, 4, 1, '#8A6A3A'); });
                checker(c, 34, 4, '#E9E2D0', '#2A2A2A');
                sprite(c, PERSON, robe('#8A2C2C'), 28, 10);
                rect(c, 28, 22, 8, 4, '#8A2C2C');
                const t = L.TEMPER_SPRITES;
                sprite(c, t.WO.rows, t.WO.palette, 0, 31);
                sprite(c, t.FC.rows, t.FC.palette, 13, 33);
                sprite(c, t.DR.rows, t.DR.palette, 35, 33);
                sprite(c, t.MA.rows, t.MA.palette, 48, 31);
            }
        },
        {
            title: 'The Raised Whip',
            caption: 'Kier in biblical robes, lifting a whip. Discipline as an act of love.',
            draw(c) {
                bands(c, ['#3E3260', '#4A3A6A', '#5C4A7A', '#7A5A86', '#9A6A8A']);
                rect(c, 0, 38, W, 10, '#34522F');
                rect(c, 0, 37, W, 1, '#4A6A3A');
                sprite(c, PERSON, robe('#6A4A2A'), 26, 22);
                line(c, 33, 29, 35, 22, '#6A4A2A');
                px(c, 35, 21, SKIN);
                line(c, 35, 21, 42, 14, '#3A2418');
                line(c, 42, 14, 50, 17, '#3A2418');
                line(c, 50, 17, 54, 24, '#3A2418');
            }
        },
        {
            title: 'The Ether Factory',
            caption: 'A young stewman at an ether factory meets a swab girl. Their meeting is the beginning of everything.',
            draw(c) {
                bands(c, ['#1E1A22', '#28222C', '#30283A']);
                rect(c, 0, 42, W, 6, '#3A3030');
                rect(c, 16, 18, 32, 10, 'rgba(125, 255, 154, 0.10)');
                rect(c, 22, 28, 20, 14, '#6A6A72');
                rect(c, 20, 27, 24, 2, '#8A8A92');
                rect(c, 22, 26, 20, 2, '#7DFF9A');
                [[26, 22], [33, 20], [38, 23]].forEach(([x, y]) => px(c, x, y, '#B8FFC8'));
                sprite(c, PERSON, { h: '#5A3A22', s: SKIN, k: '#222', B: SKIN, t: '#4A4A58', l: '#2A2A34' }, 10, 26);
                line(c, 17, 34, 30, 26, '#8A6A4A');
                sprite(c, PERSON, { h: '#8A5A2A', s: SKIN, k: '#222', B: SKIN, t: '#3A6A5A', l: '#3A6A5A' }, 48, 26);
                rect(c, 47, 33, 2, 2, '#F3EFE6');
            }
        },
        {
            title: 'The Sickbed',
            caption: 'A boy in a sickbed, surrounded by nurses. Kier’s mercy is not only for adults.',
            draw(c) {
                bands(c, ['#D9CBB0', '#CFC1A5', '#C5B79A'], 0, 40);
                rect(c, 26, 8, 12, 10, '#9AB8D0');
                rect(c, 31, 8, 1, 10, '#C5B79A');
                rect(c, 0, 40, W, 8, '#8A6A4A');
                rect(c, 14, 30, 36, 6, '#F3EFE6');
                rect(c, 14, 36, 36, 2, '#5A4A3A');
                rect(c, 14, 38, 2, 4, '#5A4A3A');
                rect(c, 48, 38, 2, 4, '#5A4A3A');
                rect(c, 15, 27, 8, 3, '#FFFFFF');
                disc(c, 19, 27, 2, SKIN);
                rect(c, 17, 25, 5, 1, '#6A4A2A');
                rect(c, 23, 29, 27, 4, '#8AA6C8');
                const nurse = { h: '#FFFFFF', s: SKIN, k: '#222', B: SKIN, t: '#F3EFE6', l: '#F3EFE6' };
                sprite(c, PERSON, nurse, 5, 24);
                sprite(c, PERSON, nurse, 51, 24);
            }
        },
        {
            title: 'The Officer’s Saber',
            caption: 'Kier in a Union uniform, saber raised over four men buried to their necks.',
            draw(c) {
                bands(c, ['#9AB0C8', '#ACBCCC', '#C0C8CE', '#D0D0C8'], 0, 34);
                rect(c, 0, 34, W, 14, '#4A6A3A');
                rect(c, 0, 33, W, 1, '#5A7A48');
                sprite(c, PERSON, { ...KIER, t: '#2C3E6A', l: '#2C3E6A' }, 12, 18);
                [[13, 25], [18, 25]].forEach(([x, y]) => px(c, x, y, '#E2CF58'));
                line(c, 20, 27, 28, 18, '#E0E6EE');
                [30, 38, 46, 54].forEach((x, i) => {
                    disc(c, x, 36 + (i % 2), 2, SKIN);
                    rect(c, x - 2, 34 + (i % 2), 5, 1, '#3A2A1A');
                    px(c, x - 1, 36 + (i % 2), '#222');
                    px(c, x + 1, 36 + (i % 2), '#222');
                });
            }
        },
        {
            title: 'A Revised Portrait',
            caption: 'Kier reimagined with dark skin, blue eyes and a handlebar mustache. Some portraits are painted for the room they hang in.',
            draw(c) {
                bands(c, ['#2A1E16', '#3A2A1E']);
                rect(c, 8, 3, 48, 42, '#C9A24A');
                rect(c, 10, 5, 44, 38, '#8A6A2A');
                rect(c, 11, 6, 42, 36, '#4A3626');
                rect(c, 18, 33, 28, 9, '#1D1D28');
                rect(c, 29, 32, 6, 4, '#F3EFE6');
                rect(c, 24, 14, 16, 18, '#6B4429');
                rect(c, 24, 11, 16, 4, '#E9E9EE');
                rect(c, 23, 13, 2, 9, '#E9E9EE');
                rect(c, 39, 13, 2, 9, '#E9E9EE');
                [[27, 20], [34, 20]].forEach(([x, y]) => { rect(c, x, y, 3, 2, '#F3EFE6'); px(c, x + 1, y, '#4AA8FF'); px(c, x + 1, y + 1, '#2A78D8'); });
                rect(c, 31, 21, 2, 4, '#5A3820');
                rect(c, 27, 26, 10, 2, '#E9E9EE');
                px(c, 26, 25, '#E9E9EE'); px(c, 37, 25, '#E9E9EE');
                px(c, 25, 24, '#E9E9EE'); px(c, 38, 24, '#E9E9EE');
            }
        },
        {
            title: 'The Lobby Relief',
            caption: 'Kier’s face carved in stone, greeting every employee on the way to the elevator.',
            draw(c) {
                bands(c, ['#7A7A80', '#82828A', '#86868C']);
                for (let y = 0; y < H; y += 8) {
                    rect(c, 0, y, W, 1, '#6A6A70');
                    for (let x = (y / 8) % 2 ? 0 : 8; x < W; x += 16) rect(c, x, y, 1, 8, '#6A6A70');
                }
                disc(c, 32, 21, 15, '#9A9AA0');
                disc(c, 32, 21, 13, '#A8A8AE');
                disc(c, 32, 18, 7, '#C8C8CE');
                rect(c, 26, 12, 12, 3, '#D8D8DE');
                rect(c, 27, 22, 10, 8, '#BDBDC3');
                rect(c, 29, 17, 2, 1, '#6A6A70');
                rect(c, 34, 17, 2, 1, '#6A6A70');
                rect(c, 31, 19, 2, 2, '#B0B0B6');
                rect(c, 22, 40, 20, 4, '#C9A24A');
                for (let x = 24; x < 40; x += 2) px(c, x, 42, '#6A5020');
            }
        }
    ];

    function render(p) {
        const c = blank();
        p.draw(c);
        const palette = {};
        const rows = c.map(row => row.map(col => {
            if (!col) return '.';
            let key = Object.keys(palette).find(k => palette[k] === col);
            if (!key) {
                key = String.fromCharCode(0x4E00 + Object.keys(palette).length);
                palette[key] = col;
            }
            return key;
        }).join(''));
        return L.gridToSVG(rows, palette, 'painting pixel-art', p.title);
    }

    const gallery = document.getElementById('gallery');
    if (gallery) {
        gallery.innerHTML = PAINTINGS.map(p => `
            <figure>
                <div class="frame">${render(p)}</div>
                <figcaption><strong>${L.escapeHtml(p.title)}</strong>${L.escapeHtml(p.caption)}</figcaption>
            </figure>`).join('');
    }
})();
