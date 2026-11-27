/* =========================================================
   Teo Carrero · Portfolio v2
   JavaScript puro, sin dependencias. Todo hecho a mano.
   Módulos: i18n · arranque · cursor · fondo · globo 3D ·
   nube 3D · proyectos · simulador de red · simulador IoT ·
   terminal · paleta de comandos · temas · easter eggs.
   ========================================================= */
(() => {
'use strict';

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FINE = matchMedia('(pointer:fine)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
const LINKEDIN = 'https://www.linkedin.com/in/teo-carrero-valls-b83723320/';
const GITHUB = 'https://github.com/teocarrero';
const COL = { acc: '#4df0c4', acc2: '#6c8cff', acc3: '#ff5ca8' };
const hexA = (h, a) => {
  h = h.replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  const n = parseInt(h, 16);
  return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
};
const readCols = () => {
  const s = getComputedStyle(document.documentElement);
  for (const k in COL) COL[k] = s.getPropertyValue('--' + k).trim() || COL[k];
};

/* bucle que se pausa cuando el elemento no se ve (ahorra CPU) */
function loop(el, fn) {
  if (RM) { requestAnimationFrame(() => fn(0, 1)); return; }
  let vis = true, last = performance.now();
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(el);
  (function f(now) {
    requestAnimationFrame(f);
    const dt = clamp((now - last) / 1000, 0, .05); last = now;
    if (!vis || document.hidden) return;
    fn(dt, now / 1000);
  })(last);
}
function fitCanvas(c, h) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = c.clientWidth, hh = h || c.clientHeight;
  c.width = Math.round(w * dpr); c.height = Math.round(hh * dpr);
  const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { x, w, h: hh };
}
function onResize(fn) { let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fn, 120); }); }

/* ---------- idioma (ES / CA) ---------- */
let lang = store.get('lang', (navigator.language || 'es').toLowerCase().startsWith('ca') ? 'ca' : 'es');
const L = o => (o[lang] !== undefined ? o[lang] : o.es);
function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-ca]').forEach(e => {
    if (e.dataset.es === undefined) e.dataset.es = e.innerHTML;
    e.innerHTML = lang === 'ca' ? e.dataset.ca : e.dataset.es;
  });
  $('#bLang').textContent = lang.toUpperCase();
  renderProjects();
  document.dispatchEvent(new Event('lang'));
}
function setLang(l) { lang = l; store.set('lang', l); applyLang(); }

/* ---------- avisos ---------- */
function toast(m) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = m;
  $('#toasts').appendChild(d);
  setTimeout(() => d.classList.add('out'), 2600);
  setTimeout(() => d.remove(), 3100);
}

/* ---------- temas y CRT ---------- */
const THEMES = ['cyan', 'matrix', 'amber', 'pink'];
let theme = store.get('theme', 'cyan');
function setTheme(n) {
  if (!THEMES.includes(n)) return false;
  theme = n; document.documentElement.dataset.theme = n; store.set('theme', n); readCols(); return true;
}
function nextTheme() { setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]); toast('Tema: ' + theme); }
function toggleCrt() {
  const on = document.body.classList.toggle('crt'); store.set('crt', on ? '1' : '0');
  toast(on ? 'CRT ON' : 'CRT OFF'); return on;
}
function copyLink() {
  const done = () => toast(L({ es: 'Enlace de LinkedIn copiado', ca: 'Enllaç de LinkedIn copiat' }));
  try { navigator.clipboard.writeText(LINKEDIN).then(done, () => toast(LINKEDIN)); } catch (e) { toast(LINKEDIN); }
}

/* ---------- arranque tipo BIOS ---------- */
async function boot() {
  const el = $('#boot');
  const done = () => { el.classList.add('done'); setTimeout(() => el.remove(), 900); };
  let seen = false; try { seen = sessionStorage.getItem('booted') === '1'; } catch (e) {}
  if (RM || seen) { el.remove(); return; }
  try { sessionStorage.setItem('booted', '1'); } catch (e) {}
  const lines = L({
    es: ['teo-os 2.0 · ASIX2A · La Salle Gràcia', '', '[  OK  ] Cargando módulos: ccna, linux, mqtt, git', '[  OK  ] Levantando eth0 ........ Sant Feliu de Llobregat',
      '[  OK  ] Montando /dev/obsidian (documentación)', '[  OK  ] Enlace con Dublín ✈ ........ UP (Erasmus)', '[  OK  ] Prácticas: AWERTY | Servicios Informáticos', '', 'Bienvenido, visitante.'],
    ca: ['teo-os 2.0 · ASIX2A · La Salle Gràcia', '', '[  OK  ] Carregant mòduls: ccna, linux, mqtt, git', '[  OK  ] Aixecant eth0 ........ Sant Feliu de Llobregat',
      '[  OK  ] Muntant /dev/obsidian (documentació)', '[  OK  ] Enllaç amb Dublín ✈ ........ UP (Erasmus)', '[  OK  ] Pràctiques: AWERTY | Serveis Informàtics', '', 'Benvingut, visitant.']
  });
  let skip = false; const k = () => { skip = true; };
  addEventListener('keydown', k, { once: true }); el.addEventListener('click', k, { once: true });
  const pre = $('#bootlog');
  for (const l of lines) { if (skip) break; pre.textContent += l + '\n'; await sleep(l ? 260 : 120); }
  if (!skip) await sleep(450);
  done();
}

/* ---------- cursor personalizado ---------- */
function initCursor() {
  if (!FINE || RM) return;
  document.body.classList.add('has-cur');
  const cur = $('#cur'), dot = $('i', cur), ring = $('b', cur);
  let mx = -100, my = -100, rx = -100, ry = -100;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; });
  (function f() { rx = lerp(rx, mx, .18); ry = lerp(ry, my, .18); ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; requestAnimationFrame(f); })();
  document.addEventListener('pointerover', e => cur.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,[data-tilt],input,select,[role=button]'))));
}

/* ---------- fondo: red de nodos con paquetes viajando ---------- */
function initBg() {
  const c = $('#bg'); let x, W, H, N = [], P = [], mx = -999, my = -999;
  const rs = () => {
    const f = fitCanvas(c, innerHeight); x = f.x; W = f.w; H = f.h;
    const n = Math.min(70, Math.floor(W * H / 24000));
    N = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28 }));
  };
  rs(); onResize(rs);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  let tick = 0;
  loop(c, () => {
    x.clearRect(0, 0, W, H); tick++;
    for (const p of N) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      x.fillStyle = hexA(COL.acc, .6); x.fillRect(p.x - 1, p.y - 1, 2, 2);
    }
    const links = [];
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const d = Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y);
      if (d < 150) { x.strokeStyle = hexA(COL.acc2, (1 - d / 150) * .3); x.lineWidth = 1; x.beginPath(); x.moveTo(N[i].x, N[i].y); x.lineTo(N[j].x, N[j].y); x.stroke(); links.push([i, j]); }
    }
    for (const p of N) {
      const d = Math.hypot(p.x - mx, p.y - my);
      if (d < 170) { x.strokeStyle = hexA(COL.acc, (1 - d / 170) * .5); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(mx, my); x.stroke(); }
    }
    if (tick % 45 === 0 && links.length) P.push({ l: links[Math.random() * links.length | 0], t: 0 });
    P = P.filter(p => p.t < 1);
    for (const p of P) {
      p.t += .018; const a = N[p.l[0]], b = N[p.l[1]];
      const px = lerp(a.x, b.x, p.t), py = lerp(a.y, b.y, p.t);
      const g = x.createRadialGradient(px, py, 0, px, py, 9); g.addColorStop(0, hexA(COL.acc, .95)); g.addColorStop(1, hexA(COL.acc, 0));
      x.fillStyle = g; x.fillRect(px - 9, py - 9, 18, 18);
    }
  });
}

/* ---------- hero: roles que se escriben ---------- */
function initRoles() {
  const el = $('#role');
  const R = {
    es: ['administrador de sistemas en formación', 'redes · CCNA', 'IoT con ESP32 + MQTT', 'Erasmus en Dublín ✈', 'documentando todo en Obsidian'],
    ca: ['administrador de sistemes en formació', 'xarxes · CCNA', 'IoT amb ESP32 + MQTT', 'Erasmus a Dublín ✈', 'documentant-ho tot a Obsidian']
  };
  if (RM) { el.textContent = L(R)[0]; document.addEventListener('lang', () => { el.textContent = L(R)[0]; }); return; }
  let i = 0, j = 0, del = false, tm;
  function tick() {
    const arr = L(R), w = arr[i % arr.length];
    el.textContent = w.slice(0, j);
    if (!del && j < w.length) { j++; tm = setTimeout(tick, 55); }
    else if (!del) { del = true; tm = setTimeout(tick, 1500); }
    else if (j > 0) { j--; tm = setTimeout(tick, 26); }
    else { del = false; i++; tm = setTimeout(tick, 260); }
  }
  document.addEventListener('lang', () => { clearTimeout(tm); i = 0; j = 0; del = false; tick(); });
  tick();
}

/* ---------- globo 3D: Sant Feliu (BCN) ⇄ Dublín ---------- */
function initGlobe() {
  const c = $('#globe'); let x, S;
  const BCN = [41.39, 2.17], DUB = [53.35, -6.26];
  const ll = (la, lo) => { la *= Math.PI / 180; lo *= Math.PI / 180; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
  let ry = 0, rx = .62, drag = 0, dragging = false, lx = 0, ly = 0;
  const pts = []; const NP = 760;
  for (let i = 0; i < NP; i++) { const y = 1 - 2 * (i + .5) / NP, r = Math.sqrt(1 - y * y), a = i * 2.399963; pts.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  let cy, sy, cx, sx;
  const rot = v => { const x1 = v[0] * cy + v[2] * sy, z1 = -v[0] * sy + v[2] * cy; return [x1, v[1] * cx - z1 * sx, v[1] * sx + z1 * cx]; };
  const pr = (v, k) => { const p = rot(v), q = k || 1; return [S / 2 + p[0] * q * S * .38, S / 2 - p[1] * q * S * .38, p[2]]; };
  const A = ll(BCN[0], BCN[1]), B = ll(DUB[0], DUB[1]);
  const om = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
  const slerp = s => { const a = Math.sin((1 - s) * om) / Math.sin(om), b = Math.sin(s * om) / Math.sin(om); return [A[0] * a + B[0] * b, A[1] * a + B[1] * b, A[2] * a + B[2] * b]; };
  const rs = () => { const f = fitCanvas(c, c.clientWidth); x = f.x; S = f.w; };
  rs(); onResize(rs);
  c.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; });
  c.addEventListener('pointermove', e => { if (!dragging) return; drag += (e.clientX - lx) * .008; rx = clamp(rx + (e.clientY - ly) * .004, .15, 1.05); lx = e.clientX; ly = e.clientY; });
  const up = () => { dragging = false; c.style.cursor = 'grab'; };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  const poly = (list, style, w) => {
    x.strokeStyle = style; x.lineWidth = w || 1; x.beginPath(); let pen = false;
    for (const p of list) { if (p[2] > -.02) { if (!pen) { x.moveTo(p[0], p[1]); pen = true; } else x.lineTo(p[0], p[1]); } else pen = false; }
    x.stroke();
  };
  loop(c, (dt, t) => {
    x.clearRect(0, 0, S, S);
    if (!dragging) drag *= .96;
    ry = -.05 + Math.sin(t * .25) * .75 + drag;
    cy = Math.cos(ry); sy = Math.sin(ry); cx = Math.cos(rx); sx = Math.sin(rx);
    const g = x.createRadialGradient(S / 2, S / 2, S * .3, S / 2, S / 2, S * .5);
    g.addColorStop(0, hexA(COL.acc, .07)); g.addColorStop(.8, hexA(COL.acc2, .1)); g.addColorStop(1, hexA(COL.acc2, 0));
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.strokeStyle = hexA(COL.acc, .35); x.lineWidth = 1.2; x.beginPath(); x.arc(S / 2, S / 2, S * .38, 0, 7); x.stroke();
    for (let la = -60; la <= 60; la += 30) { const l = []; for (let lo = 0; lo <= 360; lo += 6) l.push(pr(ll(la, lo))); poly(l, hexA(COL.acc2, .22)); }
    for (let lo = 0; lo < 360; lo += 30) { const l = []; for (let la = -90; la <= 90; la += 6) l.push(pr(ll(la, lo))); poly(l, hexA(COL.acc2, .22)); }
    for (const v of pts) { const p = pr(v); x.fillStyle = p[2] > 0 ? hexA(COL.acc, .15 + p[2] * .55) : hexA(COL.acc, .05); const s = p[2] > 0 ? 1.7 : 1; x.fillRect(p[0] - s / 2, p[1] - s / 2, s, s); }
    const arc = []; for (let s = 0; s <= 1.001; s += .02) { const v = slerp(s), k = 1 + .26 * Math.sin(Math.PI * s); arc.push(pr(v, k)); }
    poly(arc, hexA(COL.acc3, .95), 2);
    const ps = (t * .2) % 1, pv = pr(slerp(ps), 1 + .26 * Math.sin(Math.PI * ps));
    if (pv[2] > -.02) { const gg = x.createRadialGradient(pv[0], pv[1], 0, pv[0], pv[1], 14); gg.addColorStop(0, '#fff'); gg.addColorStop(.3, hexA(COL.acc3, .9)); gg.addColorStop(1, hexA(COL.acc3, 0)); x.fillStyle = gg; x.fillRect(pv[0] - 14, pv[1] - 14, 28, 28); }
    x.font = '11px ui-monospace,Menlo,Consolas,monospace';
    [[BCN, 'Sant Feliu · BCN', 10], [DUB, 'Dublín ✈ Erasmus', -12]].forEach(([c0, name, dy]) => {
      const p = pr(ll(c0[0], c0[1])); if (p[2] < .05) return;
      const ph = (t * .8) % 1;
      x.strokeStyle = hexA(COL.acc, 1 - ph); x.lineWidth = 1.5; x.beginPath(); x.arc(p[0], p[1], 4 + ph * 14, 0, 7); x.stroke();
      x.fillStyle = COL.acc; x.beginPath(); x.arc(p[0], p[1], 4, 0, 7); x.fill();
      x.fillStyle = '#e8eeff'; x.textAlign = 'center'; x.fillText(name, p[0], p[1] + (dy > 0 ? 22 : -14));
    });
  });
}

/* ---------- nube 3D de tecnologías ---------- */
function initCloud() {
  const c = $('#cloud'), info = $('#cloudinfo'); let x, W, H;
  const G = {
    net: { n: { es: 'Redes', ca: 'Xarxes' }, c: 'acc', w: ['CCNA', 'TCP/IP', 'VLANs', 'Cisco'] },
    sys: { n: { es: 'Sistemas', ca: 'Sistemes' }, c: 'acc2', w: ['Linux', 'Windows Server', 'VirtualBox', 'Hardware'] },
    iot: { n: { es: 'IoT', ca: 'IoT' }, c: 'acc3', w: ['ESP32', 'DHT11', 'MQTT', 'Home Assistant'] },
    web: { n: { es: 'Web', ca: 'Web' }, c: 'acc', w: ['HTML', 'CSS', 'JavaScript', 'VS Code'] },
    dat: { n: { es: 'Datos y documentación', ca: 'Dades i documentació' }, c: 'acc2', w: ['Bases de datos', 'Obsidian', 'Git', 'GitHub'] }
  };
  const items = []; Object.keys(G).forEach(k => G[k].w.forEach(w => items.push({ w, k })));
  const n = items.length;
  items.forEach((it, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; it.v = [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const rs = () => { const f = fitCanvas(c); x = f.x; W = f.w; H = f.h; };
  rs(); onResize(rs);
  let ax = .3, ay = 0, vx = .002, vy = .006, mx = -999, my = -999;
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; vy = (mx - W / 2) / W * .035; vx = -(my - H / 2) / H * .03; });
  c.addEventListener('pointerleave', () => { mx = my = -999; vx = .002; vy = .006; });
  loop(c, () => {
    x.clearRect(0, 0, W, H); ax += vx; ay += vy;
    const R = Math.min(W, H) * .36, ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
    const pj = items.map(it => {
      const v = it.v, x1 = v[0] * ca + v[2] * sa, z1 = -v[0] * sa + v[2] * ca, y2 = v[1] * cb - z1 * sb, z2 = v[1] * sb + z1 * cb;
      return { it, x: W / 2 + x1 * R * 1.25, y: H / 2 - y2 * R, z: z2 };
    }).sort((a, b) => a.z - b.z);
    let hov = null; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const p of pj) {
      const s = 13 + (p.z + 1) * 4.5; x.font = '600 ' + s.toFixed(1) + 'px ui-monospace,Menlo,Consolas,monospace';
      const w = x.measureText(p.it.w).width, over = Math.abs(mx - p.x) < w / 2 && Math.abs(my - p.y) < s;
      if (over && p.z > -.2) hov = p;
      x.globalAlpha = clamp(.22 + (p.z + 1) * .42, .15, 1);
      x.fillStyle = over ? '#fff' : COL[G[p.it.k].c];
      x.fillText(p.it.w, p.x, p.y);
    }
    x.globalAlpha = 1;
    info.textContent = hov ? '◆ ' + hov.it.w + '  ·  ' + L(G[hov.it.k].n) : ' ';
  });
}

/* ---------- proyectos ---------- */
const PROJ = [
  { id: 'iot', cat: 'iot', ico: '📡', tags: ['ESP32', 'DHT11', 'MQTT', 'Home Assistant'], link: null,
    t: { es: 'Práctica IoT · Home Assistant', ca: 'Pràctica IoT · Home Assistant' },
    st: { es: '// en curso · por fases', ca: '// en curs · per fases' },
    d: { es: 'Domótica por fases: un ESP32 con sensor DHT11 publica temperatura y humedad por MQTT hacia Home Assistant.', ca: 'Domòtica per fases: un ESP32 amb sensor DHT11 publica temperatura i humitat per MQTT cap a Home Assistant.' },
    b: { es: ['ESP32 con sensor DHT11 de temperatura y humedad', 'Comunicación mediante broker MQTT', 'Paneles y automatizaciones en Home Assistant', 'Realizada en pareja, con entrega en vídeo'],
         ca: ['ESP32 amb sensor DHT11 de temperatura i humitat', 'Comunicació mitjançant broker MQTT', 'Panells i automatitzacions a Home Assistant', 'Realitzada en parella, amb lliurament en vídeo'] } },
  { id: 'asix', cat: 'sys', ico: '🏢', tags: ['Redes', 'Sistemas', 'Documentación'], link: null,
    t: { es: 'Infraestructura para una asociación', ca: 'Infraestructura per a una associació' },
    st: { es: '// proyecto de ASIX II · equipo de 4', ca: '// projecte d\'ASIX II · equip de 4' },
    d: { es: 'Proyecto de ciclo en equipo: diseño de la infraestructura informática completa de una asociación.', ca: 'Projecte de cicle en equip: disseny de la infraestructura informàtica completa d\'una associació.' },
    b: { es: ['Prememoria, documento técnico y documento funcional', 'Mi parte individual: documento funcional con wireframes de escritorio y app', 'Documentación en un vault de Obsidian', 'Punto de control 2 en preparación'],
         ca: ['Prememòria, document tècnic i document funcional', 'La meva part individual: document funcional amb wireframes d\'escriptori i app', 'Documentació en un vault d\'Obsidian', 'Punt de control 2 en preparació'] } },
  { id: 'srv', cat: 'sys', ico: '🖥️', tags: ['Hardware', 'Servidores'], link: 'https://github.com/teocarrero/Muntatge-i-desmuntatge-d-un-servidor',
    t: { es: 'Montaje y desmontaje de un servidor', ca: 'Muntatge i desmuntatge d\'un servidor' },
    st: { es: '// práctica de hardware', ca: '// pràctica de maquinari' },
    d: { es: 'Práctica de hardware: montar y desmontar un servidor paso a paso.', ca: 'Pràctica de maquinari: muntar i desmuntar un servidor pas a pas.' },
    b: { es: ['Identificación y montaje de componentes', 'Documentación del proceso', 'Repositorio público en GitHub'], ca: ['Identificació i muntatge de components', 'Documentació del procés', 'Repositori públic a GitHub'] } },
  { id: 'cv', cat: 'web', ico: '🌐', tags: ['HTML', 'CSS'], link: 'https://github.com/teocarrero/CV-Teo-Carrero-Valls-p-gina-web',
    t: { es: 'CV en formato web', ca: 'CV en format web' },
    st: { es: '// desarrollo web', ca: '// desenvolupament web' },
    d: { es: 'Mi currículum convertido en página web, maquetada a mano con HTML y CSS.', ca: 'El meu currículum convertit en pàgina web, maquetada a mà amb HTML i CSS.' },
    b: { es: ['Maquetación con HTML y CSS', 'Escrita en Visual Studio Code', 'Repositorio público en GitHub'], ca: ['Maquetació amb HTML i CSS', 'Escrita a Visual Studio Code', 'Repositori públic a GitHub'] } },
  { id: 'bbdd', cat: 'data', ico: '🗄️', tags: ['Bases de datos', 'Diseño'], link: 'https://github.com/teocarrero/BBDD-per-un-perruqueria',
    t: { es: 'Base de datos para una peluquería', ca: 'Base de dades per a una perruqueria' },
    st: { es: '// diseño de bases de datos', ca: '// disseny de bases de dades' },
    d: { es: 'Diseño de la base de datos de un local pequeño.', ca: 'Disseny de la base de dades d\'un local petit.' },
    b: { es: ['Análisis de las necesidades del negocio', 'Diseño del modelo de datos', 'Repositorio público en GitHub'], ca: ['Anàlisi de les necessitats del negoci', 'Disseny del model de dades', 'Repositori públic a GitHub'] } }
];
let filter = 'all', lastFocus = null;
function renderProjects() {
  const g = $('#pgrid'); if (!g) return;
  g.innerHTML = PROJ.map(p => '<article class="card proj' + (filter !== 'all' && p.cat !== filter ? ' off' : '') + '" data-tilt data-id="' + p.id + '" data-cat="' + p.cat + '" role="button" tabindex="0" aria-label="' + L(p.t) + '">' +
    '<div class="ico">' + p.ico + '</div><span class="st">' + L(p.st) + '</span><h3>' + L(p.t) + '</h3><p>' + L(p.d) + '</p>' +
    '<div class="chips" style="margin-top:10px">' + p.tags.map(t => '<span class="chip">' + t + '</span>').join('') + '</div>' +
    '<span class="more">' + L({ es: 'Ver detalle →', ca: 'Veure detall →' }) + '</span></article>').join('');
  tiltInit(g);
}
function openProject(id) {
  const p = PROJ.find(q => q.id === id); if (!p) return;
  lastFocus = document.activeElement;
  $('#mbody').innerHTML = '<div class="ico" style="font-size:40px">' + p.ico + '</div><span class="st" style="font:11px var(--mono);color:var(--acc3)">' + L(p.st) + '</span>' +
    '<h3 id="mtitle" style="font-size:26px;margin:6px 0 10px">' + L(p.t) + '</h3><p>' + L(p.d) + '</p><ul>' + L(p.b).map(s => '<li>' + s + '</li>').join('') + '</ul>' +
    '<div class="chips">' + p.tags.map(t => '<span class="chip">' + t + '</span>').join('') + '</div>' +
    (p.link ? '<div class="cta" style="margin-top:20px"><a class="btn pri" href="' + p.link + '" target="_blank" rel="noopener">⌥ ' + L({ es: 'Ver repositorio en GitHub', ca: 'Veure repositori a GitHub' }) + '</a></div>' :
      '<p class="note" style="margin-top:16px">' + L({ es: 'Proyecto de clase: la documentación completa vive en mi vault de Obsidian.', ca: 'Projecte de classe: la documentació completa viu al meu vault d\'Obsidian.' }) + '</p>');
  $('#modal').classList.add('open'); setTimeout(() => $('#mclose').focus(), 90);
}
function closeModal() { $('#modal').classList.remove('open'); if (lastFocus) lastFocus.focus(); }
function initProjects() {
  $('#flt').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.f; $$('#flt button').forEach(x => x.classList.toggle('on', x === b));
    $$('#pgrid .proj').forEach(c => c.classList.toggle('off', filter !== 'all' && c.dataset.cat !== filter));
  });
  $('#pgrid').addEventListener('click', e => { const c = e.target.closest('.proj'); if (c) openProject(c.dataset.id); });
  $('#pgrid').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const c = e.target.closest('.proj'); if (c) { e.preventDefault(); openProject(c.dataset.id); } } });
  $('#mclose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
}

/* ---------- inclinación 3D + foco de luz en tarjetas ---------- */
function tiltInit(root) {
  $$('[data-tilt]', root || document).forEach(el => {
    if (el._t) return; el._t = 1;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (px * 100) + '%'); el.style.setProperty('--my', (py * 100) + '%');
      if (!RM && FINE) el.style.transform = 'perspective(900px) rotateX(' + ((.5 - py) * 7) + 'deg) rotateY(' + ((px - .5) * 9) + 'deg)';
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---------- simulador de red (estilo CCNA) ---------- */
function initTopo() {
  const c = $('#topo'), tlog = $('#tlog'); let x, W, H;
  const N = {
    pca: { x: .1, y: .24, t: 'pc', n: 'PC-A', ip: '192.168.1.10' },
    pcb: { x: .1, y: .76, t: 'pc', n: 'PC-B', ip: '192.168.1.20' },
    sw: { x: .37, y: .5, t: 'sw', n: 'SW1', ip: '192.168.1.2' },
    r1: { x: .64, y: .5, t: 'r', n: 'R1', ip: '192.168.1.1' },
    srv: { x: .9, y: .5, t: 'srv', n: 'SRV', ip: '10.0.0.10' }
  };
  const E = [['pca', 'sw'], ['pcb', 'sw'], ['sw', 'r1'], ['r1', 'srv']], cut = new Set();
  ['#tsrc', '#tdst'].forEach((s, i) => { $(s).innerHTML = Object.keys(N).map(k => '<option value="' + k + '">' + N[k].n + ' (' + N[k].ip + ')</option>').join(''); $(s).value = i ? 'srv' : 'pca'; });
  const rs = () => { const f = fitCanvas(c, 290); x = f.x; W = f.w; H = f.h; };
  rs(); onResize(rs);
  const P = k => ({ x: clamp(N[k].x * W, 52, W - 52), y: N[k].y * H });
  const log = s => { tlog.textContent += s + '\n'; tlog.scrollTop = tlog.scrollHeight; };
  const adj = () => { const a = {}; for (const k in N) a[k] = []; E.forEach((e, i) => { a[e[0]].push([e[1], i]); a[e[1]].push([e[0], i]); }); return a; };
  function bfs(s, d, useCut) {
    const a = adj(), q = [[s]], seen = new Set([s]);
    while (q.length) { const p = q.shift(), u = p[p.length - 1]; if (u === d) return p; for (const [v, i] of a[u]) { if (seen.has(v) || (useCut && cut.has(i))) continue; seen.add(v); q.push(p.concat([v])); } }
    return null;
  }
  const eidx = (a, b) => E.findIndex(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
  let anim = null, flash = null, busy = false;
  function run(seq, split) { return new Promise(res => { if (seq.length < 2) return res(); anim = { seq, i: 0, t: 0, split, res }; }); }
  async function ping() {
    if (busy) return; const s = $('#tsrc').value, d = $('#tdst').value;
    if (s === d) { log(L({ es: '! Origen y destino son el mismo equipo.', ca: '! Origen i destí són el mateix equip.' })); return; }
    busy = true; log('$ ping -c 1 ' + N[d].ip);
    const full = bfs(s, d, false), ok = bfs(s, d, true);
    let path = ok, failAt = null;
    if (!ok) { path = [full[0]]; for (let i = 1; i < full.length; i++) { if (cut.has(eidx(full[i - 1], full[i]))) { failAt = full[i - 1]; break; } path.push(full[i]); } }
    const seq = ok ? path.concat(path.slice(0, -1).reverse()) : path;
    await run(seq, ok ? path.length - 1 : -1);
    if (ok) { const hops = path.slice(1, -1).filter(k => N[k].t === 'r').length; log('64 bytes from ' + N[d].ip + ': icmp_seq=1 ttl=' + (64 - hops) + ' time=' + (.4 + path.length * .7 + Math.random()).toFixed(1) + ' ms'); }
    else { flash = { k: failAt, t: 1.4 }; log('From ' + N[failAt].ip + ' icmp_seq=1 Destination Host Unreachable'); }
    busy = false;
  }
  $('#tping').addEventListener('click', ping);
  const segDist = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l, 0, 1); return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy)); };
  const hit = ev => { const r = c.getBoundingClientRect(), p = { x: ev.clientX - r.left, y: ev.clientY - r.top }; let best = -1, bd = 12; E.forEach((e, i) => { const d = segDist(p, P(e[0]), P(e[1])); if (d < bd) { bd = d; best = i; } }); return best; };
  c.addEventListener('click', e => { const i = hit(e); if (i < 0) return; if (cut.has(i)) { cut.delete(i); log(L({ es: '✓ Cable reparado: ', ca: '✓ Cable reparat: ' }) + N[E[i][0]].n + ' ↔ ' + N[E[i][1]].n); } else { cut.add(i); log(L({ es: '✂ Cable cortado: ', ca: '✂ Cable tallat: ' }) + N[E[i][0]].n + ' ↔ ' + N[E[i][1]].n); } });
  c.addEventListener('pointermove', e => { c.style.cursor = hit(e) >= 0 ? 'pointer' : 'default'; });
  log(L({ es: '# Prueba: PC-A → SRV (cruza el router, TTL baja a 63). Luego corta un cable.', ca: '# Prova: PC-A → SRV (creua el router, TTL baixa a 63). Després talla un cable.' }));
  function node(k, t) {
    const p = P(k), n = N[k]; x.save(); x.translate(p.x, p.y); x.lineWidth = 1.6; x.strokeStyle = COL.acc; x.fillStyle = 'rgba(8,14,28,.95)';
    if (n.t === 'pc') { x.beginPath(); x.roundRect(-20, -15, 40, 26, 4); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-9, 17); x.lineTo(9, 17); x.moveTo(0, 11); x.lineTo(0, 17); x.stroke(); }
    else if (n.t === 'sw') { x.beginPath(); x.roundRect(-26, -10, 52, 20, 4); x.fill(); x.stroke(); for (let i = -3; i <= 3; i++) { x.fillStyle = COL.acc2; x.fillRect(i * 6 - 2, -3, 4, 6); } }
    else if (n.t === 'r') { x.beginPath(); x.arc(0, 0, 19, 0, 7); x.fill(); x.stroke(); x.strokeStyle = COL.acc2; x.beginPath(); x.moveTo(-9, 0); x.lineTo(9, 0); x.moveTo(0, -9); x.lineTo(0, 9); x.stroke(); }
    else { for (let i = 0; i < 3; i++) { x.beginPath(); x.roundRect(-18, -20 + i * 14, 36, 11, 3); x.fill(); x.stroke(); x.fillStyle = COL.acc; x.fillRect(10, -16 + i * 14, 4, 3); x.fillStyle = 'rgba(8,14,28,.95)'; } }
    if (flash && flash.k === k) { x.strokeStyle = COL.acc3; x.lineWidth = 3; x.beginPath(); x.moveTo(-14, -14); x.lineTo(14, 14); x.moveTo(14, -14); x.lineTo(-14, 14); x.stroke(); }
    x.restore();
    x.textAlign = 'center'; x.font = '600 12px ui-monospace,Menlo,Consolas,monospace'; x.fillStyle = '#e8eeff'; x.fillText(n.n, p.x, p.y + 38);
    x.font = '10.5px ui-monospace,Menlo,Consolas,monospace'; x.fillStyle = '#8a96b8'; x.fillText(n.ip, p.x, p.y + 51);
  }
  loop(c, dt => {
    x.clearRect(0, 0, W, H);
    E.forEach((e, i) => {
      const a = P(e[0]), b = P(e[1]); x.lineWidth = 2;
      if (cut.has(i)) { x.strokeStyle = COL.acc3; x.setLineDash([6, 6]); } else { x.strokeStyle = hexA(COL.acc2, .6); x.setLineDash([]); }
      x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); x.setLineDash([]);
      if (cut.has(i)) { x.font = '16px sans-serif'; x.textAlign = 'center'; x.fillStyle = COL.acc3; x.fillText('✂', (a.x + b.x) / 2, (a.y + b.y) / 2 + 5); }
    });
    for (const k in N) node(k);
    if (flash) { flash.t -= dt; if (flash.t <= 0) flash = null; }
    if (anim) {
      anim.t += dt / .42;
      if (anim.t >= 1) { anim.t = 0; anim.i++; if (anim.i >= anim.seq.length - 1) { const r = anim.res; anim = null; r(); return; } }
      const a = P(anim.seq[anim.i]), b = P(anim.seq[anim.i + 1]), px = lerp(a.x, b.x, anim.t), py = lerp(a.y, b.y, anim.t);
      const col = anim.split >= 0 && anim.i >= anim.split ? COL.acc2 : COL.acc3;
      const g = x.createRadialGradient(px, py, 0, px, py, 14); g.addColorStop(0, '#fff'); g.addColorStop(.3, hexA(col, .9)); g.addColorStop(1, hexA(col, 0));
      x.fillStyle = g; x.fillRect(px - 14, py - 14, 28, 28);
    }
  });
}

/* ---------- simulador IoT: ESP32 → MQTT → Home Assistant ---------- */
function initIot() {
  const c = $('#iot'), sp = $('#spark'), io = $('#iolog'); let x, W, H, sx, sW, sH;
  const rs = () => { let f = fitCanvas(c, 150); x = f.x; W = f.w; H = f.h; f = fitCanvas(sp, 96); sx = f.x; sW = f.w; sH = f.h; };
  rs(); onResize(rs);
  let T = 23, Hm = 48, fan = false, seen = false; const hist = []; let pk = [];
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (!seen) pk = []; }).observe(c);
  const tgt = $('#tgt'), tgtv = $('#tgtv'), auto = $('#auto'), fanEl = $('#fan');
  tgt.addEventListener('input', () => { tgtv.textContent = (+tgt.value).toFixed(1) + '°C'; });
  const log = s => { io.textContent += s + '\n'; const l = io.textContent.split('\n'); if (l.length > 40) io.textContent = l.slice(-40).join('\n'); io.scrollTop = io.scrollHeight; };
  const nx = n => clamp(n.p * W, 50, W - 50);
  const nodes = [{ n: 'ESP32 + DHT11', p: .13 }, { n: L({ es: 'Broker MQTT', ca: 'Broker MQTT' }), p: .5 }, { n: 'Home Assistant', p: .87 }];
  function publish() {
    const eff = +tgt.value - (fan ? 5 : 0);
    T = T + (eff - T) * .22 + (Math.random() - .5) * .15; Hm = clamp(Hm + (Math.random() - .5) * 1.1 + (T - 23) * .03, 30, 70);
    const msg = '{"temp":' + T.toFixed(1) + ',"hum":' + Hm.toFixed(0) + '}';
    log('PUBLISH casa/salon/dht11 ' + msg); if (seen && pk.length < 3) pk.push({ t: 0, m: T.toFixed(1) + '°C' });
    const sT = T, sH = Hm;
    setTimeout(() => {
      $('#vT').textContent = sT.toFixed(1); $('#vH').textContent = sH.toFixed(0); hist.push(sT); if (hist.length > 40) hist.shift();
      if (auto.checked && !fan && sT > 26) { fan = true; log('home-assistant: automation → switch.ventilador ON'); }
      else if (fan && (sT < 24.5 || !auto.checked)) { fan = false; log('home-assistant: automation → switch.ventilador OFF'); }
      fanEl.textContent = 'fan ' + (fan ? 'ON' : 'OFF'); fanEl.classList.toggle('on', fan);
    }, 1900);
  }
  publish(); setInterval(() => { if (!document.hidden) publish(); }, 1800);
  loop(c, dt => {
    x.clearRect(0, 0, W, H);
    const y = H * .42; x.lineWidth = 2;
    for (let i = 0; i < 2; i++) { x.strokeStyle = hexA(COL.acc2, .55); x.beginPath(); x.moveTo(nx(nodes[i]) + 40, y); x.lineTo(nx(nodes[i + 1]) - 40, y); x.stroke(); }
    x.font = '10.5px ui-monospace,Menlo,Consolas,monospace'; x.textAlign = 'center'; x.fillStyle = '#8a96b8';
    x.fillText('Wi-Fi', (nx(nodes[0]) + nx(nodes[1])) / 2, y - 10); x.fillText('MQTT :1883', (nx(nodes[1]) + nx(nodes[2])) / 2, y - 10);
    nodes.forEach((n, i) => {
      x.fillStyle = 'rgba(8,14,28,.96)'; x.strokeStyle = COL[['acc', 'acc2', 'acc3'][i]]; x.lineWidth = 1.8;
      x.beginPath(); x.roundRect(nx(n) - 40, y - 22, 80, 44, 8); x.fill(); x.stroke();
      x.fillStyle = '#e8eeff'; x.font = '600 11px ui-monospace,Menlo,Consolas,monospace'; x.fillText(n.n.length > 11 ? n.n.split(' ')[0] : n.n, nx(n), y + 4);
      x.fillStyle = '#8a96b8'; x.font = '10.5px ui-monospace,Menlo,Consolas,monospace'; x.fillText(n.n.length > 11 ? n.n.split(' ').slice(1).join(' ') : '', nx(n), y + 17);
    });
    x.fillStyle = '#8a96b8'; x.fillText(L({ es: 'El sensor mide → publica → el broker reenvía → Home Assistant actúa', ca: 'El sensor mesura → publica → el broker reenvia → Home Assistant actua' }), W / 2, H - 14);
    pk.forEach(p => p.t += dt / 1.8); pk = pk.filter(p => p.t < 1);
    pk.forEach(p => {
      const a = p.t * 2, seg = Math.min(1, Math.floor(a)), tt = a - seg, x0 = nx(nodes[seg]) + 40, x1 = nx(nodes[seg + 1]) - 40, px = lerp(x0, x1, tt);
      const g = x.createRadialGradient(px, y, 0, px, y, 13); g.addColorStop(0, '#fff'); g.addColorStop(.3, hexA(COL.acc, .9)); g.addColorStop(1, hexA(COL.acc, 0)); x.fillStyle = g; x.fillRect(px - 13, y - 13, 26, 26);
      x.fillStyle = COL.acc; x.fillText(p.m, px, y + 36);
    });
    /* gráfica */
    sx.clearRect(0, 0, sW, sH);
    const ty = sH - ((26 - 16) / (38 - 16)) * sH;
    sx.setLineDash([5, 5]); sx.strokeStyle = hexA(COL.acc3, .7); sx.lineWidth = 1; sx.beginPath(); sx.moveTo(0, ty); sx.lineTo(sW, ty); sx.stroke(); sx.setLineDash([]);
    sx.fillStyle = COL.acc3; sx.font = '10px ui-monospace,Menlo,Consolas,monospace'; sx.textAlign = 'left'; sx.fillText('26°C', 4, ty - 4);
    if (hist.length > 1) {
      const gr = sx.createLinearGradient(0, 0, sW, 0); gr.addColorStop(0, COL.acc2); gr.addColorStop(1, COL.acc);
      sx.strokeStyle = gr; sx.lineWidth = 2.4; sx.beginPath();
      hist.forEach((v, i) => { const px = i / 39 * sW, py = sH - clamp((v - 16) / (38 - 16), 0, 1) * (sH - 8) - 4; i ? sx.lineTo(px, py) : sx.moveTo(px, py); }); sx.stroke();
    }
  });
}

/* ---------- terminal ---------- */
function initTerminal() {
  const out = $('#tout'), inp = $('#tin'); const PR = 'teo@asix:~$ ';
  const print = (s, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = s; out.appendChild(d); out.scrollTop = out.scrollHeight; return d; };
  const hist = []; let hi = 0, busy = false;
  const info = {
    help: ['help', { es: 'muestra esta ayuda', ca: 'mostra aquesta ajuda' }], about: ['about', { es: 'quién soy', ca: 'qui sóc' }], skills: ['skills', { es: 'mi stack', ca: 'el meu stack' }],
    projects: ['projects', { es: 'lista de proyectos', ca: 'llista de projectes' }], project: ['project <n>', { es: 'abre el detalle (1-5)', ca: 'obre el detall (1-5)' }],
    erasmus: ['erasmus', { es: 'mi Erasmus en Dublín', ca: 'el meu Erasmus a Dublín' }], awerty: ['awerty', { es: 'mis prácticas', ca: 'les meves pràctiques' }], contact: ['contact', { es: 'cómo contactarme', ca: 'com contactar-me' }],
    ping: ['ping [host]', { es: 'ping simulado', ca: 'ping simulat' }], traceroute: ['traceroute [host]', { es: 'ruta simulada a Dublín', ca: 'ruta simulada a Dublín' }], nmap: ['nmap localhost', { es: 'escaneo simulado', ca: 'escaneig simulat' }],
    neofetch: ['neofetch', { es: 'info del sistema', ca: 'info del sistema' }], theme: ['theme [nombre]', { es: 'cyan · matrix · amber · pink', ca: 'cyan · matrix · amber · pink' }], lang: ['lang [es|ca]', { es: 'cambia el idioma', ca: 'canvia l\'idioma' }],
    crt: ['crt', { es: 'efecto monitor antiguo', ca: 'efecte monitor antic' }], matrix: ['matrix', { es: 'lluvia de código', ca: 'pluja de codi' }], hack: ['hack', { es: '???', ca: '???' }], clear: ['clear', { es: 'limpia la pantalla', ca: 'neteja la pantalla' }]
  };
  const C = {
    help() { print(L({ es: 'Comandos disponibles:', ca: 'Comandes disponibles:' }), 'o-a'); Object.keys(info).forEach(k => print('  ' + info[k][0].padEnd(20) + L(info[k][1]), 'o-m')); print(L({ es: 'Tab autocompleta · ↑↓ historial · prueba también: ls, cat README.md, date, whoami, history', ca: 'Tab autocompleta · ↑↓ historial · prova també: ls, cat README.md, date, whoami, history' }), 'o-b'); },
    about() { print(L({ es: 'Teo Carrero Valls · 2º ASIX en La Salle Gràcia.\nRedes, sistemas e IoT. Erasmus en Dublín y prácticas en AWERTY.', ca: 'Teo Carrero Valls · 2n ASIX a La Salle Gràcia.\nXarxes, sistemes i IoT. Erasmus a Dublín i pràctiques a AWERTY.' })); },
    skills() { print('Redes     ▸ CCNA · TCP/IP · VLANs · Cisco\nSistemas  ▸ Linux · Windows Server · VirtualBox · Hardware\nIoT       ▸ ESP32 · DHT11 · MQTT · Home Assistant\nWeb       ▸ HTML · CSS · JavaScript · VS Code\nDatos     ▸ Bases de datos · Obsidian · Git · GitHub'); },
    projects() { PROJ.forEach((p, i) => print((i + 1) + ') ' + p.ico + ' ' + L(p.t), 'o-a')); print(L({ es: 'Escribe "project 1" para abrir el detalle.', ca: 'Escriu "project 1" per obrir el detall.' }), 'o-m'); },
    project(a) { const p = PROJ[(+a[0]) - 1]; if (!p) { print(L({ es: 'Uso: project <1-5>', ca: 'Ús: project <1-5>' }), 'o-e'); return; } openProject(p.id); print('→ ' + L(p.t), 'o-a'); },
    erasmus() { print(L({ es: 'Erasmus en Dublín (Irlanda), de junio a agosto ✈', ca: 'Erasmus a Dublín (Irlanda), de juny a agost ✈' }), 'o-a'); },
    awerty() { print(L({ es: 'Prácticas en AWERTY | Servicios Informáticos (actualidad)', ca: 'Pràctiques a AWERTY | Serveis Informàtics (actualitat)' }), 'o-a'); },
    contact() { print('LinkedIn: ' + LINKEDIN + '\nGitHub:   ' + GITHUB, 'o-b'); },
    ls() { print('proyectos/  iot/  redes/  erasmus-dublin/  obsidian-vault/  README.md'); },
    cat(a) { if (a[0] === 'README.md') print(L({ es: '# Teo Carrero Valls\nEstudiante de ASIX. Hago que las redes funcionen,\nque los sensores hablen entre sí y que todo quede documentado.', ca: '# Teo Carrero Valls\nEstudiant d\'ASIX. Faig que les xarxes funcionin,\nque els sensors parlin entre ells i que tot quedi documentat.' })); else print('cat: ' + (a[0] || '') + ': No such file or directory', 'o-e'); },
    whoami() { print(L({ es: 'teo — futuro administrador de sistemas', ca: 'teo — futur administrador de sistemes' })); },
    date() { print(new Date().toLocaleString(lang === 'ca' ? 'ca-ES' : 'es-ES')); },
    history() { hist.forEach((h, i) => print(' ' + (i + 1) + '  ' + h, 'o-m')); },
    clear() { out.innerHTML = ''; },
    theme(a) { if (!a[0]) { print('themes: ' + THEMES.join(' · ') + '  (actual: ' + theme + ')', 'o-m'); return; } print(setTheme(a[0]) ? '✓ theme ' + a[0] : 'theme: ' + a[0] + ' ?', setTheme(a[0]) ? 'o-a' : 'o-e'); },
    lang(a) { if (a[0] === 'es' || a[0] === 'ca') { setLang(a[0]); print('✓ lang ' + a[0], 'o-a'); } else print('Uso: lang es|ca', 'o-e'); },
    crt() { print(toggleCrt() ? 'CRT ON' : 'CRT OFF', 'o-a'); },
    matrix() { print('Wake up, Teo…', 'o-a'); matrix(); },
    sudo() { print('teo is not in the sudoers file. This incident will be reported. 😉', 'o-e'); },
    rm() { print(L({ es: 'Buen intento. 😏 Este portfolio es de solo lectura.', ca: 'Bon intent. 😏 Aquest portfolio és de només lectura.' }), 'o-e'); },
    exit() { print(L({ es: 'No puedes irte: ¡aún no has visto el laboratorio!', ca: 'No et pots anar: encara no has vist el laboratori!' }), 'o-e'); },
    neofetch() {
      print('   ╭────────────╮   teo@asix\n   │  >_  ASIX  │   ---------\n   ╰────────────╯   OS: teo-os 2.0\n        ╱╲          Curso: 2º ASIX · La Salle Gràcia\n       ╱  ╲         Foco: Redes · IoT · Sistemas\n      ╱____╲        Trabajo: AWERTY (prácticas)\n                    Viaje: Dublín ✈ (Erasmus)\n                    Shell: bash (mentira, es JavaScript)', 'o-a');
    },
    async ping(a) {
      const h = a[0] || 'dublin.erasmus'; busy = true; print(L({ es: '(simulación)', ca: '(simulació)' }), 'o-m'); print('PING ' + h + ' 56(84) bytes of data.');
      for (let i = 1; i <= 4; i++) { await sleep(520); print('64 bytes from ' + h + ': icmp_seq=' + i + ' ttl=57 time=' + (48 + Math.random() * 8).toFixed(1) + ' ms'); }
      await sleep(300); print('--- ' + h + ' ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss', 'o-a'); busy = false;
    },
    async traceroute(a) {
      const h = a[0] || 'dublin.erasmus'; busy = true; print(L({ es: '(simulación)', ca: '(simulació)' }), 'o-m'); print('traceroute to ' + h + ', 30 hops max');
      const hops = ['gateway (192.168.1.1)  1.2 ms', 'isp-bcn.net  8.4 ms', 'mad-ix.net  14.9 ms', 'par-ix.net  31.2 ms', 'lon-ix.net  42.7 ms', 'dub-ix.ie  51.3 ms', h + '  53.0 ms ✈'];
      for (let i = 0; i < hops.length; i++) { await sleep(420); print(' ' + (i + 1) + '  ' + hops[i], i === hops.length - 1 ? 'o-a' : ''); } busy = false;
    },
    async nmap(a) {
      busy = true; print(L({ es: '(simulación)', ca: '(simulació)' }), 'o-m'); print('Starting Nmap on ' + (a[0] || 'localhost')); await sleep(600);
      print('PORT      STATE  SERVICE\n22/tcp    open   ssh\n80/tcp    open   http\n1883/tcp  open   mqtt\n8123/tcp  open   home-assistant', 'o-a'); await sleep(300); print('Nmap done: 1 IP address (1 host up)', 'o-m'); busy = false;
    },
    async hack() {
      busy = true; const d = print('', 'o-a');
      for (let i = 0; i <= 100; i += 5) { d.textContent = 'Accediendo al mainframe [' + '█'.repeat(i / 5) + '░'.repeat(20 - i / 5) + '] ' + i + '%'; await sleep(70); }
      print(L({ es: 'ACCESO CONCEDIDO. Mensaje: contrátame 😄', ca: 'ACCÉS CONCEDIT. Missatge: contracta\'m 😄' }), 'o-a'); busy = false;
    }
  };
  async function exec(line) {
    const v = line.trim(); if (!v) return;
    hist.push(v); hi = hist.length; print(PR + v, 'o-b');
    const parts = v.split(/\s+/), cmd = parts[0].toLowerCase(), args = parts.slice(1);
    if (C[cmd]) await C[cmd](args); else print('bash: ' + cmd + ': ' + L({ es: 'comando no encontrado (prueba help)', ca: 'comanda no trobada (prova help)' }), 'o-e');
  }
  inp.addEventListener('keydown', async e => {
    if (e.key === 'Enter') { e.preventDefault(); if (busy) return; const v = inp.value; inp.value = ''; await exec(v); }
    else if (e.key === 'ArrowUp') { if (hi > 0) { hi--; inp.value = hist[hi]; } e.preventDefault(); }
    else if (e.key === 'ArrowDown') { if (hi < hist.length - 1) { hi++; inp.value = hist[hi]; } else { hi = hist.length; inp.value = ''; } e.preventDefault(); }
    else if (e.key === 'Tab') { e.preventDefault(); const p = inp.value.trim(), m = Object.keys(C).filter(k => k.startsWith(p)); if (m.length === 1) inp.value = m[0] + ' '; else if (m.length > 1) print(m.join('   '), 'o-m'); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); C.clear(); }
  });
  $('#win').addEventListener('click', () => inp.focus({ preventScroll: true }));
  const hints = $('#hints'); ['help', 'neofetch', 'projects', 'ping', 'traceroute', 'nmap localhost', 'hack', 'matrix'].forEach(h => { const b = document.createElement('button'); b.textContent = h; b.addEventListener('click', async () => { if (!busy) await exec(h); }); hints.appendChild(b); });
  print(L({ es: 'Bienvenido a teo-os 2.0. Escribe "help" o pulsa uno de los comandos de abajo.', ca: 'Benvingut a teo-os 2.0. Escriu "help" o prem una de les comandes de sota.' }), 'o-a');
  let shown = false;
  new IntersectionObserver(async (en, ob) => { if (en[0].isIntersecting && !shown) { shown = true; ob.disconnect(); if (RM) return; await sleep(500); for (const ch of 'neofetch') { inp.value += ch; await sleep(70); } await sleep(250); const v = inp.value; inp.value = ''; await exec(v); } }, { threshold: .5 }).observe($('#win'));
  return { cmds: C };
}

/* ---------- lluvia matrix + Konami ---------- */
let mxBusy = false;
function matrix(ms) {
  if (mxBusy) return; mxBusy = true; ms = ms || 6000;
  const c = $('#mx'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; c.classList.add('on');
  const cols = Math.floor(c.width / 16), drops = Array.from({ length: cols }, () => Math.random() * -50), chars = 'アイウエオカキクケコ01ASIXCCNAMQTT<>/#$', st = performance.now();
  (function f(n) {
    x.fillStyle = 'rgba(2,4,10,.09)'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = COL.acc; x.font = '15px monospace';
    drops.forEach((d, i) => { x.fillText(chars[Math.random() * chars.length | 0], i * 16, d * 16); drops[i] = d * 16 > c.height && Math.random() > .975 ? 0 : d + 1; });
    if (n - st < ms) requestAnimationFrame(f); else { c.classList.remove('on'); setTimeout(() => { x.clearRect(0, 0, c.width, c.height); mxBusy = false; }, 500); }
  })(st);
}
function initKonami() {
  const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let i = 0;
  addEventListener('keydown', e => {
    if (e.target && /INPUT|SELECT/.test(e.target.tagName)) return;
    i = (e.key === seq[i] || e.key.toLowerCase() === seq[i]) ? i + 1 : (e.key === seq[0] ? 1 : 0);
    if (i === seq.length) { i = 0; toast(L({ es: '🎮 Código Konami desbloqueado', ca: '🎮 Codi Konami desbloquejat' })); matrix(); }
  });
}

/* ---------- paleta de comandos (Ctrl+K) ---------- */
function initPalette() {
  const el = $('#pal'), inp = $('#pq'), list = $('#plist'); let items = [], sel = 0;
  const go = id => () => { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
  const build = () => [
    { l: L({ es: 'Ir a: sobre mí', ca: 'Anar a: sobre mi' }), h: '#', r: go('about') }, { l: L({ es: 'Ir a: skills', ca: 'Anar a: skills' }), h: '#', r: go('skills') },
    { l: L({ es: 'Ir a: proyectos', ca: 'Anar a: projectes' }), h: '#', r: go('projects') }, { l: L({ es: 'Ir a: laboratorio', ca: 'Anar a: laboratori' }), h: '#', r: go('lab') },
    { l: L({ es: 'Ir a: trayectoria', ca: 'Anar a: trajectòria' }), h: '#', r: go('path') }, { l: L({ es: 'Ir a: terminal', ca: 'Anar a: terminal' }), h: '#', r: go('terminal') },
    { l: L({ es: 'Ir a: contacto', ca: 'Anar a: contacte' }), h: '#', r: go('contact') },
    { l: L({ es: 'Cambiar tema de color', ca: 'Canviar tema de color' }), h: 'theme', r: nextTheme }, { l: L({ es: 'Cambiar idioma (ES/CA)', ca: 'Canviar idioma (ES/CA)' }), h: 'lang', r: () => setLang(lang === 'es' ? 'ca' : 'es') },
    { l: L({ es: 'Activar/desactivar efecto CRT', ca: 'Activar/desactivar efecte CRT' }), h: 'crt', r: toggleCrt }, { l: L({ es: 'Lluvia Matrix', ca: 'Pluja Matrix' }), h: 'matrix', r: () => matrix() },
    { l: L({ es: 'Abrir LinkedIn', ca: 'Obrir LinkedIn' }), h: '↗', r: () => open(LINKEDIN, '_blank', 'noopener') }, { l: L({ es: 'Abrir GitHub', ca: 'Obrir GitHub' }), h: '↗', r: () => open(GITHUB, '_blank', 'noopener') },
    { l: L({ es: 'Copiar enlace de LinkedIn', ca: 'Copiar enllaç de LinkedIn' }), h: '⧉', r: copyLink }
  ].concat(PROJ.map(p => ({ l: L({ es: 'Proyecto: ', ca: 'Projecte: ' }) + L(p.t), h: p.ico, r: () => openProject(p.id) })));
  function draw() {
    const q = inp.value.toLowerCase(); const all = build(); items = all.filter(i => i.l.toLowerCase().includes(q)); sel = clamp(sel, 0, Math.max(0, items.length - 1));
    list.innerHTML = items.map((i, n) => '<li class="' + (n === sel ? 'sel' : '') + '" data-n="' + n + '"><span>' + i.l + '</span><small>' + i.h + '</small></li>').join('');
  }
  function openP() { el.classList.add('open'); inp.value = ''; sel = 0; draw(); inp.focus(); }
  function closeP() { el.classList.remove('open'); }
  function runSel() { const it = items[sel]; if (!it) return; closeP(); setTimeout(it.r, 60); }
  inp.addEventListener('input', () => { sel = 0; draw(); });
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') runSel(); });
  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { sel = +li.dataset.n; runSel(); } });
  el.addEventListener('click', e => { if (e.target === el) closeP(); });
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); el.classList.contains('open') ? closeP() : openP(); }
    else if (e.key === 'Escape') { closeP(); closeModal(); }
  });
  $('#bK').addEventListener('click', openP);
}

/* ---------- scroll: progreso, menú activo, timeline, reveal ---------- */
function scramble(el) {
  if (RM || el.dataset.sc) return; el.dataset.sc = 1;
  const txt = el.textContent, ch = '!<>-_/[]{}=+*^?#'; let f = 0;
  const id = setInterval(() => {
    f++; el.textContent = [...txt].map((c, i) => c === ' ' ? c : (i < f / 1.4 ? c : ch[Math.random() * ch.length | 0])).join('');
    if (f > txt.length * 1.4 + 2) { clearInterval(id); el.textContent = lang === 'ca' && el.dataset.ca ? el.dataset.ca : (el.dataset.es !== undefined ? el.dataset.es : txt); }
  }, 28);
}
function initScroll() {
  const links = $$('#links a'), secs = links.map(a => $(a.getAttribute('href'))), tl = $('#tl'), line = $('.tl-line', tl);
  function onScroll() {
    const h = document.documentElement;
    $('#prog').style.width = (h.scrollTop / Math.max(1, h.scrollHeight - innerHeight) * 100) + '%';
    let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
    const r = tl.getBoundingClientRect(); line.style.setProperty('--p', clamp((innerHeight * .6 - r.top) / r.height, 0, 1));
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const t = e.target; t.classList.add('in');
    $$('[data-n]', t).forEach(counter); if (t.dataset.n) counter(t);
    if (t.tagName === 'H2') scramble(t); io.unobserve(t);
  }), { threshold: .12 });
  $$('.rv').forEach(e => io.observe(e));
  $$('.stat').forEach(e => io.observe(e));
  function counter(el) { if (el._c) return; el._c = 1; const n = +el.dataset.n || 0; let k = 0; const id = setInterval(() => { k++; el.textContent = k; if (k >= n) clearInterval(id); }, 260); if (!n) clearInterval(id); }
}

/* ---------- arranque general ---------- */
function init() {
  if (store.get('crt', '0') === '1') document.body.classList.add('crt');
  setTheme(THEMES.includes(theme) ? theme : 'cyan');
  const mq = $('#marq'); mq.innerHTML += mq.innerHTML;
  $('#bLang').addEventListener('click', () => setLang(lang === 'es' ? 'ca' : 'es'));
  $('#bTheme').addEventListener('click', nextTheme); $('#bCrt').addEventListener('click', toggleCrt); $('#bCopy').addEventListener('click', copyLink);
  initRoles(); initProjects(); applyLang(); tiltInit();
  initCursor(); initBg(); initGlobe(); initCloud(); initTopo(); initIot(); initTerminal(); initPalette(); initKonami(); initScroll();
  boot();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
