/* ─── Slide Deck Engine ─── */
const SLIDES = [
  'cover',
  'artist',
  'gap',
  'stakes',
  'engineer',
  'plugins',
  'blackbox',
  'market',
  'solution',
  'solution-demo',
  'positioning',
  'business',
  'economics',
  'market-size',
  'roadmap',
  'phase0',
  'phase1',
  'phase2',
  'team',
  'ask',
  'funds',
  'manifesto',
];

let N = SLIDES.length;
let cur = 0;

/* ─── Loader ─── */
async function loadDeck() {
  const deck = document.getElementById('deck');
  const slides = await Promise.all(SLIDES.map(async (name, i) => {
    const res = await fetch('slides/' + name + '.html');
    if (!res.ok) throw new Error('Failed to load slide: ' + name);
    const html = await res.text();
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html.trim();
    const slide = wrapper.firstElementChild;

    if (!slide) throw new Error('Invalid slide markup: ' + name);

    // Auto-assign id and number
    slide.id = 'slide-' + i;
    const num = String(i).padStart(2, '0');
    slide.setAttribute('data-num', i === 0 ? '' : num);

    // Auto-fill .s-num badge
    const badge = slide.querySelector('.s-num');
    if (badge) badge.textContent = num;

    if (i === 0) slide.classList.add('active');
    return slide;
  }));

  for (const slide of slides) {
    deck.appendChild(slide);
  }

  buildDots();
  sync();
}

/* ─── Dots ─── */
function buildDots() {
  const dotsEl = document.getElementById('dots');
  dotsEl.innerHTML = '';
  for (let i = 0; i < N; i++) {
    const d = document.createElement('div');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.title = 'Slide ' + (i + 1);
    d.onclick = () => goTo(i);
    dotsEl.appendChild(d);
  }
}

/* ─── Navigation ─── */
function goTo(idx) {
  if (idx < 0 || idx >= N || idx === cur) return;

  // Pause manifesto video when leaving
  const v = document.getElementById('manifesto-video');
  if (v && !v.paused) { v.pause(); v.parentElement.classList.remove('playing'); }

  const prev = document.getElementById('slide-' + cur);
  const next = document.getElementById('slide-' + idx);

  prev.classList.add('prev-exit');
  prev.classList.remove('active');
  setTimeout(() => prev.classList.remove('prev-exit'), 460);

  next.classList.remove('active');
  void next.offsetWidth;
  next.classList.add('active');

  cur = idx;
  sync();
}

function go(dir) { goTo(cur + dir); }

function sync() {
  document.getElementById('counter').textContent = (cur + 1) + ' / ' + N;
  document.getElementById('prev').disabled = cur === 0;
  document.getElementById('next').disabled = cur === N - 1;
  document.getElementById('progress').style.width = (cur / (N - 1) * 100) + '%';
  document.querySelectorAll('#dots .dot').forEach((d, i) => d.classList.toggle('active', i === cur));
}

/* ─── Video ─── */
function toggleManifestoVideo(wrap) {
  const v = wrap.querySelector('video');
  if (v.paused) { v.play(); wrap.classList.add('playing'); }
  else { v.pause(); wrap.classList.remove('playing'); }
}

/* ─── Lightbox ─── */
function openLightbox(src, title, why) {
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox-title').textContent = title;
  document.getElementById('lightbox-why').textContent = why;
  document.getElementById('lightbox').classList.add('open');
}
function closeLightbox(e) {
  if (e && e.target !== e.currentTarget && e.target.id !== 'lightbox-close') return;
  document.getElementById('lightbox').classList.remove('open');
}

/* ─── Keyboard & Touch ─── */
document.addEventListener('keydown', e => {
  const lb = document.getElementById('lightbox');
  if (lb && lb.classList.contains('open')) {
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
    return;
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); go(1); }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
  if (e.key === 'Home') goTo(0);
  if (e.key === 'End') goTo(N - 1);
});

let tx = 0;
document.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', e => {
  const dx = tx - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1);
}, { passive: true });

/* ─── Init ─── */
loadDeck();
