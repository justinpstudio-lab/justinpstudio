# Justin P — site

Static site for justinpstudio.com. No build step: open `index.html` in a browser to preview, or push to GitHub Pages to publish.

## Pages

| Page | What it shows |
|---|---|
| `index.html` | Rotating full-screen hero → series cards → masonry grid of "home" photos |
| `series.html` | All series. `series.html?s=iceland-2026` shows one trip |
| `landscapes.html`, `cityscapes.html` | Masonry grids |
| `map.html` | Every photo with a location, pinned. `?series=iceland-2026` zooms to a trip |
| `contact.html` | Full-screen photo with contact details |

## Adding photos (the normal workflow)

1. Export JPEGs from Lightroom as usual, any size.
2. Rename them to something short ("puffin.jpg"); the name becomes the photo's link.
3. Put them in `incoming/`.
4. Run, from this folder:
   ```
   pip install pillow          # first time only
   python tools/add_photos.py --series iceland-2026 --pages home,landscapes
   ```
   Both flags are optional and apply to the whole batch.
5. Open `data/photos.js`, search for `NEW`, and fill in each caption (and `lat`/`lng` if the camera had no GPS).
6. Commit and push.

The script makes a 2500px copy and a 1000px thumbnail of each photo, strips all metadata (including GPS) from them, and fills in size, date, average color and rounded GPS (if present) automatically. Your originals in `incoming/` aren't touched.

## Editing things by hand

All content lives in `data/photos.js`:

- **A photo**: `{ id, src, w, h, tone, caption, series, pages, lat, lng, date }`.
  - `caption: ""` shows no caption.
  - `pages` sets where it appears: `"home"`, `"landscapes"`, `"cityscapes"`.
  - `lat`/`lng: null` keeps it off the map.
- **A series**: add to `seriesList` with an `id`, `title`, `when`, `intro`, and a `cover` (a photo id). Then give photos that `series`.
- **The hero**: `heroPhotos` lists the photo ids that rotate on Home. Wide photos work best there.

## Shareable links

Opening any photo updates the address bar to `…#photo=<id>`, and the Share button copies that link (or opens the share sheet on phones). Visiting the link opens that photo directly. `map.html#photo=<id>` opens it on the map.

## Design rules (css/style.css)

- `--page-x` is the outer margin and `--gap` is the space between photos. Every page uses both, so change them there.
- Captions: overlay on hover with a mouse, under the photo on touch screens. Same style in the grid, map and lightbox.
- Nothing is cropped in the grids: each photo keeps its own proportions. Series covers are the one exception; they're cropped to 4:5 cards.
- Fonts: Archivo (logo, series titles) and Karla (everything else).

## Still to do

- Replace the old Squarespace-hosted photos (`homePhotos`, `landscapePhotos`, `cityscapePhotos`); they stop loading when the Squarespace plan ends.
- Exact captions and coordinates for the entries marked `CHECK`.
