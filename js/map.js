/* =====================================================
   MAP.JS — the map page
   Pins come straight from data/photos.js: any photo with
   lat/lng shows up. Photos at the same spot share one pin;
   nearby pins merge into a numbered cluster when zoomed out.
   Links:  map.html?series=iceland-2026   zooms to a trip
           map.html#photo=puffin          opens one photo
   ===================================================== */

function initMap() {
  const placed = allPhotos().filter(p => typeof p.lat === 'number' && typeof p.lng === 'number');

  const map = L.map('map', {
    zoomControl: false,
    worldCopyJump: true,
    minZoom: 2,
    maxBounds: [[-85, -Infinity], [85, Infinity]]
  });
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  // Drop the optional "Leaflet" credit; the OpenStreetMap one below is
  // required by their license, so it stays (styled small in style.css).
  map.attributionControl.setPrefix(false);

  // OpenStreetMap tiles: free, no account or key needed. They're
  // grayed out in css/style.css (.leaflet-tile-pane) to match the site.
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18
  }).addTo(map);

  // One pin per spot (same caption + nearly the same coordinates)
  const spots = new Map();
  placed.forEach(p => {
    const key = `${p.caption}|${p.lat.toFixed(2)}|${p.lng.toFixed(2)}`;
    if (!spots.has(key)) spots.set(key, { lat: p.lat, lng: p.lng, caption: p.caption, photos: [] });
    spots.get(key).photos.push(p);
  });

  const clusters = L.markerClusterGroup({
    showCoverageOnHover: false,
    maxClusterRadius: 48,
    spiderfyDistanceMultiplier: 1.6,
    iconCreateFunction: cluster => {
      const photos = cluster.getAllChildMarkers().flatMap(m => m.options.photos);
      return pinIcon(photos[0], photos.length, true);
    }
  });

  const markerFor = {};
  spots.forEach(spot => {
    const marker = L.marker([spot.lat, spot.lng], {
      icon: pinIcon(spot.photos[0], spot.photos.length, false),
      photos: spot.photos,
      title: spot.caption || ''
    });
    marker.bindPopup(() => popupFor(spot), { maxWidth: 300, minWidth: 260, className: 'photo-popup', closeButton: true });
    spot.photos.forEach(p => { markerFor[photoId(p)] = marker; });
    clusters.addLayer(marker);
  });
  map.addLayer(clusters);

  // Filter chips: All + one per series
  const chips = document.getElementById('map-filters');
  const bySeries = id => (id ? placed.filter(p => p.series === id) : placed);
  const fit = list => {
    if (!list.length) return;
    const bounds = L.latLngBounds(list.map(p => [p.lat, p.lng]));
    map.flyToBounds(bounds.pad(0.25), { maxZoom: 9, duration: prefersReducedMotion ? 0 : 1.2 });
  };
  const options = [{ id: '', title: 'All' }].concat(seriesList.filter(s => bySeries(s.id).length));
  chips.innerHTML = options.map(s => `<button type="button" data-series="${s.id}">${escapeHTML(s.title)}</button>`).join('');
  const setActive = id => chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.series === id)));
  chips.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    setActive(b.dataset.series);
    fit(bySeries(b.dataset.series));
    history.replaceState(null, '', b.dataset.series ? `?series=${b.dataset.series}` : location.pathname);
  });

  // Starting view: a series, a single photo, or everything
  const startSeries = new URLSearchParams(location.search).get('series') || '';
  const hash = location.hash.match(/^#photo=([\w-]+)/);
  setActive(startSeries);
  const startList = bySeries(startSeries);
  map.fitBounds(L.latLngBounds((startList.length ? startList : placed).map(p => [p.lat, p.lng])).pad(0.2), { maxZoom: 9 });

  if (hash && markerFor[hash[1]]) {
    const marker = markerFor[hash[1]];
    clusters.zoomToShowLayer(marker, () => {
      marker.openPopup();
      const p = findPhoto(hash[1]);
      const list = marker.options.photos;
      Lightbox.open(list, Math.max(0, list.indexOf(p)));
    });
  }
}

function pinIcon(photo, count, isCluster) {
  return L.divIcon({
    className: '',
    html: `<div class="pin${isCluster ? ' pin-cluster' : ''}" style="background-color:${photo.tone || '#999'}">
             <img src="${thumbOf(photo)}" alt="">
             ${count > 1 ? `<span class="pin-count">${count}</span>` : ''}
           </div>`,
    iconSize: isCluster ? [56, 56] : [46, 46],
    iconAnchor: isCluster ? [28, 28] : [23, 23],
    popupAnchor: [0, -26]
  });
}

function popupFor(spot) {
  const wrap = document.createElement('div');
  wrap.className = 'popup';
  const s = spot.photos[0].series && findSeries(spot.photos[0].series);
  wrap.innerHTML = `
    <p class="popup-title">${escapeHTML(spot.caption || 'Untitled')}</p>
    <div class="popup-grid${spot.photos.length === 1 ? ' single' : ''}">
      ${spot.photos.map((p, i) => `
        <button type="button" data-i="${i}" style="background-color:${p.tone || '#ddd'}" aria-label="Open photo ${i + 1}">
          <img src="${thumbOf(p)}" alt="">
        </button>`).join('')}
    </div>
    ${s ? `<a class="popup-link" href="series.html?s=${s.id}">${escapeHTML(s.title)} series &rarr;</a>` : ''}`;
  wrap.querySelectorAll('button').forEach(b =>
    b.addEventListener('click', () => Lightbox.open(spot.photos, Number(b.dataset.i))));
  return wrap;
}

window.addEventListener('load', initMap);
