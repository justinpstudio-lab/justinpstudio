#!/usr/bin/env python3
"""
add_photos.py: turn a folder of exported JPEGs into site-ready photos.

Usage (run from the site folder):
    pip install pillow                     # once
    python tools/add_photos.py             # process everything in incoming/
    python tools/add_photos.py --series iceland-2026 --pages home,landscapes
    python tools/add_photos.py --thumbs    # just (re)build missing thumbnails

What it does for each file in incoming/:
  1. Resizes to 2500px on the long edge (full view) and 1000px (thumbnail),
     strips all metadata (including GPS) from the published copies
  2. Names it  images/<date>-<name>.jpg  using the capture date
  3. Reads capture date, size, average color, and GPS if the camera
     recorded it (rounded, see --precision)
  4. Adds an entry to data/photos.js with the caption left blank for you

Tip: rename files in incoming/ before running (e.g. "puffin.jpg"). The name
becomes the photo's id and its shareable link: justinpstudio.com/#photo=puffin
"""
import argparse
import os
import re
import sys

try:
    from PIL import Image, ImageOps, ExifTags
except ImportError:
    sys.exit("Pillow isn't installed. Run:  pip install pillow")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INCOMING = os.path.join(ROOT, "incoming")
IMAGES = os.path.join(ROOT, "images")
THUMBS = os.path.join(IMAGES, "thumbs")
DATA = os.path.join(ROOT, "data", "photos.js")
MARKER = "// ADD-PHOTOS-MARKER"

FULL_EDGE = 2500
THUMB_EDGE = 1000


def slugify(name):
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s or "photo"


def save_web(im, dst, edge, icc):
    copy = im.copy()
    copy.thumbnail((edge, edge), Image.LANCZOS)
    copy.save(dst, "JPEG", quality=82, progressive=True, optimize=True, icc_profile=icc)
    return copy.size


def read_exif(im):
    exif = im.getexif()
    sub = exif.get_ifd(0x8769)
    gps = {ExifTags.GPSTAGS.get(k, k): v for k, v in exif.get_ifd(0x8825).items()}
    raw_date = sub.get(36867) or exif.get(306)  # DateTimeOriginal, DateTime
    date = None
    if raw_date:
        m = re.match(r"(\d{4}):(\d\d):(\d\d)", str(raw_date))
        if m:
            date = "-".join(m.groups())
    latlng = None
    if "GPSLatitude" in gps and "GPSLongitude" in gps:
        def dms(v, ref):
            d = float(v[0]) + float(v[1]) / 60 + float(v[2]) / 3600
            return -d if ref in ("S", "W") else d
        latlng = (dms(gps["GPSLatitude"], gps.get("GPSLatitudeRef")),
                  dms(gps["GPSLongitude"], gps.get("GPSLongitudeRef")))
    return date, latlng


def existing_ids(js):
    return set(re.findall(r'\bid: "([^"]+)"', js))


def build_thumbs():
    os.makedirs(THUMBS, exist_ok=True)
    made = 0
    for f in sorted(os.listdir(IMAGES)):
        if not f.lower().endswith((".jpg", ".jpeg")):
            continue
        dst = os.path.join(THUMBS, f)
        if os.path.exists(dst):
            continue
        im = Image.open(os.path.join(IMAGES, f))
        save_web(im.convert("RGB"), dst, THUMB_EDGE, im.info.get("icc_profile"))
        made += 1
    print(f"Thumbnails created: {made}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--pages", default="home", help="comma list: home,landscapes,cityscapes (default: home)")
    ap.add_argument("--series", default=None, help="series id for this batch, e.g. iceland-2026")
    ap.add_argument("--precision", type=int, default=3,
                    help="decimal places kept from GPS (3 ≈ 100 m, 2 ≈ 1 km). Default 3")
    ap.add_argument("--thumbs", action="store_true", help="only build missing thumbnails")
    args = ap.parse_args()

    if args.thumbs:
        build_thumbs()
        return

    os.makedirs(INCOMING, exist_ok=True)
    files = [f for f in sorted(os.listdir(INCOMING)) if f.lower().endswith((".jpg", ".jpeg"))]
    if not files:
        print(f"Nothing to do: put exported JPEGs in {INCOMING}")
        return

    with open(DATA, encoding="utf-8") as fh:
        js = fh.read()
    if MARKER not in js:
        sys.exit(f"Couldn't find '{MARKER}' in data/photos.js; it marks where new photos go.")

    os.makedirs(THUMBS, exist_ok=True)
    taken = existing_ids(js)
    pages = [p.strip() for p in args.pages.split(",") if p.strip()]
    entries, todo = [], []

    for f in files:
        src_path = os.path.join(INCOMING, f)
        im = Image.open(src_path)
        date, latlng = read_exif(im)
        icc = im.info.get("icc_profile")
        im = ImageOps.exif_transpose(im).convert("RGB")

        pid = slugify(os.path.splitext(f)[0])
        base = pid
        n = 2
        while pid in taken:
            pid = f"{base}-{n}"
            n += 1
        taken.add(pid)

        filename = f"{date + '-' if date else ''}{pid}.jpg"
        w, h = save_web(im, os.path.join(IMAGES, filename), FULL_EDGE, icc)
        save_web(im, os.path.join(THUMBS, filename), THUMB_EDGE, icc)
        r, g, b = im.resize((1, 1), Image.BOX).getpixel((0, 0))

        if latlng:
            lat, lng = (round(v, args.precision) for v in latlng)
            where = f"lat: {lat}, lng: {lng}"
        else:
            where = "lat: null, lng: null"
            todo.append(f"{pid}: no GPS, add lat/lng by hand")

        series = f'"{args.series}"' if args.series else "null"
        entries.append(
            f'  {{ id: "{pid}", src: "images/{filename}", w: {w}, h: {h}, tone: "#{r:02x}{g:02x}{b:02x}", '
            f'caption: "", series: {series}, pages: {pages!r}, {where}, date: "{date or ""}" }}, // NEW: add caption'
            .replace("'", '"'))
        todo.insert(0, f"{pid}: write a caption")
        print(f"  added {pid}  ({w}x{h}, {date or 'no date'}{', GPS' if latlng else ''})")

    js = js.replace("  " + MARKER, "\n".join(entries) + "\n  " + MARKER, 1)
    with open(DATA, "w", encoding="utf-8") as fh:
        fh.write(js)

    print(f"\nAdded {len(entries)} photo(s) to data/photos.js.")
    print("Still to fill in (search photos.js for 'NEW'):")
    for t in todo:
        print("  -", t)
    print("You can now empty incoming/; the originals there were not changed.")


if __name__ == "__main__":
    main()
