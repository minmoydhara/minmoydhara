// Minmoy Dhara portfolio: reels data + motion.
// To add a reel: drop <key>.mp4 + <key>.jpg in assets/video and add a line here.
const REELS = [
  { key: 'sexetalks_8.9M', views: '8.9M', title: 'Before You Have Sex, Know This', client: '@sexetalks', tag: 'Sex-ed', link: 'https://www.instagram.com/reel/DdyjV01MozZ/' },
  { key: 'sexetalks_4.9M', views: '4.9M', title: 'Is Period Sex Safe? Myth Busted', client: '@sexetalks', tag: 'Sex-ed', link: 'https://www.instagram.com/reel/Dci4auzzls2/' },
  { key: 'sexetalks_3.3M', views: '3.3M', title: 'What To Do After Unprotected Sex', client: '@sexetalks', tag: 'Sex-ed', link: 'https://www.instagram.com/reel/DdgsXSYT2KX/' },
  { key: 'sexetalks_2.1M', views: '2.1M', title: 'Is Pain During Sex Normal?', client: '@sexetalks', tag: 'Sex-ed' },
  { key: 'sexetalks_2M', views: '2M', title: '5 Things to Check Before Having Sex', client: '@sexetalks', tag: 'Sex-ed' },
  { key: 'sexetalks_1.1M', views: '1.1M', title: 'What You Should Know About Oral Sex', client: '@sexetalks', tag: 'Sex-ed' },
  { key: 'apoorva_119K', views: '119K', title: 'Health explainer reel', client: '@apoorva_ppandey', tag: 'Health' },
  { key: 'candice_56K', views: '56K', title: 'My Toxic Trait: A Whole Pot of Chole', client: 'Cooking with Candice', tag: 'Food', link: 'https://www.youtube.com/shorts/Pj2ib8gTvA4', note: 'Her channel grew from 0 to 17K subscribers.' },
  { key: 'kavisha_15K', views: '15K', title: 'Tech reel', client: '@chao.tech_', tag: 'Tech' },
];
const V = k => `assets/video/${k}`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const $ = s => document.querySelector(s);

// ---- Build work grid + marquee
$('#workGrid').innerHTML = REELS.map((r, i) => `
  <article class="reel reveal" data-i="${i}" data-play tabindex="0" role="button" aria-label="Play ${r.title}, ${r.views} views">
    <img src="${V(r.key)}.jpg" alt="" loading="lazy">
    <video muted loop playsinline preload="none" data-src="${V(r.key)}.mp4"></video>
    <span class="reel-tag">${r.tag}</span>
    <div class="reel-info">
      <div class="reel-views">${r.views}<small>VIEWS</small></div>
      <div class="reel-title">${r.title}</div>
      <div class="reel-meta">${r.client}</div>
    </div>
  </article>`).join('');
const mq = REELS.map((r, i) => `<div class="mq-item" data-i="${i}" data-play><img src="${V(r.key)}.jpg" alt="" loading="lazy"><b>${r.views}</b></div>`).join('');
$('#marquee').innerHTML = mq + mq; // doubled for a seamless loop

// ---- Hover-to-play on reel cards
document.querySelectorAll('.reel').forEach(card => {
  const v = card.querySelector('video');
  const play = () => { if (!v.src) v.src = v.dataset.src; v.play().then(() => card.classList.add('playing')).catch(() => {}); };
  const stop = () => { v.pause(); card.classList.remove('playing'); };
  card.addEventListener('mouseenter', play);
  card.addEventListener('mouseleave', stop);
});
// on touch screens play whichever card is in the middle of the screen
if (!finePointer && !reduced) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    const card = e.target, v = card.querySelector('video');
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().then(() => card.classList.add('playing')).catch(() => {}); }
    else { v.pause(); card.classList.remove('playing'); }
  }), { rootMargin: '-35% 0px -35% 0px' });
  document.querySelectorAll('.reel').forEach(c => io.observe(c));
}

// ---- Modal player
const modal = $('#modal'), mv = $('#modalVideo');
function openReel(i) {
  const r = REELS[i];
  mv.src = V(r.key) + '.mp4'; mv.poster = V(r.key) + '.jpg';
  $('#modalViews').textContent = `${r.views} views · ${r.tag}`;
  $('#modalTitle').textContent = r.title;
  $('#modalMeta').textContent = r.client + (r.note ? ' — ' + r.note : '');
  const a = $('#modalLink'); a.hidden = !r.link; if (r.link) a.href = r.link;
  modal.hidden = false; mv.play().catch(() => {});
  lenis && lenis.stop();
  $('.modal-close').focus();
}
function closeReel() { mv.pause(); mv.removeAttribute('src'); mv.load(); modal.hidden = true; lenis && lenis.start(); }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-i]'); if (t) openReel(+t.dataset.i);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.hidden) closeReel();
  if (e.key === 'Enter' && e.target.matches('.reel')) openReel(+e.target.dataset.i);
});
modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.modal-close')) closeReel(); });

// ---- Letter-by-letter headings
document.querySelectorAll('[data-split]').forEach(el => {
  let i = 0;
  const wrap = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) return frag.append(' ');
        const word = document.createElement('span'); word.className = 'word';
        [...w].forEach(c => { const s = document.createElement('span'); s.className = 'char'; s.style.setProperty('--i', i++); s.textContent = c; word.append(s); });
        frag.append(word);
      });
      n.replaceWith(frag);
    } else wrap(n);
  });
  el.setAttribute('aria-label', el.textContent);
  wrap(el);
});

// ---- Scroll reveals + counters
const countUp = el => {
  const end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
  if (reduced) return el.textContent = end.toFixed(dec) + suf;
  const start = el.hasAttribute('data-plain') ? 1990 : 0, t0 = performance.now(), dur = 1800;
  const tick = now => {
    const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
    el.textContent = (start + (end - start) * e).toFixed(dec) + suf;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  el.classList.add(el.hasAttribute('data-split') ? 'split-in' : 'in');
  el.querySelectorAll('[data-count]').forEach(countUp);
  io.unobserve(el);
}), { threshold: .15 });
document.querySelectorAll('.reveal, [data-split]').forEach((el, i) => {
  if (el.classList.contains('reveal')) el.style.transitionDelay = `${(i % 4) * 70}ms`;
  io.observe(el);
});

// ---- Running timecode in the hero (HH:MM:SS:FF at 30fps)
const tc = $('#timecode'), t0 = performance.now();
(function tcTick() {
  const f = Math.floor((performance.now() - t0) / (1000 / 30));
  const p = n => String(n).padStart(2, '0');
  tc.textContent = `${p(Math.floor(f / 108000))}:${p(Math.floor(f / 1800) % 60)}:${p(Math.floor(f / 30) % 60)}:${p(f % 30)}`;
  requestAnimationFrame(tcTick);
})();

// ---- Smooth scrolling (Lenis from CDN; plain smooth scroll if it fails to load)
let lenis = null;
if (window.Lenis && !reduced) {
  lenis = new Lenis({ lerp: 0.09 });
  (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -20 }); nav.classList.remove('open'); }
  }));
}

// ---- Nav: hide on scroll down, mobile menu
const nav = $('.nav'); let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY; nav.classList.toggle('hide', y > lastY && y > 300); lastY = y;
}, { passive: true });
$('.menu-btn').addEventListener('click', e => {
  const open = nav.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

// ---- Custom cursor with "Play" over videos
if (finePointer && !reduced) {
  const cur = $('.cursor'); let x = 0, y = 0, cx = 0, cy = 0;
  document.body.classList.add('has-cursor');
  addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
  (function follow() { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`; requestAnimationFrame(follow); })();
  document.addEventListener('mouseover', e => {
    cur.classList.toggle('big', !!e.target.closest('[data-play]'));
    cur.classList.toggle('link', !e.target.closest('[data-play]') && !!e.target.closest('a, button, summary, input, select, textarea'));
  });
}

// ---- Before / after slider
const ba = $('#ba'), baEdit = $('#baEdit'), baRaw = $('#baRaw');
$('#baRange').addEventListener('input', e => ba.style.setProperty('--x', e.target.value + '%'));
$('#baPlay').addEventListener('click', e => {
  if (baEdit.paused) { baRaw.currentTime = baEdit.currentTime; baEdit.play(); baRaw.play(); e.target.textContent = 'Pause'; }
  else { baEdit.pause(); baRaw.pause(); e.target.textContent = 'Play both'; }
});
$('#baSound').addEventListener('click', e => { baEdit.muted = !baEdit.muted; e.target.textContent = baEdit.muted ? 'Sound off' : 'Sound on'; });
baEdit.addEventListener('timeupdate', () => { if (Math.abs(baRaw.currentTime - baEdit.currentTime) > .15) baRaw.currentTime = baEdit.currentTime; });
// autoplay muted when it scrolls into view
new IntersectionObserver(([e]) => {
  if (e.isIntersecting && baEdit.paused && !reduced) $('#baPlay').click();
}, { threshold: .5 }).observe(ba);

// ---- Pricing buttons pre-select the plan in the form
document.querySelectorAll('[data-plan]').forEach(b => b.addEventListener('click', () => {
  document.querySelector('#contactForm select').value = b.dataset.plan.replace('&amp;', '&');
}));

// ---- Contact form: opens WhatsApp or the email app with the message filled in (no backend needed)
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), err = f.querySelector('.form-error');
  if (!d.name.trim() || !d.message.trim()) { err.hidden = false; return; }
  err.hidden = true;
  const text = `Hi Minmoy, I'm ${d.name.trim()}${d.handle ? ` (${d.handle.trim()})` : ''}.\nI need: ${d.plan}\n\n${d.message.trim()}`;
  if (e.submitter && e.submitter.value === 'mail')
    location.href = `mailto:minmoydhara16@gmail.com?subject=${encodeURIComponent('Editing enquiry: ' + d.plan)}&body=${encodeURIComponent(text)}`;
  else window.open(`https://wa.me/917890999875?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

$('#year').textContent = new Date().getFullYear();
