/* =====================================================
   SITE.JS — shared by every page
   - renderGallery(): masonry grid, fade-in on scroll
   - initHero(): rotating full-screen hero (Home)
   - renderSeriesIndex() / renderSeriesPage(): trip pages
   - Lightbox: keys, swipe, share link, "view on map"
   - Shareable links: any photo opens from  #photo=<id>
   ===================================================== */

document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Photo helpers ---------------- */

function photoId(p) {
  return p.id || p.src.split('/').pop().replace(/\.[a-z]+$/i, '').toLowerCase();
}

// Local photos have a smaller copy in images/thumbs/ (made by tools/add_photos.py)
function thumbOf(p) {
  return p.src.startsWith('images/') ? p.src.replace('images/', 'images/thumbs/') : p.src;
}

function allPhotos() {
  const lists = [typeof selectedPhotos !== 'undefined' ? selectedPhotos : [],
    typeof homePhotos !== 'undefined' ? homePhotos : [],
    typeof landscapePhotos !== 'undefined' ? landscapePhotos : [],
    typeof cityscapePhotos !== 'undefined' ? cityscapePhotos : []];
  const seen = new Set();
  return lists.flat().filter(p => (seen.has(p.src) ? false : seen.add(p.src)));
}

function findPhoto(id) {
  return allPhotos().find(p => photoId(p) === id);
}

function findSeries(id) {
  return (typeof seriesList !== 'undefined' ? seriesList : []).find(s => s.id === id);
}

function photosInSeries(id) {
  return (typeof selectedPhotos !== 'undefined' ? selectedPhotos : []).filter(p => p.series === id);
}

function photosForPage(page, legacy) {
  return selectedPhotos.filter(p => p.pages.includes(page)).concat(legacy || []);
}

function escapeHTML(str) {
  const d = document.createElement('div');
  d.textContent = str == null ? '' : String(str);
  return d.innerHTML;
}

/* ---------------- Gallery (masonry) ---------------- */

function columnsFor(gallery) {
  const max = parseInt(gallery.dataset.columns, 10) || 3;
  const w = window.innerWidth;
  if (w < 640) return 1;
  if (w < 1024) return Math.min(2, max);
  if (w < 1400) return Math.min(3, max);
  return max;
}

function renderGallery(selector, photos) {
  const gallery = typeof selector === 'string' ? document.querySelector(selector) : selector;
  if (!gallery) return;

  if (!photos || photos.length === 0) {
    gallery.innerHTML = '<p class="gallery-empty">No photos here yet.</p>';
    return;
  }

  const maxCols = parseInt(gallery.dataset.columns, 10) || 3;
  const tiles = photos.map((photo, index) => buildTile(photo, index, photos, maxCols));
  const observer = revealObserver();
  let currentCols = 0;

  function layout() {
    const n = columnsFor(gallery);
    if (n === currentCols) return;
    currentCols = n;
    gallery.innerHTML = '';
    const cols = Array.from({ length: n }, () => {
      const col = document.createElement('div');
      col.className = 'gallery-col';
      gallery.appendChild(col);
      return col;
    });
    // Each photo goes into the shortest column, so the grid stays
    // balanced whatever the crop, and reads left to right.
    const heights = new Array(n).fill(0);
    tiles.forEach((tile, i) => {
      const p = photos[i];
      const ratio = p.w && p.h ? p.h / p.w : 1.5;
      const k = heights.indexOf(Math.min(...heights));
      cols[k].appendChild(tile);
      heights[k] += ratio + 0.05;
    });
  }

  layout();
  tiles.forEach(t => observer.observe(t));

  let timer;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(layout, 150);
  });

  Lightbox.register(photos);
}

function buildTile(photo, index, photos, maxCols) {
  const figure = document.createElement('figure');
  figure.className = 'tile';
  if (photo.w && photo.h) figure.style.setProperty('--ratio', `${photo.w} / ${photo.h}`);
  if (photo.tone) figure.style.setProperty('--tone', photo.tone);

  const button = document.createElement('button');
  button.className = 'tile-media';
  button.type = 'button';
  button.setAttribute('aria-label', photo.caption ? `View ${photo.caption}` : 'View photo');

  const img = document.createElement('img');
  const thumb = thumbOf(photo);
  if (thumb !== photo.src && photo.w) {
    // Small copy for normal screens, full file for big/retina ones
    const tw = Math.round(photo.w * Math.min(1, 1000 / Math.max(photo.w, photo.h)));
    img.srcset = `${thumb} ${tw}w, ${photo.src} ${photo.w}w`;
    img.sizes = `(max-width: 640px) 100vw, (max-width: 1024px) 50vw, ${Math.ceil(100 / maxCols)}vw`;
  }
  img.src = photo.src;
  img.alt = photo.caption || 'Photograph by Justin P';
  img.loading = 'lazy';
  img.decoding = 'async';
  const onLoad = () => {
    img.classList.add('loaded');
    if (!photo.w && img.naturalWidth) {
      figure.style.setProperty('--ratio', `${img.naturalWidth} / ${img.naturalHeight}`);
    }
  };
  if (img.complete && img.naturalWidth) onLoad();
  else img.addEventListener('load', onLoad);

  button.appendChild(img);
  button.addEventListener('click', () => Lightbox.open(photos, index));
  figure.appendChild(button);

  if (photo.caption) {
    const cap = document.createElement('figcaption');
    cap.className = 'tile-caption';
    cap.textContent = photo.caption;
    figure.appendChild(cap);
  }
  return figure;
}

function revealObserver() {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    return { observe: el => el.classList.add('is-visible') };
  }
  return new IntersectionObserver((entries, obs) => {
    let stagger = 0;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = `${Math.min(stagger, 5) * 70}ms`;
      entry.target.classList.add('is-visible');
      stagger++;
      obs.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
}

/* ---------------- Rotating hero (Home) ---------------- */

function initHero(selector, ids, interval = 6500) {
  const hero = document.querySelector(selector);
  if (!hero) return;
  const photos = ids.map(findPhoto).filter(Boolean);
  if (!photos.length) { hero.remove(); return; }

  hero.innerHTML = photos.map((p, i) => `
    <div class="hero-slide${i === 0 ? ' is-active' : ''}" style="background-color:${p.tone || '#333'}">
      <img src="${p.src}" alt="${escapeHTML(p.caption || '')}" ${i === 0 ? '' : 'loading="lazy"'}>
    </div>`).join('') + `
    <div class="hero-meta">
      <p class="hero-caption">${escapeHTML(photos[0].caption || '')}</p>
      <div class="hero-dots" role="tablist" aria-label="Featured photos">
        ${photos.map((p, i) => `<button type="button" role="tab" aria-label="${escapeHTML(p.caption || 'Photo ' + (i + 1))}" aria-selected="${i === 0}"></button>`).join('')}
      </div>
    </div>
    <a class="hero-scroll" href="#series-strip" aria-label="Scroll to photos">&#8595;</a>`;

  const slides = hero.querySelectorAll('.hero-slide');
  const dots = hero.querySelectorAll('.hero-dots button');
  const caption = hero.querySelector('.hero-caption');
  let current = 0;
  let timer;

  function show(i) {
    slides[current].classList.remove('is-active');
    dots[current].setAttribute('aria-selected', 'false');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('is-active');
    dots[current].setAttribute('aria-selected', 'true');
    caption.textContent = photos[current].caption || '';
  }

  function start() {
    if (prefersReducedMotion || slides.length < 2) return;
    clearInterval(timer);
    timer = setInterval(() => show(current + 1), interval);
  }

  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
  slides.forEach((s, i) => s.addEventListener('click', () => Lightbox.open(photos, i)));
  document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : start()));
  start();
}

/* ---------------- Header over full-bleed images ----------------
   On pages with body.header-overlay the header starts transparent
   and turns solid once you scroll past the top image. */

function initOverlayHeader() {
  if (!document.body.classList.contains('header-overlay')) return;
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.6);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------------- Series ---------------- */

function seriesCard(s) {
  const cover = findPhoto(s.cover) || photosInSeries(s.id)[0];
  const count = photosInSeries(s.id).length;
  return `
    <a class="series-card" href="series.html?s=${encodeURIComponent(s.id)}">
      <div class="series-cover" style="background-color:${cover && cover.tone ? cover.tone : '#ddd'}">
        ${cover ? `<img src="${thumbOf(cover)}" alt="" loading="lazy" onload="this.classList.add('loaded')">` : ''}
      </div>
      <h3 class="series-title">${escapeHTML(s.title)}</h3>
      <p class="series-meta">${escapeHTML(s.when)} · ${count} photo${count === 1 ? '' : 's'}</p>
    </a>`;
}

function renderSeriesIndex(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.innerHTML = seriesList.map(seriesCard).join('');
  const obs = revealObserver();
  el.querySelectorAll('.series-card').forEach(c => obs.observe(c));
}

// series.html?s=<id> shows one trip; no id shows all of them
function renderSeriesPage() {
  const id = new URLSearchParams(location.search).get('s');
  const s = id && findSeries(id);
  const indexView = document.getElementById('series-index');
  const detailView = document.getElementById('series-detail');

  if (!s) {
    detailView.hidden = true;
    renderSeriesIndex('#series-grid');
    return;
  }

  indexView.hidden = true;
  document.body.classList.add('header-overlay');
  document.title = `${s.title} — Justin P`;
  const photos = photosInSeries(s.id);
  const cover = findPhoto(s.cover) || photos[0];
  const i = seriesList.indexOf(s);
  const prev = seriesList[i - 1];
  const next = seriesList[i + 1];

  detailView.querySelector('.series-hero').innerHTML = `
    ${cover ? `<img src="${cover.src}" alt="">` : ''}
    <div class="series-hero-text">
      <p class="eyebrow">${escapeHTML(s.when)}</p>
      <h1>${escapeHTML(s.title)}</h1>
      ${s.intro ? `<p class="series-intro">${escapeHTML(s.intro)}</p>` : ''}
      <a class="text-link" href="map.html?series=${encodeURIComponent(s.id)}">See on the map</a>
    </div>`;
  if (cover && cover.tone) detailView.querySelector('.series-hero').style.backgroundColor = cover.tone;

  renderGallery('#gallery', photos);

  detailView.querySelector('.series-pager').innerHTML = `
    ${prev ? `<a href="series.html?s=${prev.id}"><span>Previous</span>${escapeHTML(prev.title)}</a>` : '<span></span>'}
    <a href="series.html"><span>All series</span>Index</a>
    ${next ? `<a href="series.html?s=${next.id}"><span>Next</span>${escapeHTML(next.title)}</a>` : '<span></span>'}`;
}

/* ---------------- Lightbox ---------------- */

const Lightbox = (() => {
  let el, img, caption, counter, prev, next, mapLink, seriesLink, shareBtn, toast;
  let photos = [];
  let index = 0;
  let lastFocus = null;
  let registered = [];

  function build() {
    el = document.createElement('div');
    el.className = 'lightbox';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Photo viewer');
    el.innerHTML = `
      <button class="lb-close" type="button" aria-label="Close">&times;</button>
      <button class="lb-nav lb-prev" type="button" aria-label="Previous photo">&#8249;</button>
      <img class="lb-img" alt="">
      <button class="lb-nav lb-next" type="button" aria-label="Next photo">&#8250;</button>
      <p class="lb-caption"></p>
      <div class="lb-actions">
        <span class="lb-counter"></span>
        <a class="lb-series" href="#"></a>
        <a class="lb-map" href="#">View on map</a>
        <button class="lb-share" type="button">Share</button>
      </div>
      <p class="lb-toast" role="status" aria-live="polite"></p>`;
    document.body.appendChild(el);

    img = el.querySelector('.lb-img');
    caption = el.querySelector('.lb-caption');
    counter = el.querySelector('.lb-counter');
    prev = el.querySelector('.lb-prev');
    next = el.querySelector('.lb-next');
    mapLink = el.querySelector('.lb-map');
    seriesLink = el.querySelector('.lb-series');
    shareBtn = el.querySelector('.lb-share');
    toast = el.querySelector('.lb-toast');

    el.querySelector('.lb-close').addEventListener('click', close);
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    shareBtn.addEventListener('click', share);
    el.addEventListener('click', e => { if (e.target === el) close(); });
    img.addEventListener('load', () => img.classList.add('loaded'));

    document.addEventListener('keydown', e => {
      if (!el.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });

    let startX = null;
    el.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      startX = null;
    });
  }

  function linkFor(photo) {
    return `${location.origin}${location.pathname}${location.search}#photo=${photoId(photo)}`;
  }

  function show() {
    const photo = photos[index];
    img.classList.remove('loaded');
    img.src = photo.src;
    img.alt = photo.caption || 'Photograph by Justin P';
    if (img.complete && img.naturalWidth) img.classList.add('loaded');
    caption.textContent = photo.caption || '';
    counter.textContent = photos.length > 1 ? `${index + 1} / ${photos.length}` : '';
    prev.hidden = index === 0;
    next.hidden = index === photos.length - 1;

    const hasPlace = typeof photo.lat === 'number' && typeof photo.lng === 'number';
    mapLink.hidden = !hasPlace || document.body.dataset.page === 'map';
    mapLink.href = `map.html#photo=${photoId(photo)}`;

    const s = photo.series && findSeries(photo.series);
    const onThatSeries = new URLSearchParams(location.search).get('s') === photo.series;
    seriesLink.hidden = !s || onThatSeries;
    if (s) {
      seriesLink.href = `series.html?s=${s.id}`;
      seriesLink.textContent = `${s.title} series`;
    }

    history.replaceState(null, '', `#photo=${photoId(photo)}`);
    [index - 1, index + 1].forEach(i => { if (photos[i]) new Image().src = photos[i].src; });
  }

  async function share() {
    const photo = photos[index];
    const url = linkFor(photo);
    const title = photo.caption ? `${photo.caption} — Justin P` : 'Justin P';
    if (navigator.share && window.matchMedia('(hover: none)').matches) {
      try { await navigator.share({ title, url }); } catch (e) { /* closed the share sheet */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      flash('Link copied');
    } catch (e) {
      flash(url);
    }
  }

  function flash(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(flash.t);
    flash.t = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function go(step) {
    const i = index + step;
    if (i < 0 || i >= photos.length) return;
    index = i;
    show();
  }

  function open(list, i) {
    if (!el) build();
    photos = list;
    index = i;
    lastFocus = document.activeElement;
    show();
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
    el.querySelector('.lb-close').focus();
  }

  function close() {
    el.classList.remove('open');
    document.body.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  }

  // Pages register their photo list so a #photo= link can open it
  function register(list) { registered.push(list); }

  function openFromHash() {
    const m = location.hash.match(/^#photo=([\w-]+)/);
    if (!m) return false;
    for (const list of registered) {
      const i = list.findIndex(p => photoId(p) === m[1]);
      if (i >= 0) { open(list, i); return true; }
    }
    const p = findPhoto(m[1]); // not on this page's grid: show it alone
    if (p) { open([p], 0); return true; }
    return false;
  }

  return { open, register, openFromHash };
})();

/* ---------------- Page start ---------------- */

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      document.querySelector('.site-header').classList.toggle('menu-open', open);
    });
  }
});

window.addEventListener('load', () => {
  initOverlayHeader();
  if (document.body.dataset.page !== 'map') Lightbox.openFromHash();
});
