const routes = {"100":"category=001","200":"category=004","201":"category=002","302":"category=005","400":"category=premium","502":"category=008","050":"page=store"};

/* ===== hero v2: 배너 캐러셀 (vanilla JS · Canvas · rAF 루프 1개) ===== */
const HX = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = 5000, STEP = 100, WORD = 90;
  const DARK = new Set(['gift', 'premium', 'whisky']);
  const BASE = 72, MAXW = 680; // 데스크톱: 사진 바닥선 = 버튼 아래선(아래에서 72px), 사진 묶음 최대 폭
  // 배너별 사진 배치: H = 데스크톱 기준 높이(px, 원본 1200px의 절반 이하), R = 회전(±5° 이내), ov = 사진 간 겹침(px)
  // 배너별 배치(PPT 기준). M = 이미지 실측값(원본 px): bt 병 높이, bx 상자 높이(세트), l·r 내용 좌우 끝, b 내용 바닥, W·H 원본 크기
  // 크기 규칙: 병 표시 높이 = HB(모든 병 같음), 세트는 상자가 HB×1.05를 넘지 않게 세트 전체를 축소, 바닥선 정렬
  const HB = 340;
  const m = (bt, bx, l, r, b, W, H) => ({ bt, bx, l, r, b, W, H });
  const CFG = {
    b2b: { kw: [], gap: [8, 8], z: [1, 2, 3], M: [m(2160, 0, 52, 673, 2165, 725, 2170), m(1900, 0, 140, 972, 2416, 1000, 2534), m(3293, 3492, 19, 2322, 3505, 2336, 3520)] },
    whisky: { kw: [], gap: [-4, -14], z: [1, 2, 3], M: [m(1192, 1209, 221, 845, 1348, 1052, 1495), m(2047, 2172, 849, 2358, 2611, 3072, 3072), m(835, 876, 241, 661, 887, 900, 900)] },
    premium: { pad: 70, kw: ['그랑크뤼', '프레스티지'], gap: [-8, -6], z: [1, 2, 3], M: [m(2656, 2956, 105, 1900, 2990, 2000, 3000), m(3000, 0, 2, 932, 3000, 932, 3000), m(2168, 0, 100, 622, 2168, 724, 2172)] },
    gift: { kw: [], gap: [12, 12], z: [1, 2, 3], M: [m(1978, 2134, 404, 1616, 2400, 1792, 2400), m(2288, 0, 497, 1354, 2379, 1792, 2400), m(2220, 0, 478, 1314, 2400, 1792, 2400)] },
    deal: { kw: [], gap: [8, 8], z: [1, 2, 3], M: [] },
    event: { kw: ['수량', '예산'], gap: [26], z: [1, 2], M: [m(700, 846, 6, 893, 863, 900, 900), m(760, 888, 115, 785, 894, 900, 900)] }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;
  let hero, slidesEl, dotsEl, countEl, pauseBtn, S = [], n = 0, active = -1, dpr = 1;
  let playing = !reduce, heroVisible = true, last = 0;
  let barAnim = null; // 진행바 애니메이션 = 자동 넘김의 유일한 시간 기준(다 차는 순간 다음 배너로)
  let resizeTimer = 0, track, W = 1, tpos = 1, busy = false, busyT = 0, queued = null, cloneHead = null, cloneTail = null;
  let drag = null, dragging = false, suppressClick = false;
  const SPEED = 750;
  const counters = [];
  const par = { on: false };

  /* ---------- 마크업 ---------- */
  const TREE = `<svg class="hx-tree" viewBox="0 0 220 330" aria-hidden="true">
    <defs>
      <linearGradient id="hxTg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6e4c"/><stop offset="1" stop-color="#0a3022"/></linearGradient>
      <radialGradient id="hxTs"><stop offset="0" stop-color="#fff6cc" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd36b" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
      <linearGradient id="hxStar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#f6c64e"/><stop offset="1" stop-color="#c98a1c"/></linearGradient>
    </defs>
    <circle class="hx-tglow" cx="110" cy="40" r="48" fill="url(#hxTs)"/>
    <g class="hx-trays" stroke="#ffe3a0" stroke-width="1.2" stroke-linecap="round" opacity=".7">
      <path d="M110 6V18M110 62V74M76 40H88M132 40H144M86 16L94 24M126 56L134 64M134 16L126 24M94 56L86 64"/>
    </g>
    <path d="M110 52C118 70 132 88 150 104H132C146 124 162 142 182 160H158C172 182 192 204 214 224H182C196 246 210 266 220 286H0C10 266 24 246 38 224H6C28 204 48 182 62 160H38C58 142 74 124 88 104H70C88 88 102 70 110 52Z" fill="url(#hxTg)" stroke="rgba(255,214,130,.5)" stroke-width="1.4"/>
    <rect x="98" y="286" width="24" height="32" rx="3" fill="#3b2416"/>
    <g fill="none" stroke="#e9c46a" stroke-width="1.8" stroke-linecap="round" stroke-dasharray=".1 7" opacity=".9">
      <path d="M76 112Q112 128 146 106"/><path d="M48 168Q110 192 170 162"/><path d="M24 232Q112 262 198 228"/>
    </g>
    ${[[96, 96], [124, 92], [80, 140], [110, 132], [142, 146], [60, 196], [96, 186], [130, 200], [162, 190], [40, 256], [78, 246], [116, 262], [152, 250], [186, 258]]
      .map(([x, y], k) => `<circle class="hx-tl" cx="${x}" cy="${y}" r="3.2" fill="${['#ff5a5f', '#ffd257', '#fff4d6', '#3ddc84'][k % 4]}" style="--k:${k}"/>`).join('')}
    <path transform="translate(110 40)" d="M0-15L3.82-5.26L14.27-4.64L6.18 2.01L8.82 12.14L0 6.5L-8.82 12.14L-6.18 2.01L-14.27-4.64L-3.82-5.26Z" fill="url(#hxStar)" stroke="#fff3c4" stroke-width=".8"/>
  </svg>`;
  const ORN = (id, c1, c2) => `<div class="hx-orn"><i></i><svg viewBox="0 0 40 46" width="30" height="35" aria-hidden="true"><defs><radialGradient id="${id}" cx=".36" cy=".38" r=".75"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".2" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><rect x="15" y="1" width="10" height="7" rx="1.5" fill="#d9b45a"/><circle cx="20" cy="27" r="17" fill="url(#${id})"/><path d="M4.4 25Q20 31 35.6 25" stroke="#f3d27a" stroke-width="2" fill="none"/><path d="M5 31Q20 37 35 31" stroke="#f3d27a" stroke-width="1.2" fill="none" stroke-dasharray="1 3"/></svg></div>`;
  const BG = {
    b2b: ['<div class="hx-grad"></div><div class="hx-rays"></div>', '', '<div class="hx-glow"></div>'],
    gift: ['<div class="hx-grad"></div>' + TREE, '<div class="hx-snow"></div><svg class="hx-lights" aria-hidden="true"></svg>' + ORN('hxO1', '#e3263a', '#6e0a16') + ORN('hxO2', '#f2c14e', '#94640f') + ORN('hxO3', '#22915f', '#0a3a26'), '<div class="hx-halo"></div>'],
    premium: ['<div class="hx-grad"></div><div class="hx-velvet"></div><div class="hx-vig"></div>', '<div class="hx-frame"></div>', '<div class="hx-shafts"></div><div class="hx-niche"></div><div class="hx-floor"></div>'],
    deal: ['<div class="hx-grad"></div>', '', '<div class="hx-sunglow"></div><div class="hx-sun"></div>'],
    whisky: ['<div class="hx-grad"></div><div class="hx-velvet"></div>', '', '<div class="hx-silverbeam"></div><div class="hx-backlight"></div><div class="hx-icefloor"></div>'],
    event: ['<div class="hx-grad"></div><div class="hx-rays"></div>', '', '<div class="hx-glow"></div>']
  };

  function titleHTML(b, cfg, t0) {
    let k = 0;
    const html = String(b.title).split(/<br\s*\/?>/i).map(line => line.split(' ').filter(Boolean).map(w => {
      let inner = esc(w);
      if (/\d/.test(w)) inner = `<span class="hx-kw${b.key === 'deal' ? ' hx-pulse' : ''}">${inner}</span>`;
      else { const kw = cfg.kw.find(x => w.includes(x)); if (kw) inner = esc(w).replace(esc(kw), `<span class="hx-kw">${esc(kw)}</span>`); }
      return `<span class="hx-w hx-e" style="--d:${t0 + (k++) * WORD}ms">${inner}</span>`;
    }).join(' ')).join('<br>');
    return { html, end: t0 + Math.max(0, k - 1) * WORD };
  }

  function slideHTML(b, i, d) {
    const cfg = CFG[b.key] || CFG.b2b, bg = BG[b.key] || BG.b2b;
    let t = 0, copy = '';
    if (b.key === 'gift') { copy += `<p class="hx-script hx-e" aria-hidden="true" style="--d:0ms">${esc(b.script || 'Merry Christmas')}</p>`; t += STEP; }
    copy += `<p class="eyebrow hx-e" style="--d:${t}ms">${esc(b.eyebrow)}</p>`; t += STEP;
    const tt = titleHTML(b, cfg, t); t = tt.end + STEP;
    copy += `<h1>${tt.html}</h1><p class="lead hx-e" style="--d:${t}ms">${esc(b.lead)}</p>`; t += STEP;
    const kpiAt = -1;
    const primaryLink = b.link || '../index.html?'+routes[b.todo.match(/\((\d+)\)$/)[1]];
    copy += `<div class="ctas"><a href="${esc(primaryLink)}" target="_parent" class="btn lg hx-cta hx-e" style="--d:${t}ms">${esc(b.cta)}</a><a href="../index.html?${routes[b.todo2.match(/\((\d+)\)$/)[1]]}" target="_parent" class="btn lg ghost hx-e" style="--d:${t + STEP}ms">${esc(b.cta2)}</a></div>`;
    const photos = b.items.map((p, j) => {
      const dl = 250 + j * 140;
      return `<div class="hx-ph" style="z-index:${cfg.z[j] || 1}" data-j="${j}"><div class="hx-rise" style="--d:${dl}ms"><div class="hx-fl" style="--fd:${(3.2 + (j % 3) * .3).toFixed(1)}s;--fo:0s"><img class="hx-img" src="${p.img}" alt="${esc(p.name)}" draggable="false"></div></div></div>`;
    }).join('');
    return `
    <div class="slide s-${esc(b.key)}${DARK.has(b.key) ? ' dark' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${d.banners.length}" data-kpi="${kpiAt}">
      <div class="hx-bg" aria-hidden="true"><div class="hx-par">${bg[0]}<canvas class="hx-cv"></canvas>${bg[1]}</div></div>
      ${b.fullBanner ? `<a class="hx-uploaded-banner" href="${esc(primaryLink)}" target="_parent" aria-label="${esc(b.eyebrow)}"><img src="${esc(b.items[0].img)}" alt="${esc(b.eyebrow)}"></a>` : ''}
      <div class="in" ${b.fullBanner?'inert style="visibility:hidden"':''}>
        <div class="hx-copy">${copy}</div>
        <div class="hx-stage"><div class="hx-fx" aria-hidden="true">${bg[2]}</div><div class="hx-grp">${photos}</div></div>
      </div>${b.key === 'gift' ? '\n      <canvas class="hx-fg" aria-hidden="true"></canvas>' : ''}
    </div>`;
  }

  /* ---------- Canvas 효과 ---------- */
  function sprite(r, stops) {
    const c = document.createElement('canvas'), s = Math.max(2, Math.ceil(r * 2 * dpr));
    c.width = c.height = s;
    const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(([o, col]) => gr.addColorStop(o, col));
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    return c;
  }
  function star4(c, x, y, len, a, col) {
    c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = .9;
    c.beginPath(); c.moveTo(x - len, y); c.lineTo(x + len, y); c.moveTo(x, y - len); c.lineTo(x, y + len); c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(.8, len * .14), 0, TAU); c.fill();
  }

  const FX = {
    b2b(st) {
      let B = [], K = [], sp, w = 1, h = 1;
      const nb = any => ({ x: w * (.06 + .94 * Math.pow(Math.random(), .6)), y: any ? rnd(0, h) : h + rnd(5, 40), r: rnd(1.2, 5.2), v: rnd(22, 58), ph: rnd(0, TAU), a: rnd(3, 12), f: rnd(.6, 1.5) });
      return {
        init(W, H) {
          w = W; h = H;
          sp = sprite(40, [[0, 'rgba(255,228,168,.6)'], [.5, 'rgba(240,200,120,.2)'], [1, 'rgba(240,200,120,0)']]);
          B = Array.from({ length: Math.round(Math.min(110, Math.max(40, w * h / 9000))) }, () => nb(true));
          K = Array.from({ length: 9 }, () => ({ x: rnd(w * .3, w), y: rnd(0, h), r: rnd(30, 90), vx: rnd(-6, 6), vy: rnd(-5, -1), ph: rnd(0, TAU) }));
        },
        update(dt) {
          for (const b of B) { b.y -= b.v * (.5 + b.r / 8) * dt; if (b.y < -12) Object.assign(b, nb(false)); }
          for (const k of K) { k.x += k.vx * dt; k.y += k.vy * dt; if (k.y < -k.r) k.y = h + k.r; if (k.x < -k.r) k.x = w + k.r; if (k.x > w + k.r) k.x = -k.r; }
        },
        draw(c, t) {
          for (const k of K) { c.globalAlpha = Math.max(0, .35 + .25 * Math.sin(t * .6 + k.ph)) * st.safe(k.x, k.y); c.drawImage(sp, k.x - k.r, k.y - k.r, k.r * 2, k.r * 2); }
          for (const b of B) {
            const x = b.x + Math.sin(t * b.f + b.ph) * b.a;
            c.globalAlpha = st.safe(x, b.y) * Math.min(1, Math.max(0, b.y / 60));
            c.beginPath(); c.arc(x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(232,192,112,.22)'; c.fill();
            c.lineWidth = .9; c.strokeStyle = 'rgba(176,126,46,.6)'; c.stroke();
            c.beginPath(); c.arc(x - b.r * .35, b.y - b.r * .35, b.r * .28, 0, TAU); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
          }
          c.globalAlpha = 1;
        }
      };
    },
    gift(st) {
      let F = [], Z = [], K = [], w = 1, h = 1, spS, spG;
      const LAY = [{ r: [.7, 1.3], v: [16, 28], a: .55, wf: .45 }, { r: [1.4, 2.3], v: [30, 50], a: .8, wf: .8 }, { r: [2.6, 4.2], v: [55, 85], a: .95, wf: 1.25 }];
      const nf = (L, any) => { const l = LAY[L]; return { L, x: rnd(-20, w + 20), y: any ? rnd(-10, h) : rnd(-30, -5), r: rnd(l.r[0], l.r[1]), v: rnd(l.v[0], l.v[1]), ph: rnd(0, TAU), sa: rnd(6, 22), sf: rnd(.4, 1.2) }; };
      return {
        init(W, H) {
          w = W; h = H;
          spS = sprite(8, [[0, 'rgba(255,255,255,1)'], [.45, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]);
          spG = sprite(40, [[0, 'rgba(255,214,130,.62)'], [.4, 'rgba(255,190,90,.22)'], [1, 'rgba(255,190,90,0)']]);
          const A = w * h / 10000; F = [];
          [.62, .44, .22].forEach((m, L) => { for (let i = 0; i < Math.round(A * m); i++) F.push(nf(L, true)); });
          Z = Array.from({ length: 28 }, () => ({ x: rnd(0, w), y: rnd(50, h * .55), s: rnd(1.2, 2.6), ph: rnd(0, TAU), sp: rnd(.8, 2.2) }));
          K = Array.from({ length: 12 }, () => ({ x: rnd(w * .3, w), y: rnd(h * .1, h * .8), r: rnd(18, 54), ph: rnd(0, TAU), vx: rnd(-5, 5), vy: rnd(-4, 4) }));
        },
        update(dt, t) {
          const wind = Math.sin(t * .23) * 16 + Math.sin(t * .87 + 1) * 6;
          for (const f of F) {
            f.y += f.v * dt; f.x += wind * LAY[f.L].wf * dt;
            if (f.y > h + 8 || f.x < -40 || f.x > w + 40) Object.assign(f, nf(f.L, false));
          }
          for (const k of K) { k.x += k.vx * dt; k.y += k.vy * dt; if (k.x < 0 || k.x > w) k.vx *= -1; if (k.y < 0 || k.y > h) k.vy *= -1; }
        },
        draw(c, t) {
          c.globalCompositeOperation = 'lighter';
          for (const k of K) { c.globalAlpha = Math.max(0, .28 + .22 * Math.sin(t * .7 + k.ph)) * st.safe(k.x, k.y, .5); c.drawImage(spG, k.x - k.r, k.y - k.r, k.r * 2, k.r * 2); }
          c.globalCompositeOperation = 'source-over';
          for (const z of Z) { const a = Math.pow(Math.abs(Math.sin(t * z.sp + z.ph)), 4) * st.safe(z.x, z.y, .5); if (a > .03) star4(c, z.x, z.y, z.s * (2 + 2 * a), a, '#fff1c9'); }
          c.fillStyle = '#ffffff';
          for (const f of F) {
            const x = f.x + Math.sin(t * f.sf + f.ph) * f.sa;
            c.globalAlpha = LAY[f.L].a * st.safe(x, f.y, .55);
            if (f.L === 2) c.drawImage(spS, x - f.r * 1.6, f.y - f.r * 1.6, f.r * 3.2, f.r * 3.2);
            else { c.beginPath(); c.arc(x, f.y, f.r, 0, TAU); c.fill(); }
          }
          c.globalAlpha = 1;
        }
      };
    },
    premium(st, amber) {
      let D = [], K = [], G = [], w = 1, h = 1, spD, spK;
      const nd = any => ({ x: rnd(0, w), y: any ? rnd(0, h) : h + 5, r: rnd(.5, 1.9), vx: rnd(-7, 7), vy: rnd(-16, -4), ph: rnd(0, TAU), tw: rnd(.8, 2.4) });
      return {
        init(W, H) {
          w = W; h = H;
          spD = sprite(6, [[0, 'rgba(255,240,200,1)'], [.35, 'rgba(240,196,110,.7)'], [1, 'rgba(240,196,110,0)']]);
          spK = amber ? sprite(60, [[0, 'rgba(110,150,210,.22)'], [.5, 'rgba(70,110,170,.08)'], [1, 'rgba(70,110,170,0)']])
                      : sprite(60, [[0, 'rgba(200,156,92,.16)'], [.5, 'rgba(160,120,64,.05)'], [1, 'rgba(160,120,64,0)']]);
          D = Array.from({ length: Math.round(Math.min(120, Math.max(50, w * h / 8000))) }, () => nd(true));
          K = Array.from({ length: 6 }, () => ({ x: rnd(0, w), y: rnd(0, h), r: rnd(60, 140), ph: rnd(0, TAU) }));
          // 프리미엄: 천천히 반짝이는 금가루(별빛) — 글자 영역은 st.safe로 흐리게
          G = amber ? [] : Array.from({ length: 18 }, () => ({ x: rnd(0, w), y: rnd(0, h), s: rnd(1.3, 2.6), ph: rnd(0, TAU), sp: rnd(.3, .7), vy: rnd(-5, -2) }));
        },
        update(dt, t) {
          for (const p of D) {
            p.x += (p.vx + Math.sin(t * .5 + p.ph) * 4) * dt; p.y += p.vy * dt;
            if (p.y < -6) Object.assign(p, nd(false)); if (p.x < -6) p.x = w + 6; if (p.x > w + 6) p.x = -6;
          }
          for (const g of G) { g.y += g.vy * dt; if (g.y < -10) { g.y = h + 10; g.x = rnd(0, w); } }
        },
        draw(c, t) {
          const g = st.geo, bx = g.cx, by = g.stage.t - 150, bh = Math.max(1, g.stage.b - by);
          c.globalCompositeOperation = 'lighter';
          for (const k of K) { c.globalAlpha = .5 + .3 * Math.sin(t * .3 + k.ph); c.drawImage(spK, k.x - k.r, k.y - k.r, k.r * 2, k.r * 2); }
          for (const p of D) {
            const f = Math.min(1, Math.max(0, (p.y - by) / bh)), half = (84 + 516 * f) / 2 * g.beamScale;
            const inBeam = p.y > by && Math.abs(p.x - bx) < half;
            c.globalAlpha = (.3 + .7 * Math.abs(Math.sin(t * p.tw + p.ph))) * (inBeam ? 1 : .45) * st.safe(p.x, p.y, .4);
            const s = p.r * (inBeam ? 3.6 : 3);
            c.drawImage(spD, p.x - s, p.y - s, s * 2, s * 2);
          }
          for (const q of G) {
            const a = Math.pow(Math.max(0, Math.sin(t * q.sp + q.ph)), 6) * st.safe(q.x, q.y, .12);
            if (a < .03) continue;
            c.globalAlpha = a * .8; c.drawImage(spD, q.x - q.s * 4, q.y - q.s * 4, q.s * 8, q.s * 8);
            star4(c, q.x, q.y, q.s * (2.5 + 3 * a), a, '#ffe8b4');
          }
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        }
      };
    },
    deal(st) {
      let C = [], w = 1, h = 1, acc = 0, gentle = 0;
      const COL = ['#C29E68', '#8C2B3E', '#FFFFFF', '#E9B949', '#D9643A', '#F4D58D', '#B5476A'];
      const piece = (x, y, vx, vy, g) => ({ x, y, vx, vy, g, w: rnd(5, 9), h: rnd(9, 15), rot: rnd(0, TAU), vr: rnd(-6, 6), fs: rnd(4, 10), ph: rnd(0, TAU), c: COL[(Math.random() * COL.length) | 0], sw: rnd(10, 30) });
      return {
        init(W, H) {
          w = W; h = H; C = []; gentle = 0;
          if (reduce) for (let i = 0; i < 40; i++) { C.push(piece(rnd(0, w), rnd(0, h), 0, 0, true)); gentle++; }
        },
        enter() {
          if (reduce) return;
          const o = st.geo;
          for (let i = 0; i < 150; i++) { const a = rnd(-Math.PI * .95, -Math.PI * .05), s = rnd(300, 820); C.push(piece(o.cx, o.cy, Math.cos(a) * s, Math.sin(a) * s, false)); }
        },
        update(dt, t) {
          acc += dt;
          if (gentle < 44 && acc > .09) { acc = 0; C.push(piece(rnd(0, w), -14, 0, rnd(38, 80), true)); gentle++; }
          const drag = Math.pow(.05, dt);
          for (let i = C.length - 1; i >= 0; i--) {
            const p = C[i];
            if (p.g) { p.y += p.vy * dt; p.x += Math.sin(t * 1.3 + p.ph) * p.sw * dt; }
            else { p.vy += 560 * dt; p.vx *= drag; p.vy *= drag; p.x += p.vx * dt; p.y += p.vy * dt; }
            p.rot += p.vr * dt;
            if (p.y > h + 20) { if (p.g) gentle--; C.splice(i, 1); }
          }
        },
        draw(c, t) {
          for (const p of C) {
            c.save(); c.globalAlpha = st.safe(p.x, p.y, .4); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(t * p.fs + p.ph));
            c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
          }
          c.globalAlpha = 1;
        }
      };
    },
    whisky(st) { return FX.premium(st, true); }
  };

  // 크리스마스: 사진 등장 순간 사진 위로 터지는 금가루(전경 캔버스)
  function burstFX() {
    let P = [], sp = null;
    return {
      burst(x, y) {
        if (!sp) sp = sprite(10, [[0, 'rgba(255,244,200,1)'], [.3, 'rgba(255,210,120,.8)'], [1, 'rgba(255,190,90,0)']]);
        for (let i = 0; i < 46; i++) P.push({ x: x + rnd(-30, 30), y: y + rnd(-6, 10), vx: rnd(-170, 170), vy: rnd(-280, -60), life: rnd(.9, 1.6), age: 0, r: rnd(.7, 2.2) });
      },
      get busy() { return P.length > 0; },
      reset() { P = []; sp = null; },
      update(dt) {
        for (let i = P.length - 1; i >= 0; i--) {
          const p = P[i]; p.age += dt; p.vy += 380 * dt; p.vx *= 1 - Math.min(1, 1.5 * dt); p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.age > p.life) P.splice(i, 1);
        }
      },
      draw(c) {
        c.globalCompositeOperation = 'lighter';
        for (const p of P) {
          const a = 1 - p.age / p.life;
          c.globalAlpha = a; c.drawImage(sp, p.x - p.r * 3, p.y - p.r * 3, p.r * 6, p.r * 6);
          c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(p.x, p.y, p.r * .6, 0, TAU); c.fill();
        }
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
    };
  }

  /* ---------- 슬라이드 상태 ---------- */
  function makeState(el, b) {
    const cfg = CFG[b.key] || CFG.b2b;
    const st = {
      el, key: b.key, cfg, dark: DARK.has(b.key), timers: [], offT: 0, parApplied: false, fgDirty: false,
      inn: el.querySelector('.in'), copy: el.querySelector('.hx-copy'), stage: el.querySelector('.hx-stage'), grp: el.querySelector('.hx-grp'), parEl: el.querySelector('.hx-par'),
      cv: el.querySelector('.hx-cv'), fg: el.querySelector('.hx-fg'), kpiAt: +el.dataset.kpi,
      imgs: [...el.querySelectorAll('.hx-ph')].map(ph => ({ ph, el: ph.querySelector('.hx-img'), M: b.customImage ? null : cfg.M[+ph.dataset.j] || null, custom: b.customImage })),
      zone: { l: 0, t: 0, r: 0, b: 0 }, geo: { stage: { l: 0, t: 0, r: 1, b: 1 }, cx: 0, cy: 0, beamScale: 1 }, pw: 1, ph: 1
    };
    st.ctx = st.cv.getContext('2d');
    if (st.fg) { st.fctx = st.fg.getContext('2d'); st.bfx = burstFX(); }
    st.safe = (x, y, m = .35) => {
      const z = st.zone, dx = Math.max(z.l - x, 0, x - z.r), dy = Math.max(z.t - y, 0, y - z.b);
      return m + (1 - m) * Math.min(1, Math.hypot(dx, dy) / 60);
    };
    st.fx = (FX[b.key] || FX.b2b)(st);
    st.imgs.forEach(im => { if (!im.el.complete) im.el.addEventListener('load', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 60); }, { once: true }); });
    return st;
  }

  function fitPhotos(st) {
    const mob = innerWidth <= 760, hb = HB * (mob ? .6 : 1), gapK = mob ? .6 : 1;
    let avail;
    if (mob) { st.stage.style.width = ''; st.stage.style.marginLeft = st.stage.style.marginRight = ''; avail = Math.max(60, st.stage.clientWidth - 12); }
    else {
      const cs = getComputedStyle(st.inn), inner = st.inn.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const pad = st.cfg.pad || 0; // 사진 뒤 장식(아치 등)이 차지하는 좌우 폭
      st.stage.style.marginLeft = st.stage.style.marginRight = pad ? pad + 'px' : '';
      avail = Math.max(120, Math.min(MAXW, inner - st.copy.offsetWidth - (parseFloat(cs.columnGap) || 0) - 2 * pad - 4));
    }
    for (const image of st.imgs) {
      if (image.custom && image.el.naturalHeight) {
        const w = image.el.naturalWidth, h = image.el.naturalHeight;
        image.M = m(h,0,0,w,h,w,h);
      }
    }
    const maxH = st.stage.clientHeight - (mob ? 18 : BASE) - 8;
    // 이미지별 배율: 병 = hb, 세트는 상자 ≤ hb×1.05
    const sc = st.imgs.map(im => { const M = im.M || { bt: im.el.naturalHeight || 1, bx: 0 }; return Math.min(hb / M.bt, M.bx ? hb * 1.05 / M.bx : Infinity, maxH / (M.bx || M.bt)); });
    let tot = 0;
    st.imgs.forEach((im, j) => { const M = im.M; tot += M ? (M.r - M.l) * sc[j] : 100; if (j) tot += (st.cfg.gap[j - 1] || 0) * gapK; });
    const f = Math.min(1, avail / Math.max(1, tot));
    let used = 0;
    st.imgs.forEach((im, j) => {
      const M = im.M; if (!M) return;
      let k = sc[j] * f;
      k = Math.min(k, .5); // 표시 크기 × 2 ≤ 원본
      used += (M.r - M.l) * k + (j ? (st.cfg.gap[j - 1] || 0) * gapK * f : 0);
      im.el.style.height = (M.H * k).toFixed(2) + 'px';          // 원본 비율 유지(width: auto)
      im.ph.style.marginLeft = ((j ? (st.cfg.gap[j - 1] || 0) * gapK * f : 0) - M.l * k).toFixed(2) + 'px';
      im.ph.style.marginRight = (-(M.W - M.r) * k).toFixed(2) + 'px';
      im.ph.style.marginBottom = (-(M.H - M.b) * k).toFixed(2) + 'px'; // 내용 바닥을 같은 선에
    });
    // 데스크톱: 무대 폭 = 사진 묶음 실제 폭 → [문구 + 사진] 묶음 전체가 화면 가운데(좌우 여백 같음)
    if (!mob) st.stage.style.width = Math.ceil(used) + 'px';
  }

  function sizeCanvas(cv, ctx, w, h) {
    cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function measure(st) {
    const W = st.el.clientWidth, H = st.el.clientHeight;
    st.pw = W + 32; st.ph = H + 32;
    sizeCanvas(st.cv, st.ctx, st.pw, st.ph);
    if (st.fg) sizeCanvas(st.fg, st.fctx, W, H);
    const ox = st.inn.offsetLeft + 16, oy = st.inn.offsetTop + 16, cp = st.copy, sg = st.stage;
    st.zone = { l: ox + cp.offsetLeft - 12, t: oy + cp.offsetTop - 12, r: ox + cp.offsetLeft + cp.offsetWidth + 12, b: oy + cp.offsetTop + cp.offsetHeight + 12 };
    const s = { l: ox + sg.offsetLeft, t: oy + sg.offsetTop, r: ox + sg.offsetLeft + sg.offsetWidth, b: oy + sg.offsetTop + sg.offsetHeight };
    st.geo = { stage: s, cx: (s.l + s.r) / 2, cy: s.t + (s.b - s.t) * .45, beamScale: innerWidth <= 760 ? .57 : 1 };
    st.fx.init(st.pw, st.ph);
    if (st.key === 'gift') layoutGift(st, W, H);
    if (reduce) { st.ctx.clearRect(0, 0, st.pw, st.ph); st.fx.update(0, 0); st.fx.draw(st.ctx, 1.3); }
  }

  // 전구 줄·쌓인 눈·오너먼트 위치(슬라이드 폭에 맞춰 다시 그림)
  function layoutGift(st, W, H) {
    const PW = W + 32, mob = innerWidth <= 760;
    const svg = st.el.querySelector('.hx-lights');
    const cnt = Math.max(2, Math.round(PW / (mob ? 150 : 230))), sw = PW / cnt, top = 4, sag = mob ? 14 : 24;
    const COLS = ['#ff3b4e', '#2fe08a', '#ffd257', '#fff4d6'];
    let path = '', bulbs = '', k = 0;
    for (let s = 0; s < cnt; s++) {
      const x0 = s * sw, x1 = x0 + sw, cx = x0 + sw / 2, cy = top + 2 * sag, m = Math.max(3, Math.round(sw / 42));
      path += `M${x0.toFixed(1)} ${top}Q${cx.toFixed(1)} ${cy} ${x1.toFixed(1)} ${top}`;
      for (let q = 1; q < m; q++) {
        const t = q / m, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * cy + t * t * top;
        const c = k % 4;
        bulbs += `<g class="hx-bulb" style="--k:${k}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="hx-bh" cy="8" r="13" fill="url(#hxL${c})"/><rect x="-2.6" y="-1" width="5.2" height="4" rx="1" fill="#2c3326"/><ellipse class="hx-bb" cy="8" rx="3.6" ry="5.6" fill="${COLS[c]}"/></g>`;
        k++;
      }
    }
    svg.setAttribute('width', PW); svg.setAttribute('height', 90); svg.setAttribute('viewBox', `0 0 ${PW} 90`);
    svg.innerHTML = `<defs>${COLS.map((c, i) => `<radialGradient id="hxL${i}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs><path d="${path}" fill="none" stroke="#18241d" stroke-width="2"/>${bulbs}`;
    // 바닥에 쌓인 눈 (고정 시드로 매번 같은 모양)
    let seed = 7; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const SH = 64, hi = mob ? [12, 26] : [7, 17], pts = []; // 데스크톱은 탭 바 글자 아래로 낮게
    for (let x = -40; x <= PW + 140; x += 80 + sr() * 70) pts.push([x, SH - (hi[0] + sr() * (hi[1] - hi[0]))]);
    let d = `M-40 ${SH}L${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [qx, qy] = pts[i]; d += `Q${px} ${py} ${((px + qx) / 2).toFixed(1)} ${((py + qy) / 2).toFixed(1)}`; }
    d += `L${PW + 140} ${SH}Z`;
    st.el.querySelector('.hx-snow').innerHTML = `<svg viewBox="0 0 ${PW} ${SH}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hxSn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e6eef9"/><stop offset="1" stop-color="#c3d2e8"/></linearGradient></defs><path d="${d}" fill="url(#hxSn)"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="1.5" opacity=".9"/></svg>`;
    // 트리: 데스크톱은 오른쪽 끝을 와인 묶음 오른쪽 끝에 맞춰 화살표와 겹치지 않게
    const tree = st.el.querySelector('.hx-tree'); if (tree) tree.style.right = mob ? '' : Math.max(0, PW - st.geo.stage.r).toFixed(0) + 'px';
    // 오너먼트: 문구·사진 라벨을 가리지 않는 위치(사진 묶음 위쪽, 가장자리)
    const g = st.geo.stage, orns = st.el.querySelectorAll('.hx-orn');
    const center = st.imgs[1] || st.imgs[0];
    const cTop = g.b - (mob ? 18 : 14) - (center ? center.el.offsetHeight : 300);
    let pos;
    if (mob) pos = [[PW * .78, 4], [PW * .9, 16], [PW * .97, 6]];
    else {
      const gl = g.l + st.grp.offsetLeft + (st.imgs[0] ? st.imgs[0].ph.offsetLeft : 0);
      pos = [[Math.max(g.l + 8, gl - 22), Math.min(70, cTop - 66)], [(g.l + g.r) / 2 - 70, Math.max(6, Math.min(44, cTop - 66))], [Math.min(PW - 24, g.r + (PW - g.r) / 2), 52]];
    }
    orns.forEach((o, i) => { o.style.setProperty('--x', pos[i][0].toFixed(0) + 'px'); o.style.setProperty('--l', Math.max(4, pos[i][1]).toFixed(0) + 'px'); o.style.setProperty('--sw', (2.6 + i * .5) + 's'); });
  }

  function resetPar(st) { st.parEl.style.transform = ''; st.copy.style.transform = ''; st.grp.style.transform = ''; }

  // 글자의 실제 잉크 왼쪽 여백(px): 큰 글씨일수록 첫 글자 안쪽 여백이 커서 작은 글씨가 튀어나와 보임
  const inkCv = document.createElement('canvas').getContext('2d');
  function inkLeft(el) {
    if (!el) return 0;
    const t = el.textContent.trim(); if (!t) return 0;
    const cs = getComputedStyle(el);
    inkCv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return -inkCv.measureText(t[0]).actualBoundingBoxLeft || 0;
  }
  function alignCopy(st) {
    const c = st.copy, h = inkLeft(c.querySelector('h1'));
    const set = (k, el) => c.style.setProperty(k, Math.max(0, h - inkLeft(el)).toFixed(1) + 'px');
    set('--ink-s', c.querySelector('.hx-script')); set('--ink-e', c.querySelector('.eyebrow')); set('--ink-l', c.querySelector('.lead'));
    c.style.setProperty('--ink-b', Math.max(0, h).toFixed(1) + 'px');
  }

  function layout() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    S.forEach(alignCopy);
    par.on = false; // 마우스 패럴랙스 사용 안 함
    S.forEach(resetPar);
    S.forEach(st => { fitPhotos(st); measure(st); if (st.bfx) st.bfx.reset(); });
    makeClones();
    W = slidesEl.clientWidth || 1;
    setX(tpos, false);
  }

  /* ---------- 캐러셀: transform 트랙 [n'] 1 … n [1'] ---------- */
  // 복제 슬라이드: 진짜 슬라이드와 같은 DOM을 복사(사진은 같은 <img> 원본), 캔버스는 매 프레임 진짜 캔버스를 그대로 옮겨 그림
  function makeClones() {
    [cloneHead, cloneTail].forEach(c => c && c.el.remove());
    const mk = st => {
      const el = st.el.cloneNode(true);
      el.setAttribute('aria-hidden', 'true'); el.inert = true; el.removeAttribute('aria-roledescription'); el.removeAttribute('aria-label'); el.classList.add('hx-clone');
      el.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      const cvs = [...el.querySelectorAll('canvas')];
      return { el, of: st, pairs: cvs.map((cv, q) => [cv.getContext('2d'), [st.cv, st.fg].filter(Boolean)[q]]) };
    };
    cloneHead = mk(S[n - 1]); cloneTail = mk(S[0]);
    track.insertBefore(cloneHead.el, track.firstChild); track.appendChild(cloneTail.el);
    syncClone(cloneHead); syncClone(cloneTail);
  }
  // 복제본의 상태 클래스(활성·재생)를 진짜 슬라이드와 같은 순간에 맞춤 → 순간 이동 때 애니메이션 위치가 같음
  function syncClone(c) {
    if (!c) return;
    ['is-active', 'play'].forEach(k => c.el.classList.toggle(k, c.of.el.classList.contains(k)));
  }
  function restartPlay(el) { el.classList.remove('play'); void el.offsetWidth; el.classList.add('play'); }
  const cloneFor = st => [cloneHead, cloneTail].filter(c => c && c.of === st);
  function setX(t, animate) {
    tpos = t;
    track.style.transition = animate && !reduce ? `transform ${SPEED}ms cubic-bezier(.65, 0, .25, 1)` : 'none';
    track.style.transform = `translate3d(${(-t * W).toFixed(1)}px, 0, 0)`;
  }
  function settle() {
    busy = false; clearTimeout(busyT);
    if (tpos === n + 1) setX(1, false);      // 1' → 진짜 1번(같은 화면이라 보이지 않음)
    else if (tpos === 0) setX(n, false);     // n' → 진짜 n번
    void track.offsetWidth;
    if (queued !== null) { const q = queued; queued = null; q(); }
  }
  // dir: 1 = 다음(오른쪽에서 들어옴), -1 = 이전, 0 = 탭으로 직접 이동
  function go(i, dir = 0) {
    // 전환 중 입력은 마지막 하나만 보관(방향 입력은 실행 시점의 현재 위치 기준으로 다시 계산)
    if (busy || dragging) { queued = dir ? () => go(active + dir, dir) : () => go(i, 0); return; }
    const k = ((i % n) + n) % n;
    if (k === active) return;
    let t = k + 1;
    if (dir > 0 && k === 0 && active === n - 1) t = n + 1;
    if (dir < 0 && k === n - 1 && active === 0) t = 0;
    setActive(k);
    if (reduce) { setX(t, false); settle(); return; }
    busy = true; setX(t, true);
    clearTimeout(busyT); busyT = setTimeout(settle, SPEED + 200); // transitionend 누락 대비
  }
  function mark() {
    [...dotsEl.children].forEach((b, j) => { b.setAttribute('aria-current', String(j === active)); b.setAttribute('aria-selected', String(j === active)); });
    countEl.textContent = `${active + 1} / ${n}`;
  }
  const ICON = { prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7v10M15 7v10"/></svg>', play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5l9 5.5-9 5.5z" class="f"/></svg>' };
  // 현재 배너 바만 0→100% 일정한 속도(linear)로 채움. 끝나는 순간(onfinish) 다음 배너로 넘김
  function startBar() {
    if (barAnim) { barAnim.onfinish = null; barAnim.cancel(); }
    [...dotsEl.children].forEach(b => { b.firstChild.style.transform = 'scaleX(0)'; });
    const fill = dotsEl.children[active] && dotsEl.children[active].firstChild;
    if (!fill) return;
    barAnim = fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DUR, easing: 'linear', fill: 'forwards' });
    barAnim.onfinish = () => go(active + 1, 1);
    applyRun();
  }
  // 재생 조건: 재생 상태 + 끌기 중 아님 + 탭이 보이는 중. 멈추면 그 자리에서 정지, 다시 재생하면 이어서
  function applyRun() {
    if (!barAnim || barAnim.playState === 'finished') return;
    const run = playing && !dragging && !document.hidden;
    if (run && barAnim.playState !== 'running') barAnim.play();
    else if (!run && barAnim.playState === 'running') barAnim.pause();
  }
  function sync() {
    pauseBtn.innerHTML = playing ? ICON.pause : ICON.play;
    pauseBtn.setAttribute('aria-label', playing ? '자동 넘김 멈춤' : '자동 넘김 시작');
    hero.classList.toggle('hx-paused', !playing);
    applyRun();
  }
  function leave(st) {
    st.timers.forEach(clearTimeout); st.timers = [];
    for (let i = counters.length - 1; i >= 0; i--) if (counters[i].st === st) { counters[i].el.textContent = counters[i].to.toLocaleString('ko-KR'); counters.splice(i, 1); }
  }
  function enter(st) {
    if (reduce) return;
    const now = performance.now();
    if (st.kpiAt >= 0) st.el.querySelectorAll('[data-to]').forEach(el => { const to = +el.dataset.to; el.textContent = '0'; counters.push({ st, el, to, start: now + st.kpiAt + 150, dur: 1400 }); });
    if (st.bfx) st.imgs.forEach((im, j) => st.timers.push(setTimeout(() => {
      const r = im.el.getBoundingClientRect(), s = st.el.getBoundingClientRect();
      st.bfx.burst(r.left - s.left + r.width / 2, r.top - s.top + r.height * .18);
    }, 250 + j * 140 + 580)));
    if (st.fx.enter) st.timers.push(setTimeout(() => st.fx.enter(), 320));
  }
  function setActive(i) {
    if (i === active) return;
    const prev = active; active = i;
    S.forEach((st, j) => st.el.classList.toggle('is-active', j === i));
    if (prev >= 0) {
      const ps = S[prev]; leave(ps);
      clearTimeout(ps.offT); ps.offT = setTimeout(() => { if (active !== prev) { ps.el.classList.remove('play'); cloneFor(ps).forEach(syncClone); } }, SPEED + 200);
    }
    S.forEach((st, j) => { if (j !== i && j !== prev) st.el.classList.remove('play'); });
    const st = S[i]; clearTimeout(st.offT);
    restartPlay(st.el);
    [cloneHead, cloneTail].forEach(c => { if (!c) return; syncClone(c); if (c.of === st) restartPlay(c.el); });
    enter(st);
    hero.dataset.tone = st.dark ? 'dark' : 'light';
    mark();
    startBar();
  }

  /* ---------- 드래그·스와이프(pointer) ---------- */
  function onDown(e) {
    if (e.button > 0 || busy || n < 2) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, on: false, lx: e.clientX, lt: performance.now(), v: 0 };
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 10) drag = null; return; }
      drag.on = true; dragging = true; hero.classList.add('hx-drag'); applyRun();
      try { slidesEl.setPointerCapture(e.pointerId); } catch (_) {}
    }
    const now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
    drag.dx = dx;
    track.style.transition = 'none';
    track.style.transform = `translate3d(${(-tpos * W + dx).toFixed(1)}px, 0, 0)`;
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.on) return;
    dragging = false; hero.classList.remove('hx-drag'); applyRun();
    suppressClick = true; setTimeout(() => { suppressClick = false; }, 0);
    const far = Math.abs(d.dx) >= W * .15, flick = Math.abs(d.v) > .5 && Math.abs(d.dx) > 20;
    if (e.type !== 'pointercancel' && (far || flick)) go(active + (d.dx < 0 ? 1 : -1), d.dx < 0 ? 1 : -1);
    else { busy = true; setX(tpos, true); clearTimeout(busyT); busyT = setTimeout(settle, SPEED + 200); }
  }

  function tick(now) {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    const t = now / 1000;
    for (let i = counters.length - 1; i >= 0; i--) {
      const c = counters[i], p = Math.min(1, Math.max(0, (now - c.start) / c.dur));
      c.el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * c.to).toLocaleString('ko-KR');
      if (p >= 1) counters.splice(i, 1);
    }
    if (heroVisible && !reduce) {
      // 지금 보이는 트랙 칸(복제 포함)만 그림
      const m = new DOMMatrixReadOnly(getComputedStyle(track).transform), sp = -m.m41 / W;
      const a = Math.max(0, Math.floor(sp + .001)), b = Math.min(n + 1, Math.ceil(sp - .001));
      const done = new Set();
      for (let q = a; q <= b; q++) {
        const st = S[(q - 1 + n) % n];
        if (!done.has(st)) {
          done.add(st);
          st.fx.update(dt, t); st.ctx.clearRect(0, 0, st.pw, st.ph); st.fx.draw(st.ctx, t);
          if (st.bfx && (st.bfx.busy || st.fgDirty)) { st.bfx.update(dt); st.fctx.clearRect(0, 0, st.pw, st.ph); st.bfx.draw(st.fctx); st.fgDirty = st.bfx.busy; }
        }
        const c = q === 0 ? cloneHead : q === n + 1 ? cloneTail : null;
        if (c) c.pairs.forEach(([cx, src]) => { if (cx.canvas.width !== src.width || cx.canvas.height !== src.height) { cx.canvas.width = src.width; cx.canvas.height = src.height; } cx.clearRect(0, 0, src.width, src.height); cx.drawImage(src, 0, 0); });
      }
    }
    requestAnimationFrame(tick);
  }

  function init(d) {
    hero = document.querySelector('.hero'); slidesEl = document.getElementById('slides');
    hero.classList.add('hx'); if (!reduce) hero.classList.add('hx-on');
    n = d.banners.length;
    // 컨트롤: 하단 가운데 진행 바(바만) + 일시정지, 좌우 화살표는 배너 양옆
    hero.querySelector('.ctl .in').innerHTML = `<div class="hx-tabs" id="dots" role="tablist" aria-label="배너 선택">${d.banners.map((b, i) => `<button type="button" role="tab" aria-label="${i + 1}번 배너: ${esc(b.eyebrow)}"><i></i></button>`).join('')}</div><button type="button" id="pause" class="hx-pause"></button><span class="count hx-sr" id="count" aria-live="polite"></span>`;
    hero.insertAdjacentHTML('beforeend', `<button type="button" id="prev" class="hx-arrow hx-prev" aria-label="이전 배너">${ICON.prev}</button><button type="button" id="next" class="hx-arrow hx-next" aria-label="다음 배너">${ICON.next}</button>`);
    dotsEl = document.getElementById('dots'); countEl = document.getElementById('count'); pauseBtn = document.getElementById('pause');
    slidesEl.innerHTML = `<div class="hx-track">${d.banners.map((b, i) => slideHTML(b, i, d)).join('')}</div>`;
    track = slidesEl.firstElementChild;
    const els = [...track.children];
    S = d.banners.map((b, i) => makeState(els[i], b));
    track.addEventListener('transitionend', e => { if (e.target === track && e.propertyName === 'transform') settle(); });
    document.getElementById('prev').onclick = () => go(active - 1, -1);
    document.getElementById('next').onclick = () => go(active + 1, 1);
    dotsEl.onclick = e => { const b = e.target.closest('button'); if (b) go([...dotsEl.children].indexOf(b), 0); };
    slidesEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1, 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1, -1); } });
    slidesEl.addEventListener('pointerdown', onDown);
    slidesEl.addEventListener('pointermove', onMove);
    slidesEl.addEventListener('pointerup', onUp); slidesEl.addEventListener('pointercancel', onUp);
    slidesEl.addEventListener('click', e => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } }, true);
    slidesEl.addEventListener('dragstart', e => e.preventDefault());
    pauseBtn.onclick = () => { playing = !playing; sync(); };
    document.addEventListener('visibilitychange', applyRun); // 다른 탭: 멈춤 → 돌아오면 이어서
    addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 120); });
    if ('IntersectionObserver' in window) { const heroIO = new IntersectionObserver(es => { heroVisible = es[es.length - 1].isIntersecting; }); heroIO.observe(hero); }
    tpos = 1;
    sync();
    setActive(0);
    layout();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => layout());
    last = performance.now();
    requestAnimationFrame(tick);
  }
  return { init };

})();

const BANNERS = [
  { key: 'gift', script: 'Cheers to the Holidays!', eyebrow: '연말 선물 기획전', title: '설렘이 깊어지는 12월,<br>와인이 있는 크리스마스',
    lead: '일 년에 한 번, 이 계절을 위한 특별한 와인.', cta: '선물세트 보기 →', todo: '선물세트(302)', cta2: '대량 주문 견적', todo2: '견적 요청(502)',
    items: [{ name: '산타 아니타 글루바인 Santa Anita Gluhwein', img: 'img/x_santaanita.png' }, { name: '모젤 크리스마스 리슬링 Mosel Christmas Riesling', img: 'img/x_riesling.png' }, { name: '모젤 크리스마스 로제 Mosel Christmas Rose', img: 'img/x_rose.png' }] },
  { key: 'b2b', eyebrow: 'WINE', title: '일상의 즐거움부터<br>특별한 순간까지',
    lead: '세계 각국의 2,000여 종 와인, 당신의 취향에 맞는 와인을 만나보세요.', cta: '와인 둘러보기 →', todo: '와인 목록(100)', cta2: '매장 상담 안내', todo2: '매장 안내(050)',
    items: [{ name: '클라우디 베이 쇼비뇽 블랑 Cloudy Bay Sauvignon Blanc', img: 'img/b_cloudybay.png' }, { name: '판티니 그랑 뀌베 비앙코 Fantini Gran Cuvee Bianco', img: 'img/b_fantini.png' }, { name: '모엣 샹동 브뤼 임페리얼 기프트 박스 Moet & Chandon Brut Imperial', img: 'img/b_moet_fix.webp' }] },
  { key: 'premium', eyebrow: 'PREMIUM COLLECTION', title: '그랑크뤼와<br>프레스티지 샴페인',
    lead: '샤또 마고, 크리스탈, 돔 페리뇽까지. 특별한 날을 위한 서울와인 셀렉션.', cta: '컬렉션 보기 →', todo: '프리미엄(400)', cta2: '매장 상담 안내', todo2: '매장 안내(050)',
    items: [{ name: '루이 로드레 크리스탈 로제 Louis Roederer Cristal Rose', img: 'img/p_cristalrose_fix.webp' }, { name: '돔 페리뇽 빈티지 2015 Dom Perignon Vintage 2015', img: 'img/p_domperignon.png' }, { name: '샤또 마고 2015 Chateau Margaux 2015', img: 'img/p_margaux2015.png' }] },
  { key: 'whisky', eyebrow: 'SPIRITS', title: '싱글몰트부터 블렌디드까지,<br>위스키 200여 종',
    lead: '글렌피딕, 맥캘란, 발렌타인. 선물용 케이스 상품도 함께 준비했습니다.', cta: '위스키 보기 →', todo: '위스키(201)', cta2: '스피릿 전체', todo2: '스피릿(200)',
    items: [{ name: '글렌피딕 18년 Glenfiddich 18 Years Old', img: 'img/w_glenfiddich18.png' }, { name: "발렌타인 21년 Ballantine's 21 Years Old", img: 'img/w_ballantines21.png' }, { name: '맥캘란 12년 쉐리 오크 The Macallan 12 Sherry Oak', img: 'assets/hero/macallan-12-hero.webp' }] },
  { key: 'event', eyebrow: '기업 선물 · 행사 · 웨딩', title: '행사 와인,<br>수량과 예산만 알려주세요',
    lead: '2,000여 종 셀렉션에서 담당자가 용도에 맞는 추천 리스트와 견적서를 보내드립니다.', cta: '견적 요청하기 →', todo: '견적 요청(502)', cta2: '선물세트 보기', todo2: '선물세트(302)',
    items: [{ name: '아트 인 더 글라스 와인 선물세트 Art in the Glass Gift Set', img: 'img/e_giftset_art_open.webp' }, { name: '프랑수아 마르트노 샤블리·피노 누아 2본 선물세트 Francois Martenot Gift Set', img: 'img/e_giftset_duo.webp' }] }
];


let managedBanners = BANNERS;
try {
  const edits = parent.wineStorefrontContent?.banners || {};
  const model = parent.WineAdminModel;
  if (model && Object.keys(edits).length) {
    managedBanners = BANNERS.filter(item=>!edits[item.key]?.hidden).map((item,index)=>{
      const edit = edits[item.key] || {};
      const photo = model.imageUrl(edit.image);
      const url = model.safeUrl(edit.link);
      return {...item, order:Number.isFinite(edit.order)?edit.order:index,
        title: edit.title || item.title, lead:edit.description || item.lead, cta:edit.cta || item.cta,
        link:url.startsWith('index.html') ? '../'+url : url,
        fullBanner:Boolean(photo && edit.fullBanner), customImage:Boolean(photo), items:photo ? [{name:edit.title || item.eyebrow,img:photo}] : item.items};
    }).sort((a,b)=>a.order-b.order);
  }
} catch { /* Standalone hero keeps its default slides. */ }
const requestedSlide = new URLSearchParams(location.search).get('slide');
const singleSlide = BANNERS.find(banner=>banner.key===requestedSlide);
if (singleSlide) document.documentElement.classList.add('hero-single-preview');
HX.init({banners:singleSlide ? [singleSlide] : managedBanners.length ? managedBanners : BANNERS});
