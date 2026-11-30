/* =====================================================
   MAP.JS — the map page
   One bubble per group, and the grouping depends on zoom:
     zoomed out   → one bubble per country
     middle       → US: one bubble per state
                    elsewhere: one bubble per place
     zoomed in    → one bubble per place ("Brooklyn, New York")
   Clicking a bubble opens a viewer that cycles through every
   photo in that group, shown in full (never cropped).
   Links:  map.html?collection=<id>   only that collection
           map.html#photo=<id>        opens one photo
   ===================================================== */

// Zoom levels where the grouping changes. Raise a number to keep
// the coarser grouping longer as you zoom in.
const COUNTRY_UNTIL = 3.75;  // at or below: countries
const STATE_UNTIL = 5.75;    // at or below (US only): states
const BUBBLE_GAP = 54;       // px kept between bubbles so they never overlap

const WORLD = [[-85.05, -180], [85.05, 180]];

function levelFor(p, zoom) {
  if (zoom <= COUNTRY_UNTIL) return 'country';
  if (p.country === US && zoom <= STATE_UNTIL && p.region) return 'state';
  return 'place';
}

function groupOf(p, level) {
  if (level === 'country') return { key: `c|${p.country}`, name: p.country || 'Unknown' };
  if (level === 'state') return { key: `s|${p.region}`, name: p.region };
  const name = captionOf(p) || p.country || 'Unknown';
  return { key: `p|${name}`, name };
}

function initMap() {
  const params = new URLSearchParams(location.search);
  const onlyCollection = params.get('collection');
  const coll = onlyCollection && findCollection(onlyCollection);
  const placed = photos.filter(p =>
    typeof p.lat === 'number' && typeof p.lng === 'number' && (!coll || p.collection === coll.id));

  const map = L.map('map', {
    zoomControl: false,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 110,
    worldCopyJump: false,
    maxBounds: WORLD,
    maxBoundsViscosity: 1
  });
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  map.attributionControl.setPrefix(false);

  // OpenStreetMap tiles: free, no key. Grayed out in style.css.
  // noWrap + the bounds above = the world is shown exactly once.
  // OpenStreetMap refuses tiles to pages opened straight from a
  // computer (file://), so a local preview shows a note instead of
  // a wall of "Access blocked" tiles. The published site is fine.
  if (location.protocol === 'file:') {
    const note = document.createElement('p');
    note.className = 'map-local-note';
    note.textContent = 'Map background only loads on the published site. The photo pins still work here.';
    document.getElementById('map').appendChild(note);
  } else {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
      noWrap: true,
      bounds: WORLD
    }).addTo(map);
  }

  // Furthest you can zoom out = the whole world, once, across the width
  const fitMinZoom = () => map.setMinZoom(Math.ceil(Math.log2(map.getSize().x / 256) * 4) / 4);
  fitMinZoom();
  map.on('resize', fitMinZoom);

  // Collection filter chip (only when arriving from a collection)
  const chips = document.getElementById('map-filters');
  if (coll) {
    chips.innerHTML = `<a class="chip is-on" href="map.html" aria-label="Show all photos">${escapeHTML(coll.title)} <span aria-hidden="true">&times;</span></a>`;
  } else {
    chips.remove();
  }

  const layer = L.layerGroup().addTo(map);
  let groups = [];

  function draw() {
    const zoom = map.getZoom();
    const byKey = new Map();
    placed.forEach(p => {
      const g = groupOf(p, levelFor(p, zoom));
      if (!byKey.has(g.key)) byKey.set(g.key, { ...g, photos: [] });
      byKey.get(g.key).photos.push(p);
    });
    groups = [...byKey.values()];

    // Position: middle of the group's photos, then nudged apart
    const pts = groups.map(g => {
      const lat = g.photos.reduce((s, p) => s + p.lat, 0) / g.photos.length;
      const lng = g.photos.reduce((s, p) => s + p.lng, 0) / g.photos.length;
      return map.project([lat, lng], zoom);
    });
    for (let pass = 0; pass < 40; pass++) {
      let moved = false;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[j].x - pts[i].x;
          const dy = pts[j].y - pts[i].y;
          const dist = Math.hypot(dx, dy);
          if (dist >= BUBBLE_GAP) continue;
          const ux = dist ? dx / dist : 1;
          const uy = dist ? dy / dist : 0;
          const push = (BUBBLE_GAP - dist) / 2;
          pts[i] = L.point(pts[i].x - ux * push, pts[i].y - uy * push);
          pts[j] = L.point(pts[j].x + ux * push, pts[j].y + uy * push);
          moved = true;
        }
      }
      if (!moved) break;
    }

    layer.clearLayers();
    groups.forEach((g, i) => {
      g.marker = L.marker(map.unproject(pts[i], zoom), {
        icon: bubbleIcon(g),
        title: g.name,
        keyboard: true,
        riseOnHover: true
      });
      g.marker.bindTooltip(`${escapeHTML(g.name)}`, { direction: 'bottom', offset: [0, 24], className: 'bubble-label' });
      g.marker.on('click', () => openViewer(g, 0));
      layer.addLayer(g.marker);
    });
  }

  // The viewer is a fixed panel (top-right on computers, bottom sheet
  // on phones) so it never gets cut off at the edge of the map.
  const panel = document.getElementById('map-viewer');
  let activeMarker = null;

  function closeViewer() {
    panel.hidden = true;
    panel.innerHTML = '';
    if (activeMarker && activeMarker.getElement()) activeMarker.getElement().classList.remove('is-active');
    activeMarker = null;
  }

  function openViewer(g, start) {
    closeViewer();
    panel.appendChild(viewer(g.name, g.photos, start, closeViewer));
    panel.hidden = false;
    activeMarker = g.marker;
    if (g.marker.getElement()) g.marker.getElement().classList.add('is-active');
  }

  map.on('click', closeViewer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !Lightbox.isOpen()) closeViewer(); });

  // Groups change with zoom, so redraw and close the viewer
  map.on('zoomend', () => { closeViewer(); draw(); });

  // Starting view
  const startBounds = placed.length
    ? L.latLngBounds(placed.map(p => [p.lat, p.lng])).pad(0.25)
    : L.latLngBounds(WORLD);
  map.fitBounds(startBounds, { maxZoom: 3.5 });
  if (map.getZoom() < map.getMinZoom()) map.setZoom(map.getMinZoom());
  draw();

  // #photo=<id>: zoom to its place and open that photo there
  const hash = location.hash.match(/^#photo=([\w-]+)/);
  const target = hash && placed.find(p => p.id === hash[1]);
  if (target) {
    map.setView([target.lat, target.lng], 7, { animate: false });
    draw();
    const g = groups.find(gr => gr.photos.includes(target));
    if (g) openViewer(g, g.photos.indexOf(target));
  }
}

function bubbleIcon(g) {
  const p = g.photos[0];
  return L.divIcon({
    className: '',
    html: `<div class="pin" style="background-color:${p.tone || '#999'}">
             <img src="${sizedSrc(p, 1200)}" alt="">
             ${g.photos.length > 1 ? `<span class="pin-count">${g.photos.length}</span>` : ''}
           </div>`,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
    popupAnchor: [0, -26]
  });
}

// The bubble's viewer: whole photos, arrows/swipe to cycle,
// click the photo for full screen.
function viewer(name, list, start, onClose) {
  let i = start || 0;
  const wrap = document.createElement('div');
  wrap.className = 'viewer';
  wrap.innerHTML = `
    <button class="viewer-close" type="button" aria-label="Close">&times;</button>
    <p class="viewer-title">${escapeHTML(name)}${list.length > 1 ? ` <span>${list.length} photos</span>` : ''}</p>
    <div class="viewer-stage">
      <button class="viewer-photo" type="button" aria-label="Open full screen"><img alt=""></button>
      ${list.length > 1 ? `
      <button class="viewer-nav viewer-prev" type="button" aria-label="Previous photo">&#8249;</button>
      <button class="viewer-nav viewer-next" type="button" aria-label="Next photo">&#8250;</button>` : ''}
    </div>
    <p class="viewer-caption"></p>`;

  const img = wrap.querySelector('img');
  const cap = wrap.querySelector('.viewer-caption');
  img.addEventListener('load', () => img.classList.add('loaded'));

  function show() {
    const p = list[i];
    img.classList.remove('loaded');
    setImage(img, p, 340);
    img.alt = captionOf(p);
    if (img.complete && img.naturalWidth) img.classList.add('loaded');
    // Only repeat the place when it adds something to the title
    cap.textContent = captionOf(p) !== name ? captionOf(p) : '';
    if (list[i + 1]) new Image().src = sizedSrc(list[i + 1], 1200);
  }
  const go = step => { i = (i + step + list.length) % list.length; show(); };

  wrap.querySelector('.viewer-close').addEventListener('click', onClose);
  wrap.querySelector('.viewer-photo').addEventListener('click', () => Lightbox.open(list, i));
  if (list.length > 1) {
    wrap.querySelector('.viewer-prev').addEventListener('click', e => { e.stopPropagation(); go(-1); });
    wrap.querySelector('.viewer-next').addEventListener('click', e => { e.stopPropagation(); go(1); });
    let startX = null;
    const stage = wrap.querySelector('.viewer-stage');
    stage.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      startX = null;
    });
    wrap.tabIndex = -1;
    wrap.addEventListener('keydown', e => {
      if (Lightbox.isOpen()) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });
    setTimeout(() => wrap.focus({ preventScroll: true }), 50);
  }
  show();
  return wrap;
}

window.addEventListener('load', initMap);
