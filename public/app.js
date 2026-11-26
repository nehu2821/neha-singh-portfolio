// ================= Portfolio frontend =================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICONS = {
  github: '<svg viewBox="0 0 24 24"><path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 23.5 12C23.5 5.7 18.3.5 12 .5Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2ZM7.1 20.5H3.5V9h3.6v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z"/></svg>',
  twitter: '<svg viewBox="0 0 24 24"><path d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.8 2.3h7l4.8 6.4 5.6-6.4Zm-1.2 17.9h1.9L7.1 4.2H5.1L17 20.2Z"/></svg>',
};
const GROUP_ICON = { Frontend: '🎨', Backend: '⚙️', 'Database & DevOps': '🗄️' };

// ---------- Typing effect ----------
function typeLoop(words, el) {
  let w = 0, i = 0, del = false;
  (function tick() {
    const word = words[w % words.length];
    el.textContent = word.slice(0, i);
    if (!del && i < word.length) i++;
    else if (del && i > 0) i--;
    else if (!del) { del = true; return setTimeout(tick, 1600); }
    else { del = false; w++; }
    setTimeout(tick, del ? 45 : 85);
  })();
}

// ---------- Counter animation ----------
function countUp(el, target) {
  const dur = 1600, start = performance.now();
  const dec = +(el.dataset.dec || 0), suffix = el.dataset.suffix || '';
  const step = now => {
    const p = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(dec) + (p === 1 ? suffix : '');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('.bar i', e.target).forEach(b => (b.style.width = b.dataset.w + '%'));
    $$('[data-count]', e.target).forEach(n => { if (!n.dataset.done) { n.dataset.done = 1; countUp(n, +n.dataset.count); } });
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
const observe = () => $$('.reveal:not(.in)').forEach(el => io.observe(el));

// ---------- Toast ----------
let toastTimer;
function toast(msg, type = 'ok') {
  const t = $('#toast');
  t.textContent = msg; t.className = `toast show ${type}`;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
}

// ---------- Render profile ----------
async function loadProfile() {
  const p = await fetch('/api/profile').then(r => r.json());
  document.title = `${p.name} — ${p.role}`;
  const first = p.name.split(' ')[0];
  $('#heroName').textContent = p.name;
  $('#logoName').textContent = first;
  $('#codeName').textContent = `"${p.name}"`;
  $('#footName').textContent = p.name;
  $('#tagline').textContent = p.tagline;
  $('#aboutText').textContent = p.about;
  $('#location').textContent = p.location;
  $('#emailText').textContent = p.email;
  $('#resumeBtn').href = p.resumeUrl;
  $('#resumeBtn').setAttribute('download', '');
  typeLoop(p.roles, $('#typed'));

  $('#socials').innerHTML = Object.entries(p.socials)
    .map(([k, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${k}">${ICONS[k] || k}</a>`).join('');

  $('#stats').innerHTML = p.stats.map(s =>
    `<div class="stat glass reveal"><div class="num grad" data-count="${+s.value}" data-dec="${+(s.decimals || 0)}" data-suffix="${esc(s.suffix || '')}">0</div><div class="lbl">${esc(s.label)}</div></div>`).join('');

  $('#skillsGrid').innerHTML = p.skills.map(g => `
    <div class="skill-card glass reveal">
      <h3><span>${g.icon || GROUP_ICON[g.group] || '✨'}</span>${esc(g.group)}</h3>
      <div class="skill-tags">${g.items.map(s => typeof s === 'string'
        ? `<span>${esc(s)}</span>`
        : `<div class="skill"><div class="skill-top"><span>${esc(s.name)}</span><em>${+s.level}%</em></div><div class="bar"><i data-w="${+s.level}"></i></div></div>`).join('')}</div>
    </div>`).join('');

  $('#services').innerHTML = (p.services || []).map(x => `
    <div class="service glass reveal"><div class="s-icon">${esc(x.icon)}</div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join('');

  const names = [...new Set(p.skills.flatMap(g => g.items.map(s => typeof s === 'string' ? s : s.name)))];
  $('#marquee').innerHTML = [...names, ...names].map(n => `<span>${esc(n)}</span>`).join('');

  $('#timeline').innerHTML = p.experience.map(e => `
    <div class="t-item glass reveal">
      <div class="t-period">${esc(e.period)}</div>
      <h3>${esc(e.title)}</h3><h4>@ ${esc(e.company)}</h4>
      <ul>${e.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>`).join('');
  observe();
}

// ---------- Projects (from API, with filter) ----------
async function loadProjects(tag = 'all') {
  const grid = $('#projectsGrid');
  grid.innerHTML = '<p class="loading">Loading projects…</p>';
  try {
    const list = await fetch(`/api/projects?tag=${encodeURIComponent(tag)}`).then(r => r.json());
    grid.innerHTML = list.length ? list.map((p, i) => `
      <article class="project glass" style="animation-delay:${i * 80}ms">
        <div class="thumb" style="background:${esc(p.gradient)}">${p.featured ? '<em class="feat">★ Featured</em>' : ''}${p.live ? '<em class="live-dot">● Live</em>' : ''}<span>${esc(p.emoji)}</span></div>
        <div class="project-body">
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.description)}</p>
          <div class="tech">${p.tech.map(t => `<span>${esc(t)}</span>`).join('')}</div>
          <div class="project-links">
            ${p.live ? `<a href="${esc(p.live)}" target="_blank" rel="noopener">Live Demo ↗</a>` : ''}
            ${p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener">View on GitHub ↗</a>` : ''}
          </div>
        </div>
      </article>`).join('') : '<p class="loading">No projects in this category yet.</p>';
  } catch {
    grid.innerHTML = '<p class="loading">Could not load projects 😕</p>';
  }
}
$('#filters').addEventListener('click', e => {
  const btn = e.target.closest('.chip'); if (!btn) return;
  $$('.chip').forEach(c => c.classList.toggle('active', c === btn));
  loadProjects(btn.dataset.tag);
});

// ---------- Contact form ----------
$('#contactForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, btn = $('#submitBtn');
  $$('.err', form).forEach(x => (x.textContent = ''));
  $$('.invalid', form).forEach(x => x.classList.remove('invalid'));
  const data = Object.fromEntries(new FormData(form));
  btn.disabled = true; btn.firstElementChild.textContent = 'Sending…';
  try {
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const out = await res.json();
    if (res.ok) { toast('✅ ' + out.message); form.reset(); }
    else if (out.errors) {
      Object.entries(out.errors).forEach(([k, v]) => {
        const s = $(`.err[data-for="${k}"]`, form); if (s) s.textContent = v;
        form.elements[k]?.classList.add('invalid');
      });
      toast('Please fix the highlighted fields', 'bad');
    } else toast(out.error || 'Something went wrong', 'bad');
  } catch { toast('Could not reach the server', 'bad'); }
  finally { btn.disabled = false; btn.firstElementChild.textContent = 'Send Message'; }
});

// ---------- Nav, scroll & effects ----------
const nav = $('#nav'), toTop = $('#toTop'), links = $$('.nav-links a[href^="#"]');
window.addEventListener('scroll', () => {
  const y = scrollY;
  nav.classList.toggle('scrolled', y > 30);
  toTop.classList.toggle('show', y > 600);
  let current = '';
  $$('section[id]').forEach(s => { if (y >= s.offsetTop - 200) current = s.id; });
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
}, { passive: true });
toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

const burger = $('#burger'), navLinks = $('#navLinks');
burger.onclick = () => { burger.classList.toggle('open'); navLinks.classList.toggle('open'); };
navLinks.addEventListener('click', e => { if (e.target.tagName === 'A') { burger.classList.remove('open'); navLinks.classList.remove('open'); } });

const glow = $('.cursor-glow');
window.addEventListener('pointermove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; }, { passive: true });

const card = $('.tilt');
card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
});
card.addEventListener('pointerleave', () => (card.style.transform = ''));

// ---------- Init ----------
$('#year').textContent = new Date().getFullYear();
fetch('/api/health').then(r => r.json()).then(h => ($('#apiStatus').textContent = h.ok ? 'online ✓' : 'down'))
  .catch(() => { $('#apiStatus').textContent = 'offline'; $('#apiStatus').style.color = '#f43f5e'; });
if (!sessionStorage.getItem('visited')) {
  sessionStorage.setItem('visited', 1);
  fetch('/api/visit', { method: 'POST' }).then(r => r.json()).then(d => ($('#visits').textContent = d.visits.toLocaleString('en-IN'))).catch(() => {});
} else $('#visits').textContent = '🔥';
loadProfile().catch(() => toast('Could not load profile — is the server running?', 'bad'));
loadProjects();
observe();
