# Handoff: justinpstudio.com rebuild

Read this first. It holds every decision made so far and what to do next. `README.md` explains how the code works.

## Where things stand (Nov 29, 2026)

- The site is a hand-coded static site, replacing Squarespace. Repo: `justinpstudio-lab/justinpstudio` on GitHub, published with GitHub Pages at https://justinpstudio-lab.github.io/justinpstudio/
- Justin works on **Windows**: Lightroom Classic, GitHub Desktop, `py` for Python. The local repo is `Documents\GitHub\justinpstudio`.
- **The new batch is processed and every location is confirmed (Nov 29):** 60 photos (54 Home, 6 Studies in Monochrome) are in `images/` and `data/photos.js`, all on the map. **Ready to push** once Justin has previewed it.

## Domain move (deadline Dec 15)

- justinpstudio.com is registered with Squarespace and renews **Dec 15, 2026**; the Squarespace plan renews **Dec 30**.
- Being transferred to **Namecheap** ($12.28). The domain lock is off and the auth code was requested Nov 29; the code email hadn't arrived yet at that point.
- DNS today runs on Squarespace's nameservers (nsone.net + squarespacedns.com), so the old site will likely go offline when the transfer completes.
- **On transfer day:** in Namecheap, set Nameservers to BasicDNS. In Advanced DNS, delete the parking records and add:
  - A `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
  - CNAME `www` → `justinpstudio-lab.github.io.`
  - Then in GitHub repo Settings → Pages, set Custom domain to `justinpstudio.com`, tick Enforce HTTPS once it's offered, and turn Namecheap's domain lock back on.
- **Don't** fill in GitHub's Custom domain box before the transfer completes.
- Cancel Squarespace only after the live domain shows the new site, and before Dec 30.

## Decisions made

- **Structure:** Home · Collections · Map · Contact. Landscapes, Cityscapes and the old trip "series" are gone; the old /landscapes and /cityscapes links redirect to Collections.
- **Home** shows photos from the `main` export folder. **Collections** come from any other folder; the first is "Studies in Monochrome" (id `studies-in-monochrome`, 6 black-and-white photos; renamed from "Scenes from Monochrome" Nov 30, briefly "Textures in Monochrome". Its export folder should be `incoming/studies in monochrome/`), and more collections and photos get added over time.
- **Collection photos appear only in their collection**, not on Home. Every photo with a location (Home or collection) appears on the map.
- **The new batch replaces everything.** None of the old Squarespace photos or the earlier 14 are kept.
- **Captions are location only:** "Place, Country". US photos use the full state name: "Brooklyn, New York", not "NY".
- **Home slideshow:** Justin's pick, in order: Brooklyn/Midtown, Stokksnes, Corfu, Selfoss (`heroPhotos`). Slideshow photos don't repeat in the Home grid. Home has no Collections section (the menu dropdown covers it).
- **Tab icon and 404 page added (Nov 30).** Link-preview (og:) tags were added and then removed at Justin's request; don't re-add them. `images/share.jpg` is unused (Justin can delete it). The map tiles were already grayscale (style.css).
- **Content Credentials:** every image the chat writes to Justin's disk via the device bridge gets an Anthropic C2PA tag (APP11, ~5.7KB; pixels untouched). He was told; running `tools/add_photos.py` locally avoids it.
- **Grids are justified rows** (Nov 30, replaced the 4-column masonry, whose ragged bottom Justin disliked): exact list order, same height per row, no cropping, flush bottom.
- **Photos can be switched off** (`hidden: true`, set with Hide/Show in `tools/arrange.html`): kept in the folder, not shown anywhere on the site. Filtered once at the top of `js/site.js`; `findAnyPhoto` (Contact background) still sees them.
- **Order is Justin's, by hand**, set with `tools/arrange.html` (drag and drop with a live side-by-side preview of the real page, desktop/phone; saves to `data/photos.js`). `add_photos.py` puts new photos at the top and never reorders. Don't sort by date.
- **Quality is the top priority.** Exports are JPEG, quality 100, 4000px long edge, sRGB, All Metadata. The script publishes 1200/2400/3600px at quality 92 with 4:4:4 color (no chroma subsampling), and pages use srcset so each screen gets the sharpest size it can use.
- **Map:**
  - The world is shown exactly once: no wrap, and you can't zoom out past it.
  - Bubbles change with zoom: countries (zoomed out) → US states (middle zoom, US only) → places (zoomed in). There's one bubble per group, never separate pins for the same place.
  - Clicking a bubble opens a panel (top-right on desktop, bottom sheet on phones) that cycles through all that group's photos, always uncropped. Clicking the photo opens it full screen.
  - Clicking a country bubble does **not** zoom in.
  - Tiles come from OpenStreetMap (CARTO needs an API key now). Its "© OpenStreetMap contributors" credit is legally required, so it stays, styled small.
- **Lightbox:** no "x / N" counter. Captions sit bottom-left inside photos (on hover on desktop, always shown on phones).
- **Location data:** Justin's files have no GPS (the D7200 has none; the Sony A7V needs Creators' App pairing). His Lightroom is old and buggy, so he's **not** tagging locations in Lightroom for this batch.

## Next step: preview, then publish

Done Nov 29:
- Every photo has a location Justin confirmed. Notes: "Pyrenees, Spain" (2 photos he couldn't place, given one shared pin); "Snæfellsnes" for the road photo DSC00689 (Justin suggested Mývatn, but it was shot 70 min after Stykkishólmur, so it can't be; he can switch it); the whale is labeled Borgarfjörður Eystri (Justin's call: either it or Stokksnes); McGoldrick Park is captioned "Brooklyn, New York" to share Brooklyn's map bubble.
- (Nov 30) Order is now by hand via `tools/arrange.html`; the starting order is newest-first. The local preview (file://) shows a note on the map instead of tiles, because OpenStreetMap blocks tiles without a referrer. Confirm the map background loads on the live site after the first push.
- "Collections" in the menu is now a hover dropdown of collections (phone menu: listed under it), built automatically from `data/photos.js`.
- Contact background = the windmills (`dsc-5345`); its text moved up into the sky so it doesn't cover the horizon.
- Collection `intro` left empty (Justin didn't want one for now).
- Camera clocks are on New York time, so EXIF times are off by the local offset (+13h China, +4h Iceland).

Remaining:
1. Justin previews `index.html`, `collections.html`, `map.html`, `contact.html` locally (the map needs internet), then commits and pushes in GitHub Desktop. Or the chat pushes, if it has repo access and Justin says to.
2. After it's live, empty `incoming/` (the originals there are git-ignored).

## Open items, later

- Justin wants some map formatting tweaks (not yet specified).
- Justin sent a Kirkjufell photo (DSC00285) as a reference; it isn't on the site. Add it if he wants.
- Future batches: export straight into `incoming/<folder>`, run the script, push. Pairing the Sony with the Creators' App would make locations automatic.
