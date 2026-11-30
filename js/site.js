/* =====================================================
   SITE.JS — shared by every page
   - renderGallery(): masonry grid, fade-in on scroll
   - initHero(): rotating full-screen slideshow (Home)
   - Collections: index cards + one page per collection
   - Lightbox: keys, swipe, share link, "view on map"
   - Shareable links: any photo opens from  #photo=<id>
   Every image comes in 3 sizes (images/1200, 2400, 3600);
   the browser downloads the smallest one that's still
   sharp on the visitor's screen.
   ===================================================== */

document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const US = 'United States';
const SIZES = [1200, 2400, 3600];

/* ---------------- Photo helpers ---------------- */

function photoId(p) { return p.id; }

function findPhoto(id) { return photos.find(p => p.id === id); }

/* Live preview for tools/arrange.html: it opens this page with
   ?arrange=<photo ids>&hero=<photo ids>&y=<scroll> to show an
   unsaved order. Nothing is saved; normal visits never have these. */
(function applyArrangePreview() {
  const q = new URLSearchParams(location.search);
  if (!q.has('arrange')) return;
  const rank = new Map(q.get('arrange').split(',').map((id, i) => [id, i]));
  photos.sort((a, b) => (rank.has(a.id) ? rank.get(a.id) : 1e9) - (rank.has(b.id) ? rank.get(b.id) : 1e9));
  heroPhotos.length = 0;
  heroPhotos.push(...(q.get('hero') || '').split(',').filter(Boolean));
  const off = new Set((q.get('off') || '').split(',').filter(Boolean));
  photos.forEach(p => { p.hidden = off.has(p.id); });

  const y = Number(q.get('y')) || 0;
  if (y) document.addEventListener('DOMContentLoaded', () => setTimeout(() => window.scrollTo(0, y), 30));
  // tell the arrange page where we're scrolled, so the next refresh keeps the spot
  let t;
  window.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => window.parent.postMessage({ type: 'arrange-scroll', y: Math.round(window.scrollY) }, '*'), 120);
  }, { passive: true });
})();

/* Photos switched off (hidden: true in data/photos.js) are left out
   everywhere: Home, slideshow, collections, map, share links. The
   Contact background is the one exception, since it's picked by name. */
const allPhotos = photos.slice();
for (let i = photos.length - 1; i >= 0; i--) if (photos[i].hidden) photos.splice(i, 1);
function findAnyPhoto(id) { return allPhotos.find(p => p.id === id); }

// "Stokksnes, Iceland" / "Brooklyn, New York" / "Iceland"
function captionOf(p) {
  if (!p) return '';
  if (p.caption) return p.caption;
  const tail = p.country === US ? (p.region || 'United States') : p.country;
  return [p.place, tail].filter(Boolean).join(', ');
}

function sizedSrc(p, size) { return `images/${size}/${p.file}`; }

function widthAt(p, size) {
  return Math.round(p.w * Math.min(1, size / Math.max(p.w, p.h)));
}

function srcsetOf(p) {
  return SIZES.map(s => `${sizedSrc(p, s)} ${widthAt(p, s)}w`).join(', ');
}

function setImage(img, p, displayWidthPx) {
  img.srcset = srcsetOf(p);
  img.sizes = `${Math.max(1, Math.ceil(displayWidthPx))}px`;
  img.src = sizedSrc(p, 2400);
}

// Anything that isn't portrait: landscape or square
function isLandscape(p) { return p && p.w >= p.h; }

function homePhotoList() { return photos.filter(p => !p.collection); }

// Home slideshow: heroPhotos in that order, or (if empty) every
// Home photo that isn't portrait
function heroPhotoList() {
  const chosen = heroPhotos.length ? heroPhotos.map(findPhoto) : homePhotoList();
  return chosen.filter(isLandscape);
}

// Home grid: Home photos minus the ones already in the slideshow
function homeGridList() {
  const inHero = new Set(heroPhotoList().map(p => p.id));
  return homePhotoList().filter(p => !inHero.has(p.id));
}
function collectionPhotoList(id) { return photos.filter(p => p.collection === id); }
function findCollection(id) { return collections.find(c => c.id === id); }
function liveCollections() { return collections.filter(c => collectionPhotoList(c.id).length); }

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

function renderGallery(selector, list) {
  const gallery = typeof selector === 'string' ? document.querySelector(selector) : selector;
  if (!gallery) return;

  if (!list || list.length === 0) {
    gallery.innerHTML = '<p class="gallery-empty">No photos here yet.</p>';
    return;
  }

  const tiles = list.map((p, i) => buildTile(p, i, list));
  const observer = revealObserver();
  let currentCols = 0;

  /* Justified rows: photos run left to right in list order. In each
     row every photo has the same height and keeps its own shape (no
     cropping); each row fills the full width, the last one included.
     Row breaks are chosen so rows come out close to the height of
     n vertical photos side by side (n = data-columns, fewer on
     smaller screens). Widths come from flex-grow = aspect ratio, so
     rows stay exact as the window resizes. */
  function layout() {
    const n = columnsFor(gallery);
    if (n === currentCols) return;
    currentCols = n;
    gallery.innerHTML = '';

    const a = list.map(p => p.w / p.h);
    const width = gallery.clientWidth || window.innerWidth;
    const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
    const inner = width - (parseFloat(getComputedStyle(gallery).paddingLeft) || 0) * 2;
    const target = ((inner - (n - 1) * gap) / n) * 1.5;   // height of n 2:3 photos in a row
    const maxH = target * 1.35;                           // tallest a row may get

    // best[j] = lowest total cost for the first j photos
    const best = [0], from = [0];
    for (let j = 1; j <= a.length; j++) {
      best[j] = Infinity;
      let sum = 0;
      for (let i = j - 1; i >= 0 && j - i <= n + 2; i--) {
        sum += a[i];
        const h = (inner - (j - i - 1) * gap) / sum;
        const cost = best[i] + (h - target) ** 2 + (h > maxH ? (h - maxH) ** 2 * 4 : 0);
        if (n === 1 && j - i > 1) continue;              // phones: one photo per row
        if (cost < best[j]) { best[j] = cost; from[j] = i; }
      }
    }
    const rows = [];
    for (let j = a.length; j > 0; j = from[j]) rows.unshift([from[j], j]);

    rows.forEach(([i, j]) => {
      const row = document.createElement('div');
      row.className = 'gallery-row';
      let sum = 0;
      for (let k = i; k < j; k++) sum += a[k];
      const h = (inner - (j - i - 1) * gap) / sum;
      // a row that would be too tall (e.g. a lone vertical photo) is shrunk and centered
      if (h > maxH && n > 1) row.style.maxWidth = `${sum * maxH + (j - i - 1) * gap}px`;
      for (let k = i; k < j; k++) {
        tiles[k].style.flexGrow = a[k] * 100;  // x100: flex only fills the row if the total is ≥ 1
        tiles[k].querySelector('img').sizes = `${Math.ceil(a[k] * Math.min(h, maxH))}px`;
        row.appendChild(tiles[k]);
      }
      gallery.appendChild(row);
    });
  }

  layout();
  tiles.forEach(t => observer.observe(t));

  let timer;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(layout, 150);
  });

  Lightbox.register(list);
}

function buildTile(p, index, list) {
  const figure = document.createElement('figure');
  figure.className = 'tile';
  figure.style.setProperty('--ratio', `${p.w} / ${p.h}`);
  if (p.tone) figure.style.setProperty('--tone', p.tone);

  const caption = captionOf(p);
  const button = document.createElement('button');
  button.className = 'tile-media';
  button.type = 'button';
  button.setAttribute('aria-label', caption ? `View ${caption}` : 'View photo');

  const img = document.createElement('img');
  setImage(img, p, 400);
  img.alt = caption || 'Photograph by Justin P';
  img.loading = 'lazy';
  img.decoding = 'async';
  if (img.complete && img.naturalWidth) img.classList.add('loaded');
  else img.addEventListener('load', () => img.classList.add('loaded'));

  button.appendChild(img);
  button.addEventListener('click', () => Lightbox.open(list, index));
  figure.appendChild(button);

  if (caption) {
    const cap = document.createElement('figcaption');
    cap.className = 'tile-caption';
    cap.textContent = caption;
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

/* ---------------- Rotating hero (Home) ----------------
   Never portrait photos. Photos come from heroPhotoList(). */

function initHero(selector, interval = 6500) {
  const hero = document.querySelector(selector);
  if (!hero) return;
  const list = heroPhotoList();
  if (!list.length) {
    hero.remove();
    document.body.classList.remove('header-overlay');
    return;
  }

  hero.innerHTML = list.map((p, i) => `
    <div class="hero-slide${i === 0 ? ' is-active' : ''}" style="background-color:${p.tone || '#333'}">
      <img alt="${escapeHTML(captionOf(p))}" ${i === 0 ? '' : 'loading="lazy"'}>
    </div>`).join('') + `
    <div class="hero-meta">
      <p class="hero-caption">${escapeHTML(captionOf(list[0]))}</p>
      <div class="hero-dots" role="tablist" aria-label="Featured photos">
        ${list.map((p, i) => `<button type="button" role="tab" aria-label="${escapeHTML(captionOf(p) || 'Photo ' + (i + 1))}" aria-selected="${i === 0}"></button>`).join('')}
      </div>
    </div>
    <a class="hero-scroll" href="#work" aria-label="Scroll to photos">&#8595;</a>`;

  const slides = hero.querySelectorAll('.hero-slide');
  const fitWidth = p => Math.max(window.innerWidth, window.innerHeight * (p.w / p.h));
  slides.forEach((s, i) => setImage(s.querySelector('img'), list[i], fitWidth(list[i])));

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
    caption.textContent = captionOf(list[current]);
  }

  function start() {
    if (prefersReducedMotion || slides.length < 2) return;
    clearInterval(timer);
    timer = setInterval(() => show(current + 1), interval);
  }

  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
  slides.forEach((s, i) => s.addEventListener('click', () => Lightbox.open(list, i)));
  Lightbox.register(list);  // so #photo= links to slideshow photos still open
  document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : start()));
  start();
}

/* ---------------- Header over full-bleed images ---------------- */

function initOverlayHeader() {
  if (!document.body.classList.contains('header-overlay')) return;
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.6);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------------- Collections ---------------- */

function coverOf(c) {
  return (c.cover && findPhoto(c.cover)) || collectionPhotoList(c.id)[0];
}

function collectionCard(c) {
  const cover = coverOf(c);
  const count = collectionPhotoList(c.id).length;
  const card = document.createElement('a');
  card.className = 'collection-card';
  card.href = `collections.html?c=${encodeURIComponent(c.id)}`;
  card.innerHTML = `
    <div class="collection-cover" style="background-color:${cover && cover.tone ? cover.tone : '#ddd'}">
      ${cover ? '<img alt="" loading="lazy">' : ''}
    </div>
    <h3 class="collection-title">${escapeHTML(c.title)}</h3>
    <p class="collection-meta">${count} photo${count === 1 ? '' : 's'}</p>`;
  const img = card.querySelector('img');
  if (img) {
    setImage(img, cover, 480);
    img.addEventListener('load', () => img.classList.add('loaded'));
  }
  return card;
}

// Fills a grid with collection cards. Returns how many there were.
function renderCollectionCards(selector) {
  const el = document.querySelector(selector);
  if (!el) return 0;
  const list = liveCollections();
  el.innerHTML = '';
  const obs = revealObserver();
  list.forEach(c => {
    const card = collectionCard(c);
    el.appendChild(card);
    obs.observe(card);
  });
  return list.length;
}

// collections.html?c=<id> shows one collection; no id lists them all
function renderCollectionsPage() {
  const id = new URLSearchParams(location.search).get('c');
  const c = id && findCollection(id);
  const indexView = document.getElementById('collection-index');
  const detailView = document.getElementById('collection-detail');

  if (!c) {
    detailView.hidden = true;
    if (!renderCollectionCards('#collection-grid')) {
      document.getElementById('collection-grid').innerHTML = '<p class="gallery-empty">No collections yet.</p>';
    }
    return;
  }

  indexView.hidden = true;
  document.body.classList.add('header-overlay');
  document.title = `${c.title} — Justin P`;
  const list = collectionPhotoList(c.id);
  const cover = coverOf(c);
  const live = liveCollections();
  const i = live.indexOf(c);
  const prev = live[i - 1];
  const next = live[i + 1];
  const onMap = list.some(p => typeof p.lat === 'number');

  const hero = detailView.querySelector('.collection-hero');
  hero.innerHTML = `
    ${cover ? '<img alt="">' : ''}
    <div class="collection-hero-text">
      <p class="eyebrow">Collection · ${list.length} photo${list.length === 1 ? '' : 's'}</p>
      <h1>${escapeHTML(c.title)}</h1>
      ${c.intro ? `<p class="collection-intro">${escapeHTML(c.intro)}</p>` : ''}
      ${onMap ? `<a class="text-link" href="map.html?collection=${encodeURIComponent(c.id)}">See on the map</a>` : ''}
    </div>`;
  if (cover) {
    hero.style.backgroundColor = cover.tone || '#333';
    setImage(hero.querySelector('img'), cover, Math.max(window.innerWidth, window.innerHeight * 0.78 * cover.w / cover.h));
  }

  renderGallery('#gallery', list);

  detailView.querySelector('.collection-pager').innerHTML = `
    ${prev ? `<a href="collections.html?c=${prev.id}"><span>Previous</span>${escapeHTML(prev.title)}</a>` : '<span></span>'}
    <a href="collections.html"><span>All collections</span>Index</a>
    ${next ? `<a href="collections.html?c=${next.id}"><span>Next</span>${escapeHTML(next.title)}</a>` : '<span></span>'}`;
}

/* ---------------- Lightbox ---------------- */

const Lightbox = (() => {
  let el, img, caption, prev, next, mapLink, collectionLink, shareBtn, toast;
  let list = [];
  let index = 0;
  let lastFocus = null;
  const registered = [];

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
        <a class="lb-collection" href="#"></a>
        <a class="lb-map" href="#">View on map</a>
        <button class="lb-share" type="button">Share</button>
      </div>
      <p class="lb-toast" role="status" aria-live="polite"></p>`;
    document.body.appendChild(el);

    img = el.querySelector('.lb-img');
    caption = el.querySelector('.lb-caption');
    prev = el.querySelector('.lb-prev');
    next = el.querySelector('.lb-next');
    mapLink = el.querySelector('.lb-map');
    collectionLink = el.querySelector('.lb-collection');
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

  function show() {
    const p = list[index];
    img.classList.remove('loaded');
    // Pick the size that fills the screen sharply
    const maxW = Math.min(window.innerWidth - 24, (window.innerHeight - 150) * p.w / p.h);
    setImage(img, p, maxW);
    img.alt = captionOf(p) || 'Photograph by Justin P';
    if (img.complete && img.naturalWidth) img.classList.add('loaded');
    caption.textContent = captionOf(p);
    // Arrows loop: after the last photo comes the first again
    prev.hidden = next.hidden = list.length < 2;

    const hasPlace = typeof p.lat === 'number' && typeof p.lng === 'number';
    mapLink.hidden = !hasPlace || document.body.dataset.page === 'map';
    mapLink.href = `map.html#photo=${p.id}`;

    const c = p.collection && findCollection(p.collection);
    const onThatCollection = new URLSearchParams(location.search).get('c') === p.collection;
    collectionLink.hidden = !c || onThatCollection;
    if (c) {
      collectionLink.href = `collections.html?c=${c.id}`;
      collectionLink.textContent = c.title;
    }

    history.replaceState(null, '', `#photo=${p.id}`);
    [index - 1, index + 1].map(i => (i + list.length) % list.length).forEach(i => {
      if (i === index || !list[i]) return;
      const pre = new Image();
      pre.sizes = img.sizes;
      pre.srcset = srcsetOf(list[i]);
    });
  }

  async function share() {
    const p = list[index];
    const url = `${location.origin}${location.pathname}${location.search}#photo=${p.id}`;
    const title = captionOf(p) ? `${captionOf(p)} — Justin P` : 'Justin P';
    if (navigator.share && window.matchMedia('(hover: none)').matches) {
      try { await navigator.share({ title, url }); } catch (e) { /* share sheet closed */ }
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
    if (list.length < 2) return;
    index = (index + step + list.length) % list.length;  // wraps around both ways
    show();
  }

  function open(newList, i) {
    if (!el) build();
    list = newList;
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

  function isOpen() { return !!el && el.classList.contains('open'); }

  // Pages register their photo list so a #photo= link opens within it
  function register(newList) { registered.push(newList); }

  function openFromHash() {
    const m = location.hash.match(/^#photo=([\w-]+)/);
    if (!m) return false;
    for (const l of registered) {
      const i = l.findIndex(p => p.id === m[1]);
      if (i >= 0) { open(l, i); return true; }
    }
    const p = findPhoto(m[1]);
    if (p) { open([p], 0); return true; }
    return false;
  }

  return { open, register, openFromHash, isOpen };
})();

/* ---------------- Page start ---------------- */

/* Collections dropdown: built from data/photos.js, so a new
   collection shows up in the menu automatically. Desktop: opens
   on hover. Phone menu: collections are listed under "Collections". */
function initCollectionsMenu() {
  const link = document.querySelector('.site-nav a[href="collections.html"]');
  if (!link || typeof collections === 'undefined') return;
  const live = liveCollections();
  if (!live.length) return;

  const item = document.createElement('div');
  item.className = 'nav-item has-menu';
  link.replaceWith(item);
  item.appendChild(link);
  link.setAttribute('aria-haspopup', 'true');

  const current = new URLSearchParams(location.search).get('c');
  const menu = document.createElement('div');
  menu.className = 'nav-menu';
  menu.innerHTML = live.map(c =>
    `<a href="collections.html?c=${encodeURIComponent(c.id)}"${c.id === current ? ' aria-current="page"' : ''}>${escapeHTML(c.title)}</a>`
  ).join('');
  item.appendChild(menu);

  // Underline "Collections" on any collections page, including a single collection
  if (document.body.dataset.page === 'collections') link.setAttribute('aria-current', 'page');
}

document.addEventListener('DOMContentLoaded', () => {
  initCollectionsMenu();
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
