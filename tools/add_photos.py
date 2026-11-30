#!/usr/bin/env python3
"""
add_photos.py: turn exported JPEGs into site-ready photos.

Put exports in folders inside incoming/:
    incoming/main/                     -> Home page
    incoming/Studies in Monochrome/   -> that collection
    incoming/Any New Name/             -> creates a new collection

Then run, from the site folder:
    py -m pip install pillow        (first time only)
    py tools/add_photos.py          (Windows; use python3 on a Mac)

For each photo it:
  1. Saves 3 sizes (1200, 2400, 3600px long edge) at high quality,
     with all metadata (including GPS) stripped from the published copies
  2. Reads the capture date, plus location if present: GPS coordinates,
     and Lightroom's Sublocation / City / State / Country fields
  3. Adds the photo (and any new collection) to data/photos.js. New photos
     go at the TOP of the list (newest first among themselves), so they
     show first on Home or in their collection. Existing photos keep the
     order you gave them; rearrange with tools/arrange.html.

Anything it couldn't fill in is listed at the end; search photos.js for "TODO".
Best source files: JPEG, quality 100, long edge 4000px or more.
"""
import os
import re
import sys

try:
    from PIL import Image, ImageOps, ExifTags
except ImportError:
    sys.exit("Pillow isn't installed. Run:  py -m pip install pillow")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INCOMING = os.path.join(ROOT, "incoming")
IMAGES = os.path.join(ROOT, "images")
DATA = os.path.join(ROOT, "data", "photos.js")
PHOTO_MARKER = "// ADD-PHOTOS-MARKER"
COLL_MARKER = "// COLLECTIONS-MARKER"
SIZES = (1200, 2400, 3600)
QUALITY = 92
HOME_FOLDER = "main"

US_STATES = {  # Lightroom often writes the short form
    "AL": "Alabama", "AK": "Alaska", "AZ": "Arizona", "AR": "Arkansas", "CA": "California",
    "CO": "Colorado", "CT": "Connecticut", "DE": "Delaware", "FL": "Florida", "GA": "Georgia",
    "HI": "Hawaii", "ID": "Idaho", "IL": "Illinois", "IN": "Indiana", "IA": "Iowa", "KS": "Kansas",
    "KY": "Kentucky", "LA": "Louisiana", "ME": "Maine", "MD": "Maryland", "MA": "Massachusetts",
    "MI": "Michigan", "MN": "Minnesota", "MS": "Mississippi", "MO": "Missouri", "MT": "Montana",
    "NE": "Nebraska", "NV": "Nevada", "NH": "New Hampshire", "NJ": "New Jersey", "NM": "New Mexico",
    "NY": "New York", "NC": "North Carolina", "ND": "North Dakota", "OH": "Ohio", "OK": "Oklahoma",
    "OR": "Oregon", "PA": "Pennsylvania", "RI": "Rhode Island", "SC": "South Carolina",
    "SD": "South Dakota", "TN": "Tennessee", "TX": "Texas", "UT": "Utah", "VT": "Vermont",
    "VA": "Virginia", "WA": "Washington", "WV": "West Virginia", "WI": "Wisconsin", "WY": "Wyoming",
    "DC": "District of Columbia",
}
US_NAMES = {"united states", "united states of america", "usa", "us", "u.s.a.", "u.s."}


def slugify(name):
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s or "photo"


def js_str(s):
    return '"' + (s or "").replace("\\", "\\\\").replace('"', '\\"') + '"'


def xmp_field(xmp, names):
    """Read a simple field from Lightroom's XMP block (attribute or element form)."""
    for n in names:
        m = re.search(n + r'="([^"]*)"', xmp) or re.search(r"<" + n + r">([^<]*)</" + n + ">", xmp)
        if m and m.group(1).strip():
            return m.group(1).strip()
    return ""


def read_meta(im):
    exif = im.getexif()
    sub = exif.get_ifd(0x8769)
    gps = {ExifTags.GPSTAGS.get(k, k): v for k, v in exif.get_ifd(0x8825).items()}
    raw = sub.get(36867) or exif.get(306)
    date = ""
    if raw:
        m = re.match(r"(\d{4}):(\d\d):(\d\d)", str(raw))
        if m:
            date = "-".join(m.groups())
    lat = lng = None
    if "GPSLatitude" in gps and "GPSLongitude" in gps:
        def dms(v, ref):
            d = float(v[0]) + float(v[1]) / 60 + float(v[2]) / 3600
            return -d if ref in ("S", "W") else d
        lat = round(dms(gps["GPSLatitude"], gps.get("GPSLatitudeRef")), 4)
        lng = round(dms(gps["GPSLongitude"], gps.get("GPSLongitudeRef")), 4)

    xmp = im.info.get("xmp") or b""
    xmp = xmp.decode("utf-8", "ignore") if isinstance(xmp, bytes) else str(xmp)
    place = xmp_field(xmp, ["Iptc4xmpCore:Location"]) or xmp_field(xmp, ["photoshop:City"])
    region = xmp_field(xmp, ["photoshop:State"])
    country = xmp_field(xmp, ["photoshop:Country"])
    if country.lower() in US_NAMES:
        country = "United States"
        region = US_STATES.get(region.upper(), region)
    else:
        region = ""
    return date, lat, lng, place, region, country


def main():
    folders = [d for d in sorted(os.listdir(INCOMING)) if os.path.isdir(os.path.join(INCOMING, d))] \
        if os.path.isdir(INCOMING) else []
    jobs = [(d, f) for d in folders for f in sorted(os.listdir(os.path.join(INCOMING, d)))
            if f.lower().endswith((".jpg", ".jpeg"))]
    if not jobs:
        print(f"Nothing to do: put exports in folders inside {INCOMING}")
        print(f'  e.g. incoming/{HOME_FOLDER}/ for Home, incoming/<Collection Name>/ for a collection')
        return

    with open(DATA, encoding="utf-8") as fh:
        js = fh.read()
    if "const photos = [\n" not in js:
        sys.exit("Couldn't find 'const photos = [' in data/photos.js.")
    for marker in (PHOTO_MARKER, COLL_MARKER):
        if marker not in js:
            sys.exit(f"Couldn't find '{marker}' in data/photos.js; it marks where new entries go.")

    taken_ids = set(re.findall(r'\bid: "([^"]+)"', js))
    known_colls = set(re.findall(r'\{ id: "([^"]+)", title:', js))
    new_colls, entries, todo = [], [], []
    for s in SIZES:
        os.makedirs(os.path.join(IMAGES, str(s)), exist_ok=True)

    for folder, f in jobs:
        coll = None if folder.lower() == HOME_FOLDER else slugify(folder)
        if coll and coll not in known_colls:
            known_colls.add(coll)
            new_colls.append(f'  {{ id: "{coll}", title: {js_str(folder)}, intro: "", cover: null }},')

        im = Image.open(os.path.join(INCOMING, folder, f))
        date, lat, lng, place, region, country = read_meta(im)
        icc = im.info.get("icc_profile")
        im = ImageOps.exif_transpose(im).convert("RGB")

        base = slugify(os.path.splitext(f)[0])
        pid, n = base, 2
        while pid in taken_ids:
            pid, n = f"{base}-{n}", n + 1
        taken_ids.add(pid)
        filename = f"{date + '-' if date else ''}{pid}.jpg"

        for s in SIZES:
            c = im.copy()
            c.thumbnail((s, s), Image.LANCZOS)
            c.save(os.path.join(IMAGES, str(s), filename), "JPEG", quality=QUALITY, subsampling=0,
                   progressive=True, optimize=True, icc_profile=icc)
            w, h = c.size
        r, g, b = im.resize((1, 1), Image.BOX).getpixel((0, 0))

        missing = []
        if lat is None:
            missing.append("lat/lng")
        if not country:
            missing.append("place/country")
        flag = f"  // TODO: add {', '.join(missing)}" if missing else ""
        if missing:
            todo.append(f"{pid} ({folder}): {', '.join(missing)}")
        entries.append(
            f'  {{ id: "{pid}", file: "{filename}", w: {w}, h: {h}, tone: "#{r:02x}{g:02x}{b:02x}", '
            f'place: {js_str(place)}, region: {js_str(region)}, country: {js_str(country)}, '
            f'lat: {"null" if lat is None else lat}, lng: {"null" if lng is None else lng}, '
            f'date: "{date}", collection: {js_str(coll) if coll else "null"} }},{flag}')
        print(f"  added {pid:32} -> {'Home' if not coll else folder}"
              f"{'' if not missing else '   (needs ' + ', '.join(missing) + ')'}")

    # New photos go at the top of the list, newest capture date first;
    # everything already there keeps its order.
    entries.sort(key=lambda e: re.search(r'date: "([^"]*)"', e).group(1) + e, reverse=True)
    js = js.replace("const photos = [\n", "const photos = [\n" + "".join(e + "\n" for e in entries), 1)
    if new_colls:
        js = js.replace("  " + COLL_MARKER, "\n".join(new_colls) + "\n  " + COLL_MARKER, 1)
        # a collection line right before the new ones needs a trailing comma
        js = re.sub(r'(cover: [^\n]*?\})\n(  \{ id:)', r'\1,\n\2', js)
    with open(DATA, "w", encoding="utf-8") as fh:
        fh.write(js)

    print(f"\nAdded {len(entries)} photo(s){f' and {len(new_colls)} new collection(s)' if new_colls else ''}.")
    if todo:
        print("Still needed (search data/photos.js for TODO):")
        for t in todo:
            print("  -", t)
    print("Originals in incoming/ weren't changed; empty the folders when you're happy.")


if __name__ == "__main__":
    main()
