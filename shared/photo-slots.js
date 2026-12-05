/*
  Photo slots, shared by all four demo sites.

  Markup:  <figure class="ph" data-photo="fn-lead" data-tone="dusk" data-alt="…"></figure>
  If shared/photos/photos.js lists the slot, the real image is shown.
  Otherwise a procedural landscape (seeded by the slot name) stands in, with a small
  "Placeholder" label, so every slot is easy to find and replace.
*/
(function () {
  const script = document.currentScript;
  const base = new URL('.', script.src);             // …/shared/
  const manifest = window.ATARAXIA_DEMO_PHOTOS || {};

  const TONES = {
    dusk:   { sky: ['#2E3150', '#9C5A5E', '#E7AE78'], sun: '#F7D9A4', near: '#2A2233', far: '#9A7277', water: true },
    dawn:   { sky: ['#B9C6D0', '#E3C2B2', '#F4E4CF'], sun: '#FCEBD3', near: '#55626E', far: '#BDB8B8', water: false },
    ochre:  { sky: ['#C68A4C', '#E0B373', '#F2DBAA'], sun: '#FFF0CF', near: '#5F3E27', far: '#BF915E', water: false },
    sea:    { sky: ['#93B3BC', '#C8D7D3', '#EEE7D7'], sun: '#FBF4E2', near: '#284B56', far: '#87A8AB', water: true },
    forest: { sky: ['#78927F', '#B5C1A3', '#E4E1CB'], sun: '#F5F0D6', near: '#1E332B', far: '#7A9479', water: false },
    night:  { sky: ['#0E1524', '#223049', '#4B4F6B'], sun: '#ECE6D6', near: '#080C14', far: '#2E3852', water: true },
    rose:   { sky: ['#C99592', '#E8C1B4', '#F5E3D4'], sun: '#FFF1E4', near: '#6C4049', far: '#C49290', water: false },
    salt:   { sky: ['#B4CAD6', '#E4EBEA', '#F8F4EB'], sun: '#FFFFFF', near: '#7F8E99', far: '#CBD3D6', water: true },
  };

  function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mix(a, b, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const x = p(a), y = p(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  function landscape(id, toneName) {
    const tone = TONES[toneName] || TONES[Object.keys(TONES)[hash(id) % 8]];
    const r = rng(hash(id));
    const W = 1200, H = 800, uid = 'p' + hash(id).toString(36);
    const horizon = tone.water ? H * (0.58 + r() * 0.08) : H;
    const sunX = W * (0.2 + r() * 0.6), sunY = H * (0.22 + r() * 0.2), sunR = 26 + r() * 34;
    const layers = 4;
    let ridges = '';
    for (let i = 0; i < layers; i++) {
      const t = i / (layers - 1);                     // 0 = far, 1 = near
      const baseY = (tone.water ? horizon : H * 0.95) - (layers - i) * H * (0.06 + r() * 0.04) - H * 0.05 * (1 - t);
      const amp = H * (0.05 + 0.09 * (1 - t) * r() + 0.03 * t);
      const ph = [r() * 6.28, r() * 6.28, r() * 6.28], fr = [1 + r() * 2, 3 + r() * 4, 9 + r() * 8];
      let d = `M0 ${H}`;
      for (let x = 0; x <= W; x += 20) {
        const u = x / W;
        const y = baseY - amp * (0.6 * Math.sin(u * fr[0] * 3.14 + ph[0]) + 0.3 * Math.sin(u * fr[1] * 3.14 + ph[1]) + 0.1 * Math.sin(u * fr[2] * 3.14 + ph[2]));
        d += ` L${x} ${y.toFixed(1)}`;
      }
      d += ` L${W} ${H} Z`;
      ridges += `<path d="${d}" fill="${mix(tone.far, tone.near, t)}"/>`;
    }
    const water = tone.water ? `
      <rect x="0" y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#${uid}w)"/>
      <ellipse cx="${sunX}" cy="${horizon + (horizon - sunY) * 0.35}" rx="${sunR * 1.4}" ry="${sunR * 0.35}" fill="${tone.sun}" opacity=".45" filter="url(#${uid}b)"/>
      ${Array.from({ length: 7 }, (_, i) => `<rect x="${W * r()}" y="${horizon + (H - horizon) * (0.1 + i * 0.12)}" width="${80 + r() * 260}" height="1.5" fill="${tone.sun}" opacity=".25"/>`).join('')}` : '';
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${tone.sky[0]}"/><stop offset=".55" stop-color="${tone.sky[1]}"/><stop offset="1" stop-color="${tone.sky[2]}"/>
        </linearGradient>
        <linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${tone.sky[2]}"/><stop offset="1" stop-color="${mix(tone.sky[1], tone.near, 0.5)}"/>
        </linearGradient>
        <radialGradient id="${uid}g"><stop offset="0" stop-color="${tone.sun}" stop-opacity=".8"/><stop offset="1" stop-color="${tone.sun}" stop-opacity="0"/></radialGradient>
        <filter id="${uid}b"><feGaussianBlur stdDeviation="6"/></filter>
        <filter id="${uid}n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${hash(id) % 999}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#${uid}s)"/>
      <circle cx="${sunX}" cy="${sunY}" r="${sunR * 4}" fill="url(#${uid}g)"/>
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${tone.sun}"/>
      ${ridges}${water}
      <rect width="${W}" height="${H}" filter="url(#${uid}n)" opacity=".16"/>
    </svg>`;
  }

  const css = document.createElement('style');
  css.textContent = `
    .ph{position:relative;overflow:hidden;margin:0;background:#d9d3c8}
    .ph>svg,.ph>img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}
    .ph-label{position:absolute;left:10px;bottom:9px;z-index:1;font:500 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;
      color:rgba(255,255,255,.82);background:rgba(20,18,16,.28);padding:5px 7px;border-radius:3px;pointer-events:none}`;
  document.head.appendChild(css);

  for (const fig of document.querySelectorAll('.ph[data-photo]')) {
    const id = fig.dataset.photo;
    const entry = manifest[id];
    const src = typeof entry === 'string' ? entry : entry && entry.src;
    if (src) {
      const img = document.createElement('img');
      img.src = new URL('photos/' + src, base).href;
      img.alt = (entry && entry.alt) || fig.dataset.alt || '';
      img.decoding = 'async';
      if (entry && entry.position) img.style.objectPosition = entry.position;
      fig.prepend(img);
    } else {
      fig.insertAdjacentHTML('afterbegin', landscape(id, fig.dataset.tone) + `<span class="ph-label">Placeholder · ${id}</span>`);
      fig.setAttribute('role', 'img');
      fig.setAttribute('aria-label', (fig.dataset.alt || 'Photograph') + ' (placeholder)');
    }
  }
})();
