# Justin P — site

Static site for justinpstudio.com, hosted on GitHub Pages. No build step: double-click `index.html` to preview locally, push to publish.

## Pages

| Page | What it shows |
|---|---|
| `index.html` | Slideshow (`heroPhotos`) → grid of the other Home photos. Slideshow photos don't repeat in the grid. No collections section: the menu's Collections dropdown covers it |
| `collections.html` | All collections. `collections.html?c=<id>` shows one. Every page's "Collections" menu item opens a dropdown of collections on hover (listed under it in the phone menu); it's built from `data/photos.js`, so new collections appear automatically |
| `map.html` | Every photo with a location (opened straight from disk, the map background doesn't load, since OpenStreetMap refuses file:// pages; the published site is fine). Bubbles group by country → US state → place as you zoom; click one to cycle through its photos. `?collection=<id>` shows one collection |
| `contact.html` | Full-screen photo with contact details |
| `landscapes.html`, `cityscapes.html` | Redirect old Squarespace links to Collections |

## Adding photos

1. Export from Lightroom: JPEG, quality 100, long edge 4000px, sRGB, All Metadata, location info kept.
2. Put the files in a folder inside `incoming/`:
   - `incoming/main/` for the Home page
   - `incoming/<Collection Name>/` for a collection (a new name creates a new collection)
3. Run from this folder: `py tools/add_photos.py` (first time: `py -m pip install pillow`)
4. If it lists anything as missing, open `data/photos.js`, search for `TODO`, and fill in `place`, `country` (plus `region` for US states) and `lat`/`lng`.
5. New photos land at the top of Home (or their collection). To move them, use `tools/arrange.html` (see below).
6. Commit and push.

The script saves each photo at 1200, 2400 and 3600px (quality 92, full color detail), strips all metadata from the published copies, and reads date, GPS and Lightroom's location fields automatically.

## Editing by hand (data/photos.js)

- **A photo**: `place`, `region` (US state), `country` build the caption ("Stokksnes, Iceland", "Brooklyn, New York"). `collection: null` means Home.
- **A collection**: `title`, `intro` (optional one-liner), `cover` (a photo id, or null for its first photo). Collections with no photos stay hidden.
- **Hero**: `heroPhotos` lists photo ids for the Home slideshow, in order. Leave it empty to use every Home photo that isn't portrait. Portrait photos are never used there. Slideshow photos are left out of the Home grid.
- **Order**: photos show in the order they're listed. `tools/add_photos.py` adds new photos at the top and never reorders existing ones.

## Icons, 404

- No link-preview (og:) tags: Justin removed them Nov 30. Shared links show as plain links.
- Tab icon: `favicon.ico`, `images/icons/favicon-32.png`, `images/icons/apple-touch-icon.png` ("JP" in Archivo Black, white on black).
- `404.html` is GitHub Pages' "page not found" page. It sets its own root folder (`/justinpstudio/` on github.io, `/` on a custom domain) so its links work from any broken address, and shows a random horizontal Home photo, dimmed.

## Reordering (tools/arrange.html)

Double-click `tools/arrange.html` (Chrome or Edge). Drag thumbnails to reorder the Slideshow, the Home grid and each collection; horizontal photos can move between Slideshow and Home. A live preview on the right shows the real Home or collection page (desktop or phone size) with the unsaved order; it opens the page with `?arrange=…&hero=…`, which `js/site.js` reads only for this preview. Each photo has a "Top" button to jump it to the front. **Hide/Show** switches a photo off without deleting it: it gets `hidden: true` in `data/photos.js` and is left out of Home, the slideshow, collections, the map and share links (the Contact background still works if its photo is hidden). The image files stay in `images/` and are still published, so hidden ≠ private. Click **Save** and pick `data/photos.js`: it rewrites only the order of the photo lines and the `heroPhotos` line, after checking the file matches. Firefox/Safari can't save files directly, so there it downloads a new `photos.js` to move into `data/`. Drag library: SortableJS 1.15.7 (MIT), bundled in `tools/vendor/` so it works offline.

## Map grouping (js/map.js)

`COUNTRY_UNTIL` and `STATE_UNTIL` set the zoom levels where bubbles switch from countries to states/places. The map never repeats horizontally, and you can't zoom out past one full world.

## Design rules (css/style.css)

- `--page-x` is the outer margin and `--gap` is the space between photos; every page uses both.
- Captions: overlay at the bottom-left of each photo (on hover with a mouse, always on touch screens).
- Grids are justified rows (renderGallery in js/site.js): list order, left to right; every photo in a row has the same height, rows fill the full width including the last one. `data-columns` = vertical photos per row on a laptop (Home 4, collections 3); phones show one per row.
- Photos are never cropped in grids, the lightbox or the map viewer. Collection cover cards are the one exception (cropped to 4:5).
