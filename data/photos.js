/* =====================================================
   PHOTO DATA — the only file you edit to change content.
   tools/add_photos.py adds new entries for you.

   collections  one entry per collection (id, title, intro,
                cover = a photo id or null for the first photo)
   heroPhotos   photo ids for the Home slideshow, in order (horizontal
                photos only). These don't repeat in the Home grid.
                Easiest to set with tools/arrange.html
   contactPhoto photo id for the Contact background
   photos       one entry per photo:
     id          short name, also the shareable link (#photo=id)
     file        filename inside images/1200, 2400 and 3600
     w, h        size of the largest version (filled in by the script)
     tone        average color, shown while the photo loads
     place       city or spot, e.g. "Stokksnes", "Brooklyn"
     region      US state (US photos only), e.g. "New York"
     country     e.g. "Iceland", "United States"
     lat, lng    map position (null keeps it off the map)
     collection  a collection id, or null for the Home page
     hidden      true = switched off: kept here and in images/, but not
                 shown anywhere on the site (set it with tools/arrange.html)
   The caption is built automatically: "Stokksnes, Iceland",
   "Brooklyn, New York".
   ===================================================== */

const collections = [
  { id: "studies-in-monochrome", title: "Studies in Monochrome", intro: "", cover: null }
  // COLLECTIONS-MARKER (tools/add_photos.py adds new collections above this line)
];

const heroPhotos = ["dsc-6716", "dsc01697", "dsc-5121", "dsc00773"];

// Photo id for the Contact page background; empty = first landscape Home photo
const contactPhoto = "dsc-5345";

const photos = [
  { id: "dsc-6716", file: "2023-11-19-dsc-6716.jpg", w: 3600, h: 2400, tone: "#807771", place: "Brooklyn", region: "New York", country: "United States", lat: 40.718, lng: -73.964, date: "2023-11-19", collection: null },
  { id: "dsc01697", file: "2026-05-29-dsc01697.jpg", w: 3600, h: 2400, tone: "#909192", place: "Stokksnes", region: "", country: "Iceland", lat: 64.2486, lng: -14.9745, date: "2026-05-29", collection: null },
  { id: "dsc-5121", file: "2022-04-05-dsc-5121.jpg", w: 3600, h: 2400, tone: "#79787b", place: "Corfu", region: "", country: "Greece", lat: 39.6243, lng: 19.9217, date: "2022-04-05", collection: null },
  { id: "dsc00773", file: "2026-05-26-dsc00773.jpg", w: 3600, h: 2400, tone: "#758588", place: "Selfoss", region: "", country: "Iceland", lat: 65.793, lng: -16.3855, date: "2026-05-26", collection: null },
  { id: "dsc-1064", file: "2025-12-30-dsc-1064.jpg", w: 2400, h: 3600, tone: "#72797a", place: "Rio de Janeiro", region: "", country: "Brazil", lat: -22.9519, lng: -43.2105, date: "2025-12-30", collection: null },
  { id: "dsc-5431", file: "2022-04-08-dsc-5431.jpg", w: 2400, h: 3600, tone: "#708e92", place: "Cape Sounion", region: "", country: "Greece", lat: 37.6502, lng: 24.0246, date: "2022-04-08", collection: null },
  { id: "dsc00642", file: "2026-05-25-dsc00642.jpg", w: 2400, h: 3600, tone: "#605c5b", place: "Snæfellsnes", region: "", country: "Iceland", lat: 64.97, lng: -23.08, date: "2026-05-25", collection: null },
  { id: "dsc-6296", file: "2023-09-18-dsc-6296.jpg", w: 2400, h: 3600, tone: "#8c9092", place: "Tossa de Mar", region: "", country: "Spain", lat: 41.7196, lng: 2.9318, date: "2023-09-18", collection: null },
  { id: "dsc00541", file: "2026-05-24-dsc00541.jpg", w: 2400, h: 3600, tone: "#597879", place: "Arnarstapi", region: "", country: "Iceland", lat: 64.768, lng: -23.623, date: "2026-05-24", collection: null },
  { id: "dsc-9086", file: "2025-03-22-dsc-9086.jpg", w: 2400, h: 3600, tone: "#827a72", place: "Torres del Paine", region: "", country: "Chile", lat: -50.942, lng: -72.967, date: "2025-03-22", collection: null },
  { id: "dsc-8475", file: "2024-08-10-dsc-8475.jpg", w: 2400, h: 3600, tone: "#7d8e93", place: "Brooklyn", region: "New York", country: "United States", lat: 40.7033, lng: -73.9881, date: "2024-08-10", collection: null },
  { id: "dsc-7357", file: "2023-12-21-dsc-7357.jpg", w: 2400, h: 3600, tone: "#4b483f", place: "Shaoxing", region: "", country: "China", lat: 30.0007, lng: 120.5823, date: "2023-12-21", collection: null },
  { id: "dsc01414", file: "2026-05-28-dsc01414.jpg", w: 2400, h: 3600, tone: "#5d653a", place: "Borgarfjörður Eystri", region: "", country: "Iceland", lat: 65.537, lng: -13.752, date: "2026-05-28", collection: null },
  { id: "dsc01689", file: "2026-05-29-dsc01689.jpg", w: 2400, h: 3600, tone: "#6f7075", place: "Stokksnes", region: "", country: "Iceland", lat: 64.2486, lng: -14.9745, date: "2026-05-29", collection: null },
  { id: "dsc-9572", file: "2025-03-24-dsc-9572.jpg", w: 3600, h: 2400, tone: "#998283", place: "Torres del Paine", region: "", country: "Chile", lat: -50.942, lng: -72.967, date: "2025-03-24", collection: null },
  { id: "dsc-7319", file: "2023-12-20-dsc-7319.jpg", w: 2400, h: 3600, tone: "#9a7359", place: "Yuyao", region: "", country: "China", lat: 30.0372, lng: 121.1546, date: "2023-12-20", collection: null },
  { id: "dsc00681", file: "2026-05-25-dsc00681.jpg", w: 2400, h: 3600, tone: "#7f8c8c", place: "Stykkishólmur", region: "", country: "Iceland", lat: 65.0753, lng: -22.73, date: "2026-05-25", collection: null },
  { id: "dsc-0639", file: "2025-04-19-dsc-0639.jpg", w: 2400, h: 3600, tone: "#7c7e76", place: "Warsaw", region: "", country: "Poland", lat: 52.2424, lng: 21.0249, date: "2025-04-19", collection: null },
  { id: "dsc03145", file: "2026-11-01-dsc03145.jpg", w: 2400, h: 3600, tone: "#3f4b42", place: "Mexico City", region: "", country: "Mexico", lat: 19.4326, lng: -99.1332, date: "2026-11-01", collection: null },
  { id: "dsc00059", file: "2026-05-17-dsc00059.jpg", w: 2400, h: 3600, tone: "#98a3a2", place: "Rockaway Beach", region: "New York", country: "United States", lat: 40.5834, lng: -73.816, date: "2026-05-17", collection: null },
  { id: "dsc-9785", file: "2025-03-27-dsc-9785.jpg", w: 2410, h: 3600, tone: "#717071", place: "Buenos Aires", region: "", country: "Argentina", lat: -34.5875, lng: -58.3934, date: "2025-03-27", collection: null },
  { id: "dsc00636", file: "2026-05-25-dsc00636.jpg", w: 2400, h: 3600, tone: "#7b7771", place: "Snæfellsnes", region: "", country: "Iceland", lat: 64.87, lng: -23.4, date: "2026-05-25", collection: null },
  { id: "dsc-9558", file: "2025-03-23-dsc-9558.jpg", w: 2400, h: 3600, tone: "#828685", place: "Torres del Paine", region: "", country: "Chile", lat: -50.942, lng: -72.967, date: "2025-03-23", collection: null },
  { id: "dsc02037", file: "2026-09-12-dsc02037.jpg", w: 2400, h: 3600, tone: "#83725c", place: "Brooklyn", region: "New York", country: "United States", lat: 40.7244, lng: -73.944, date: "2026-09-12", collection: null },
  { id: "dsc01542", file: "2026-05-29-dsc01542.jpg", w: 2400, h: 3600, tone: "#9ca0a9", place: "Borgarfjörður Eystri", region: "", country: "Iceland", lat: 65.537, lng: -13.752, date: "2026-05-29", collection: null },
  { id: "dsc-9695", file: "2025-03-25-dsc-9695.jpg", w: 2400, h: 3600, tone: "#71878d", place: "El Chaltén", region: "", country: "Argentina", lat: -49.3315, lng: -72.8863, date: "2025-03-25", collection: null },
  { id: "dsc00689", file: "2026-05-25-dsc00689.jpg", w: 2400, h: 3600, tone: "#978b7f", place: "Snæfellsnes", region: "", country: "Iceland", lat: 64.97, lng: -23.08, date: "2026-05-25", collection: null },
  { id: "dsc01144", file: "2026-05-27-dsc01144.jpg", w: 2400, h: 3600, tone: "#3c3a39", place: "Mývatn", region: "", country: "Iceland", lat: 65.6039, lng: -16.9961, date: "2026-05-27", collection: null },
  { id: "dsc00586", file: "2026-05-25-dsc00586.jpg", w: 2400, h: 3600, tone: "#848272", place: "Búðir", region: "", country: "Iceland", lat: 64.8216, lng: -23.3843, date: "2026-05-25", collection: null },
  { id: "dsc-6096", file: "2023-09-15-dsc-6096.jpg", w: 2400, h: 3600, tone: "#6b5d54", place: "Pyrenees", region: "", country: "Spain", lat: 42.4, lng: 1.3, date: "2023-09-15", collection: null },
  { id: "dsc-5264", file: "2022-04-07-dsc-5264.jpg", w: 2569, h: 3600, tone: "#868178", place: "Athens", region: "", country: "Greece", lat: 37.9715, lng: 23.7257, date: "2022-04-07", collection: null },
  { id: "dsc00310", file: "2026-05-24-dsc00310.jpg", w: 2400, h: 3600, tone: "#72786f", place: "Grundarfjörður", region: "", country: "Iceland", lat: 64.9246, lng: -23.2594, date: "2026-05-24", collection: null },
  { id: "dsc-1119", file: "2026-01-02-dsc-1119.jpg", w: 2400, h: 3600, tone: "#a8b5b7", place: "Salvador", region: "", country: "Brazil", lat: -12.974, lng: -38.516, date: "2026-01-02", collection: null },
  { id: "dsc-0209", file: "2025-04-18-dsc-0209.jpg", w: 2400, h: 3600, tone: "#7d786a", place: "Warsaw", region: "", country: "Poland", lat: 52.215, lng: 21.035, date: "2025-04-18", collection: null },
  { id: "dsc-7311", file: "2023-12-19-dsc-7311.jpg", w: 2400, h: 3600, tone: "#181616", place: "Shanghai", region: "", country: "China", lat: 31.2304, lng: 121.4737, date: "2023-12-19", collection: null },
  { id: "dsc-9432", file: "2025-03-23-dsc-9432.jpg", w: 2400, h: 3600, tone: "#a4a09e", place: "Torres del Paine", region: "", country: "Chile", lat: -50.942, lng: -72.967, date: "2025-03-23", collection: null },
  { id: "dsc-6240", file: "2023-09-16-dsc-6240.jpg", w: 2400, h: 3600, tone: "#959391", place: "Aigüestortes", region: "", country: "Spain", lat: 42.581, lng: 0.998, date: "2023-09-16", collection: null },
  { id: "dsc01951", file: "2026-06-07-dsc01951.jpg", w: 2400, h: 3600, tone: "#495247", place: "New Orleans", region: "Louisiana", country: "United States", lat: 29.9574, lng: -90.0629, date: "2026-06-07", collection: null },
  { id: "dsc-9261", file: "2025-03-22-dsc-9261.jpg", w: 2400, h: 3600, tone: "#66707f", place: "Torres del Paine", region: "", country: "Chile", lat: -50.942, lng: -72.967, date: "2025-03-22", collection: null },
  { id: "dsc-5489", file: "2022-04-08-dsc-5489.jpg", w: 2400, h: 3600, tone: "#89938c", place: "Cape Sounion", region: "", country: "Greece", lat: 37.6502, lng: 24.0246, date: "2022-04-08", collection: null },
  { id: "dsc-9149", file: "2025-03-22-dsc-9149.jpg", w: 2400, h: 3600, tone: "#62605b", place: "Torres del Paine", region: "", country: "Chile", lat: -50.942, lng: -72.967, date: "2025-03-22", collection: null },
  { id: "dsc-8869", file: "2025-03-20-dsc-8869.jpg", w: 2400, h: 3600, tone: "#a18e6d", place: "El Calafate", region: "", country: "Argentina", lat: -50.3379, lng: -72.2648, date: "2025-03-20", collection: null },
  { id: "dsc-8819", file: "2025-03-20-dsc-8819.jpg", w: 2400, h: 3600, tone: "#627383", place: "Perito Moreno Glacier", region: "", country: "Argentina", lat: -50.496, lng: -73.1376, date: "2025-03-20", collection: null },
  { id: "dsc-7698", file: "2023-12-25-dsc-7698.jpg", w: 2400, h: 3600, tone: "#837c7a", place: "Shanghai", region: "", country: "China", lat: 31.21, lng: 121.469, date: "2023-12-25", collection: null },
  { id: "dsc-7568", file: "2023-12-24-dsc-7568.jpg", w: 2400, h: 3600, tone: "#201f24", place: "Shanghai", region: "", country: "China", lat: 31.24, lng: 121.49, date: "2023-12-24", collection: null },
  { id: "dsc-7169", file: "2023-12-18-dsc-7169.jpg", w: 2400, h: 3600, tone: "#87827d", place: "Suzhou", region: "", country: "China", lat: 31.3146, lng: 120.629, date: "2023-12-18", collection: null },
  { id: "dsc-6903", file: "2023-12-17-dsc-6903.jpg", w: 2400, h: 3600, tone: "#261f1d", place: "Shanghai", region: "", country: "China", lat: 31.215, lng: 121.45, date: "2023-12-17", collection: null },
  { id: "dsc-6153", file: "2023-09-16-dsc-6153.jpg", w: 2400, h: 3600, tone: "#8b8885", place: "Aigüestortes", region: "", country: "Spain", lat: 42.581, lng: 0.998, date: "2023-09-16", collection: null },
  { id: "dsc00712", file: "2026-05-26-dsc00712.jpg", w: 2400, h: 3600, tone: "#898e90", place: "Goðafoss", region: "", country: "Iceland", lat: 65.6828, lng: -17.5502, date: "2026-05-26", collection: null },
  { id: "dsc-6062", file: "2023-06-04-dsc-6062.jpg", w: 2400, h: 3600, tone: "#a3a19a", place: "Cornwall", region: "New York", country: "United States", lat: 41.4448, lng: -74.0154, date: "2023-06-04", collection: null },
  { id: "dsc-4623", file: "2022-04-01-dsc-4623.jpg", w: 2400, h: 3600, tone: "#807871", place: "Ljubljana", region: "", country: "Slovenia", lat: 46.0511, lng: 14.5051, date: "2022-04-01", collection: null },
  { id: "dsc-4171", file: "2022-03-28-dsc-4171.jpg", w: 2400, h: 3600, tone: "#444c4d", place: "Prague", region: "", country: "Czech Republic", lat: 50.088, lng: 14.404, date: "2022-03-28", collection: null, hidden: true },
  { id: "dsc-3638", file: "2021-10-09-dsc-3638.jpg", w: 2400, h: 3600, tone: "#8aa1ad", place: "Chicago", region: "Illinois", country: "United States", lat: 41.888, lng: -87.612, date: "2021-10-09", collection: null, hidden: true },
  { id: "dsc02998", file: "2026-10-30-dsc02998.jpg", w: 2400, h: 3600, tone: "#361813", place: "Mexico City", region: "", country: "Mexico", lat: 19.4326, lng: -99.1332, date: "2026-10-30", collection: null, hidden: true },
  { id: "dsc02344", file: "2026-10-17-dsc02344.jpg", w: 2400, h: 3600, tone: "#5c5c5c", place: "Mexico City", region: "", country: "Mexico", lat: 19.4326, lng: -99.1332, date: "2026-10-17", collection: "studies-in-monochrome" },
  { id: "dsc02079", file: "2026-10-07-dsc02079.jpg", w: 2400, h: 3600, tone: "#343434", place: "Mexico City", region: "", country: "Mexico", lat: 19.4475, lng: -99.1527, date: "2026-10-07", collection: "studies-in-monochrome" },
  { id: "dsc-8436", file: "2024-08-10-dsc-8436.jpg", w: 2400, h: 3600, tone: "#505050", place: "Brooklyn", region: "New York", country: "United States", lat: 40.7033, lng: -73.9881, date: "2024-08-10", collection: "studies-in-monochrome" },
  { id: "dsc-6370", file: "2023-09-18-dsc-6370.jpg", w: 2400, h: 3600, tone: "#383838", place: "Tossa de Mar", region: "", country: "Spain", lat: 41.7196, lng: 2.9318, date: "2023-09-18", collection: "studies-in-monochrome" },
  { id: "dsc-6104", file: "2023-09-15-dsc-6104.jpg", w: 2400, h: 3600, tone: "#161616", place: "Pyrenees", region: "", country: "Spain", lat: 42.4, lng: 1.3, date: "2023-09-15", collection: "studies-in-monochrome" },
  { id: "dsc-5345", file: "2022-04-08-dsc-5345.jpg", w: 3600, h: 2500, tone: "#6b6b6b", place: "Cape Sounion", region: "", country: "Greece", lat: 37.6502, lng: 24.0246, date: "2022-04-08", collection: "studies-in-monochrome" },
  // ADD-PHOTOS-MARKER (tools/add_photos.py inserts new photos above this line)
];
