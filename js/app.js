import { site, works } from './config.js?v=6';
import { initCursor } from './cursor.js?v=2';

const cursor = initCursor();

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const cy = (w) => w.category + (w.year ? ` · ${w.year}` : '');

document.title = `${site.name} · ${site.role}`;
$$('[data-name]').forEach((e) => (e.textContent = site.name));
$$('[data-initial]').forEach((e) => (e.textContent = site.initial));

// ── intro loader art ──────────────────────────────────────────
const shapes = [
  'M0 70 a24 24 0 0 1 48 0 M4 70 v-6 M44 70 v-6 M18 70 v-12 a6 6 0 0 1 12 0 v12 M34 48 v-12 h6 v18',
  'M2 70 V38 L26 16 L50 38 V70 M12 46 h8 v8 h-8z M32 46 h8 v8 h-8z M12 60 h28 M38 26 V12 h6 v20',
  'M0 50 L26 30 L52 50 M6 46 V70 M46 46 V70 M2 60 h48 M20 52 h12 v6 h-12z',
  'M2 70 Q26 26 54 70 M20 70 v-10 a6 6 0 0 1 12 0 v10 M40 50 v-14 h4 v18 M44 60 a3 3 0 1 0 0.1 0',
  'M14 70 L20 26 h12 L38 70 M26 26 V14 M26 28 L4 18 M26 28 L48 38 M26 28 L36 6 M26 28 L16 50 M22 50 h8 v8 h-8z',
  'M2 70 V44 L26 28 L50 44 V70 M20 70 V58 a6 6 0 0 1 12 0 V70 M38 38 V14 h8 v28',
  'M4 70 V40 L22 24 L40 40 V70 M14 48 h8 v8 h-8z M48 58 a12 12 0 1 0 0.1 0 M48 46 v24 M36 58 h24',
  'M8 70 V58 M44 70 V58 M4 58 h44 V36 L26 20 L4 36 Z M22 36 v-8 h8 v8 M20 44 h12 v6 h-12z',
];
const lightSpots = [[42, 58], [16, 50], [26, 55], [42, 60], [26, 54], [26, 64], [18, 52], [26, 47]];
const art = $('#loader-art');
art.innerHTML = `<path d="M10 92 H630" opacity=".35"/>` + shapes.map((d, i) => {
  const x = 22 + i * 76;
  const [lx, ly] = lightSpots[i];
  return `<g transform="translate(${x} 22)"><path d="${d}"/><circle class="lamp" cx="${lx}" cy="${ly}" r="3.4" fill="currentColor" stroke="none"/></g>`;
}).join('');
$$('[data-role]').forEach((e) => (e.textContent = site.role));
if (matchMedia('(pointer: coarse)').matches) $('#hint').textContent = 'Drag to explore · Pinch to zoom · Tap a house';

// night sky: twinkling stars + drifting fireflies
{
  const stars = $('#loader .stars'), flies = $('#loader .fireflies');
  for (let i = 0; i < 110; i++) {
    const st = document.createElement('i'); st.className = 'star';
    const sz = Math.random() < 0.15 ? 3 : 2;
    st.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 70}%;width:${sz}px;height:${sz}px;animation-delay:${(Math.random() * 3.4).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 2.4).toFixed(2)}s`;
    stars.appendChild(st);
  }
  for (let i = 0; i < 22; i++) {
    const f = document.createElement('i'); f.className = 'firefly';
    f.style.cssText = `left:${5 + Math.random() * 90}%;top:${45 + Math.random() * 50}%;animation-delay:${(Math.random() * 9).toFixed(2)}s;animation-duration:${(7 + Math.random() * 6).toFixed(2)}s`;
    flies.appendChild(f);
  }
}

let lit = 0, villageReady = false, entered = false;
const lamps = $$('.lamp', art);
const loaderEl = $('#loader'), bar = $('#loader-bar'), prog = $('.loader-progress');
function enterVillage() {
  if (entered) return;
  entered = true;
  loaderEl.classList.add('done');
  // the villager greets the visitor once, when the village first appears
  setTimeout(() => { if (village && page.hidden) village.greet(); }, 650);
}
$('#loader-enter').addEventListener('click', enterVillage);
let litTimer;
setTimeout(() => {               // start lighting once the welcome text has faded in
  litTimer = setInterval(() => {
    if (lit < lamps.length) {
      lamps[lit].classList.add('on'); lit++;
      $('#lit').textContent = lit;
      bar.style.width = `${(lit / lamps.length) * 100}%`;
      prog.setAttribute('aria-valuenow', lit);
      loaderEl.classList.add('lit');
    } else if (villageReady) {
      clearInterval(litTimer);
      $('#loader-status').textContent = 'The village is ready';
      $('#loader-enter').hidden = false;
      $('#loader-hint').hidden = false;
      $('#loader-enter').focus({ preventScroll: true });
      setTimeout(enterVillage, 4500);   // continue on its own if nobody clicks
    }
  }, 260);
}, 1000);

// ── sites (houses in the village) ─────────────────────────────
const extras = [
  { id: 'process', label: 'Process', badge: 'P', house: 'barn' },
  { id: 'services', label: 'Services', badge: 'S', house: 'windmill' },
  { id: 'about', label: 'About', badge: 'A', house: 'hut' },
];
const vm = site.villageModels || {};
const workSites = works.map((w, i) => ({ id: w.slug, label: w.title, badge: pad(i + 1), house: w.house || 'house', model: w.houseModel, modelSize: w.houseModelSize, modelRotation: w.houseModelRotation, work: w }));
const ring = [...workSites];
extras.forEach((x) => Object.assign(x, vm[x.id] ? { model: vm[x.id] } : {}));
extras.forEach((x, i) => ring.splice(Math.round(((i + 1) * ring.length) / (extras.length + 1)) + i, 0, x));
const sites = [...ring, { id: 'contact', label: 'Contact', badge: 'C', house: 'well', center: true, model: vm.contact }];

// ── village ───────────────────────────────────────────────────
let village = null;
let current = null;
const panel = $('#panel'), panelBody = $('#panel-body');
const statusEl = $('#status');

async function initVillage() {
  try {
    const { createVillage } = await import('./village.js?v=27');
    village = createVillage($('#village'), sites, {
      onPick: (id) => openSite(id),
      onHover: (id) => cursor?.house(!!id),
      onWalkStart: (s) => { closePanel(false); statusEl.hidden = false; $('#status-text').textContent = `Walking to ${s.label}`; },
      onArrive: (s) => { statusEl.hidden = true; showPanel(s); },
    });
    if (!page.hidden) village.stop();
    window.__village = village;
  } catch (err) {
    console.error(err);
    document.body.classList.add('no-webgl');
    if (!location.hash || location.hash === '#/') location.hash = '#/work';
  }
  villageReady = true;
}
initVillage();

function openSite(id) {
  if (location.hash && location.hash !== '#/') { history.pushState(null, '', '#/'); route(); }
  $('#hint').classList.add('gone');
  current = id;
  village?.setActive(id);
  if (village) village.goTo(id);
  else showPanel(sites.find((s) => s.id === id));
}

function showPanel(s) {
  panelBody.innerHTML = panelHTML(s);
  panel.classList.add('open'); document.body.classList.add('panel-open');
  panel.setAttribute('aria-hidden', 'false');
  $('[data-next]', panelBody)?.addEventListener('click', () => {
    const i = ring.findIndex((x) => x.id === s.id);
    openSite((ring[i + 1] || ring[0]).id);
  });
  wireMedia(panelBody);
}
function closePanel(clearActive = true) {
  panel.classList.remove('open'); document.body.classList.remove('panel-open');
  panel.setAttribute('aria-hidden', 'true');
  if (clearActive) { current = null; village?.setActive(null); }
}
$('#panel-close').addEventListener('click', () => closePanel());
addEventListener('keydown', (e) => { if (e.key === 'Escape') { closePanel(); closeMenu(); } });

function panelHTML(s) {
  const head = (badge, kicker, title) => `
    <div class="kicker"><span class="badge dark">${badge}</span>${esc(kicker)}</div>
    <h2 class="panel-title">${esc(title)}</h2>`;
  const next = `<button class="btn ghost" data-next>Next house <span>→</span></button>`;
  if (s.work) {
    const w = s.work;
    return `${head(s.badge, cy(w), w.title)}
      <div class="panel-media">${media({ type: 'image', src: w.cover }, true)}</div>
      <p class="panel-text">${esc(w.summary)}</p>
      <dl class="rows">
        <div><dt>Client</dt><dd>${esc(w.client)}</dd></div>
        <div><dt>Role</dt><dd>${esc(w.role)}</dd></div>
        ${w.year ? `<div><dt>Year</dt><dd>${esc(w.year)}</dd></div>` : `<div><dt>Tools</dt><dd>${esc(w.tools)}</dd></div>`}
      </dl>
      <div class="actions"><a class="btn dark" href="#/work/${w.slug}">View project <span>→</span></a>${next}</div>`;
  }
  if (s.id === 'about') {
    return `${head('A', site.role, 'About')}
      <p class="panel-text">${esc(site.about.short)}</p>
      <dl class="rows">
        <div><dt>Based in</dt><dd>${esc(site.location)}</dd></div>
        <div><dt>Tools</dt><dd>${esc(site.about.tools.slice(0, 3).join(', '))}</dd></div>
        <div><dt>Status</dt><dd>${esc(site.availability)}</dd></div>
      </dl>
      <div class="actions"><a class="btn dark" href="#/about">Read more <span>→</span></a>${next}</div>`;
  }
  if (s.id === 'process') {
    return `${head('P', 'How I work', 'Process')}
      <ol class="steps">${site.process.map((p, i) => `<li><span>${pad(i + 1)}</span><div><b>${esc(p.title)}</b><p>${esc(p.text)}</p></div></li>`).join('')}</ol>
      <div class="actions"><a class="btn dark" href="#/about#process">Full process <span>→</span></a>${next}</div>`;
  }
  if (s.id === 'services') {
    return `${head('S', 'What I can do for you', 'Services')}
      <dl class="rows tall">${site.services.map((x) => `<div><dt>${esc(x.title)}</dt><dd>${esc(x.text)}</dd></div>`).join('')}</dl>
      <div class="actions"><a class="btn dark" href="#/about#services">Details <span>→</span></a>${next}</div>`;
  }
  return `${head('C', site.availability, 'Say hello')}
    <p class="panel-text">Have a role, a project or a world in mind? I would love to hear about it.</p>
    <a class="mail" href="mailto:${esc(site.email)}">${esc(site.email)}</a>
    <div class="socials">${site.socials.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)} ↗</a>`).join('')}</div>
    <div class="actions"><a class="btn dark" href="mailto:${esc(site.email)}">Email me <span>→</span></a>${next}</div>`;
}

// ── media with friendly placeholders ──────────────────────────
function media(item, compact = false) {
  const ph = `<div class="ph" hidden><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/></svg>${compact ? '' : `<span>Add file</span>`}<code>${esc(item.src || '')}</code></div>`;
  let inner = '';
  if (item.type === 'video') inner = item.controls
    ? `<video src="${esc(item.src)}" controls playsinline preload="metadata"${item.poster ? ` poster="${esc(item.poster)}"` : ''}></video>`
    : `<video src="${esc(item.src)}" autoplay muted loop playsinline preload="metadata"></video>`;
  else if (item.type === 'model') inner = `<model-viewer src="${esc(item.src)}" camera-controls auto-rotate shadow-intensity="1" exposure="1" touch-action="pan-y" style="background:transparent"></model-viewer>`;
  else inner = `<img src="${esc(item.src)}" alt="${esc(item.caption || '')}" loading="lazy" />`;
  return `<div class="media ${item.type || 'image'}">${inner}${ph}</div>`;
}
function wireMedia(root) {
  $$('.media', root).forEach((m) => {
    const el = m.querySelector('img, video, model-viewer');
    const fail = () => { m.classList.add('missing'); el.remove(); m.querySelector('.ph').hidden = false; };
    if (!el.getAttribute('src')) return fail();
    el.addEventListener('error', fail, { once: true });
    if (el.tagName === 'IMG' && el.complete && !el.naturalWidth) fail();
  });
  if ($('model-viewer', root) && !customElements.get('model-viewer')) {
    const s = document.createElement('script');
    s.type = 'module';
    s.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';
    document.head.appendChild(s);
  }
}

// ── nav ───────────────────────────────────────────────────────
const workMenu = $('#work-menu');
workMenu.innerHTML = workSites.map((s) => `<button data-site="${s.id}"><span class="badge">${s.badge}</span><span><b>${esc(s.label)}</b><small>${esc(cy(s.work))}</small></span></button>`).join('')
  + `<a class="menu-all" href="#/work">All work <span>→</span></a><button class="menu-all" data-home>Whole village <span>⌂</span></button>`
  + `<div class="menu-more">${['about', 'process', 'services', 'contact'].map((id) => `<button class="menu-all" data-site="${id}">${id[0].toUpperCase() + id.slice(1)} <span>→</span></button>`).join('')}</div>`;
const workBtn = $('#work-btn');
function closeMenu() { workMenu.classList.remove('open'); workBtn.setAttribute('aria-expanded', 'false'); }
workBtn.addEventListener('click', (e) => { e.stopPropagation(); const o = workMenu.classList.toggle('open'); workBtn.setAttribute('aria-expanded', o); });
document.addEventListener('click', (e) => { if (!e.target.closest('.dropdown')) closeMenu(); });
workMenu.addEventListener('click', (e) => {
  const b = e.target.closest('[data-site]');
  if (b) { closeMenu(); openSite(b.dataset.site); }
});
$$('[data-go]').forEach((b) => b.addEventListener('click', () => openSite(b.dataset.go)));
document.addEventListener('click', (e) => {
  const h = e.target.closest('[data-home]');
  if (!h) return;
  e.preventDefault(); closeMenu(); closePanel();
  if (location.hash && location.hash !== '#/') history.pushState(null, '', '#/');
  route();
  village?.home();
});

let night = false;
const themeBtn = $('#theme-btn');
themeBtn.addEventListener('click', () => {
  night = !night;
  document.body.classList.toggle('night', night);
  themeBtn.setAttribute('aria-label', night ? 'Switch to day' : 'Switch to night');
  village?.setNight(night);
});
$('#zoom-in').addEventListener('click', () => village?.zoom(0.7));
$('#zoom-out').addEventListener('click', () => village?.zoom(1.4));
$('#zoom-home').addEventListener('click', () => { closePanel(); village?.home(); });

// ── pages ─────────────────────────────────────────────────────
const page = $('#page');

function pageHeader() {
  return `<header class="page-header">
    <a class="brand-lg" href="#/" data-home><span class="avatar">${esc(site.initial)}</span><span><b>${esc(site.name)}</b><small>${esc(site.tagline)}</small></span></a>
    <nav class="page-nav"><a href="#/" data-home>Village</a><a href="#/work">Work</a><a href="#/about">About</a><a href="#/about#contact">Contact</a></nav>
    <a class="btn dark" href="#/" data-home>Walk the village <span>⌂</span></a>
  </header>`;
}
function pageFooter() {
  return `<footer class="page-footer" id="contact">
    <p class="kicker-plain"><span class="dot"></span>${esc(site.availability)}</p>
    <h2 class="display-md">Have a project in mind?</h2>
    <a class="mail-lg" href="mailto:${esc(site.email)}">${esc(site.email)}</a>
    <div class="footer-cols">
      <div><h4>Pages</h4><a href="#/" data-home>Village</a><a href="#/work">Work</a><a href="#/about">About</a></div>
      <div><h4>Elsewhere</h4>${site.socials.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>`).join('')}</div>
      <div><h4>${esc(site.name)}</h4><span>${esc(site.role)}</span><span>${esc(site.location)}</span></div>
    </div>
    <div class="footer-bar"><span>© ${new Date().getFullYear()} ${esc(site.name)}</span><a href="#/" data-home>Back to the village ↑</a></div>
  </footer>`;
}

function projectPage(w) {
  const i = works.indexOf(w);
  const nxt = works[(i + 1) % works.length];
  return `${pageHeader()}
  <article class="wrap">
    <a class="back" href="#/work">← All work</a>
    <div class="kicker reveal"><span class="badge dark">${pad(i + 1)}</span>${esc(w.category)}</div>
    <h1 class="display reveal">${esc(w.title)}</h1>
    <p class="lead reveal">${esc(w.summary)}</p>
    <dl class="meta reveal">
      <div><dt>Client</dt><dd>${esc(w.client)}</dd></div>
      <div><dt>Role</dt><dd>${esc(w.role)}</dd></div>
      ${w.year ? `<div><dt>Year</dt><dd>${esc(w.year)}</dd></div>` : ''}
      <div><dt>Tools</dt><dd>${esc(w.tools)}</dd></div>
    </dl>
    <div class="hero reveal">${media({ type: 'image', src: w.cover, caption: w.title })}</div>
    <section class="story">
      <p class="side-label reveal">The story</p>
      <div>${(w.story || []).map((s) => `<div class="reveal"><h3>${esc(s.heading)}</h3><p>${esc(s.text)}</p></div>`).join('')}</div>
    </section>
    <section class="gallery">${(w.gallery || []).map((g) => `<figure class="reveal ${g.wide ? 'wide' : ''} ${g.natural ? 'natural' : ''} ${g.vertical ? 'vertical' : ''} ${g.type}">${media(g)}${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</section>
    <section class="next reveal">
      <p class="side-label">Keep exploring</p>
      <a class="next-card" href="#/work/${nxt.slug}">
        <div class="next-media">${media({ type: 'image', src: nxt.cover }, true)}</div>
        <div><small>Next house · ${pad(works.indexOf(nxt) + 1)}</small><h3>${esc(nxt.title)}</h3><span>${esc(cy(nxt))} →</span></div>
      </a>
    </section>
  </article>
  ${pageFooter()}`;
}

function workIndexPage() {
  return `${pageHeader()}
  <section class="wrap">
    <div class="kicker reveal"><span class="badge dark">${pad(works.length)}</span>Selected work</div>
    <h1 class="display reveal">All work</h1>
    <p class="lead reveal">${esc(site.about.short)}</p>
    <div class="grid">${works.map((w, i) => `
      <a class="card reveal" href="#/work/${w.slug}">
        <div class="card-media">${media({ type: 'image', src: w.cover }, true)}</div>
        <div class="card-meta"><span class="badge">${pad(i + 1)}</span><div><h3>${esc(w.title)}</h3><small>${esc(cy(w))}</small></div><span class="arrow">→</span></div>
      </a>`).join('')}</div>
  </section>
  ${pageFooter()}`;
}

function aboutPage() {
  const a = site.about;
  return `${pageHeader()}
  <section class="wrap">
    <div class="kicker reveal"><span class="badge dark">A</span>About</div>
    <h1 class="display reveal">${esc(a.heading)}</h1>
    <div class="about-grid">
      <div class="portrait reveal">${media({ type: 'image', src: a.portrait, caption: site.name })}</div>
      <div class="about-text">
        ${a.paragraphs.map((p) => `<p class="reveal">${esc(p)}</p>`).join('')}
        <div class="chips reveal"><h4>Skills</h4>${a.skills.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
        <div class="chips reveal"><h4>Tools</h4>${a.tools.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
        ${a.education ? `<div class="edu reveal"><h4>Education</h4>${a.education.map((e) => `<div><b>${esc(e.title)}</b><span>${esc(e.place)} · ${esc(e.years)}</span></div>`).join('')}</div>` : ''}
        ${a.languages ? `<div class="chips reveal"><h4>Languages</h4>${a.languages.map((s) => `<span>${esc(s)}</span>`).join('')}</div>` : ''}
      </div>
    </div>
    <section class="story" id="process">
      <p class="side-label reveal">Process</p>
      <ol class="steps big">${site.process.map((p, i) => `<li class="reveal"><span>${pad(i + 1)}</span><div><b>${esc(p.title)}</b><p>${esc(p.text)}</p></div></li>`).join('')}</ol>
    </section>
    <section class="story" id="services">
      <p class="side-label reveal">Services</p>
      <div class="services">${site.services.map((s) => `<div class="reveal"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('')}</div>
    </section>
  </section>
  ${pageFooter()}`;
}

const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });

function route() {
  const [path, anchor] = location.hash.replace(/^#/, '').split('#');
  const parts = path.split('/').filter(Boolean);
  let html = null;
  if (parts[0] === 'work' && parts[1]) { const w = works.find((x) => x.slug === parts[1]); if (w) html = projectPage(w); }
  else if (parts[0] === 'work') html = workIndexPage();
  else if (parts[0] === 'about') html = aboutPage();

  if (html) {
    page.innerHTML = html;
    page.hidden = false;
    document.body.classList.add('page-open');
    wireMedia(page);
    $$('.reveal', page).forEach((el) => io.observe(el));
    requestAnimationFrame(() => {
      const t = anchor && page.querySelector('#' + CSS.escape(anchor));
      page.scrollTo({ top: t ? t.offsetTop - 30 : 0, behavior: t ? 'smooth' : 'instant' });
    });
    closePanel();
    village?.stop();
  } else {
    page.hidden = true;
    page.innerHTML = '';
    document.body.classList.remove('page-open');
    village?.start();
  }
}
addEventListener('hashchange', route);
addEventListener('popstate', route);
route();
