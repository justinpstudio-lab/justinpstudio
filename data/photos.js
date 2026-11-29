/* =====================================================
   PHOTO DATA
   -----------------------------------------------------
   Each entry: { src, caption, alt }
   - `caption` is optional. Leave it as an empty string ''
     and no caption will render — this is exactly how
     Landscapes/Cityscapes work today (no location text
     yet), while Home has captions filled in.
   - To add a photo later: drop the file in /images, then
     add one entry here with its path and (optionally) a
     caption. No other code needs to change.

   NOTE: the src URLs below currently point at Justin's
   existing Squarespace CDN, used here only as realistic
   placeholders so the template can be previewed with real
   content. These links will break once Squarespace is
   cancelled — swap them for local /images/... paths once
   the original files are exported and added to this repo.
   ===================================================== */

/* -----------------------------------------------------
   NEW SELECTIONS (self-hosted in /images)
   One entry per photo. Fields:
   - src      path to the web-sized file
   - caption  shown under the photo ('' = no caption)
   - pages    which pages it appears on: 'home',
              'landscapes', 'cityscapes'
   - lat/lng  where it was taken, for the map (approximate
              is fine; these files carry no GPS)
   - date     capture date from the camera
   Entries marked "CHECK" are best guesses; confirm or fix.
   ----------------------------------------------------- */
const selectedPhotos = [
  { id: "torres-del-paine-sunrise", src: "images/2025-03-22-torres-del-paine-sunrise.jpg", w: 1667, h: 2500, tone: "#62605b", caption: "Torres del Paine, Chile", series: "patagonia-2025", pages: ["home", "landscapes"], lat: -50.9420, lng: -72.9650, date: "2025-03-22" },
  { id: "vestrahorn", src: "images/2026-05-29-vestrahorn.jpg", w: 2500, h: 1667, tone: "#909192", caption: "Stokksnes, Iceland", series: "iceland-2026", pages: ["home", "landscapes"], lat: 64.2480, lng: -14.9990, date: "2026-05-29" },
  { id: "suzhou-garden", src: "images/2023-12-17-suzhou-garden.jpg", w: 2500, h: 1667, tone: "#6c6855", caption: "Suzhou, China", series: "china-2023", pages: ["home", "cityscapes"], lat: 31.3240, lng: 120.6280, date: "2023-12-17" },
  { id: "selfoss", src: "images/2026-05-26-selfoss.jpg", w: 2500, h: 1667, tone: "#758588", caption: "Selfoss, Iceland", series: "iceland-2026", pages: ["home", "landscapes"], lat: 65.7995, lng: -16.3855, date: "2026-05-26" },
  { id: "manhattan-bridge", src: "images/2024-08-10-manhattan-bridge.jpg", w: 1667, h: 2500, tone: "#7f8f95", caption: "Brooklyn, NY", series: null, pages: ["home", "cityscapes"], lat: 40.7033, lng: -73.9890, date: "2024-08-10" },
  { id: "el-calafate-geese", src: "images/2025-03-20-el-calafate-geese.jpg", w: 1667, h: 2500, tone: "#a18e6d", caption: "El Calafate, Argentina", series: "patagonia-2025", pages: ["home", "landscapes"], lat: -50.3260, lng: -72.2600, date: "2025-03-20" },
  { id: "barcelona-mnac", src: "images/2023-09-23-barcelona-mnac.jpg", w: 2500, h: 1667, tone: "#6d8183", caption: "Barcelona, Spain", series: null, pages: ["home", "cityscapes"], lat: 41.3685, lng: 2.1534, date: "2023-09-23" },
  { id: "puffin", src: "images/2026-05-28-puffin.jpg", w: 1667, h: 2500, tone: "#5d653a", caption: "Borgarfjörður Eystri, Iceland", series: "iceland-2026", pages: ["home", "landscapes"], lat: 65.5350, lng: -13.7590, date: "2026-05-28" }, // CHECK location
  { id: "shanghai-alley", src: "images/2023-12-25-shanghai-alley.jpg", w: 1667, h: 2500, tone: "#837c7a", caption: "Shanghai, China", series: "china-2023", pages: ["home", "cityscapes"], lat: 31.2304, lng: 121.4737, date: "2023-12-25" }, // CHECK: Shanghai or Suzhou?
  { id: "lago-argentino", src: "images/2025-03-20-lago-argentino.jpg", w: 1667, h: 2500, tone: "#aba097", caption: "El Calafate, Argentina", series: "patagonia-2025", pages: ["home", "landscapes"], lat: -50.3260, lng: -72.2600, date: "2025-03-20" },
  { id: "iceland-harbor", src: "images/2026-05-25-iceland-harbor.jpg", w: 1667, h: 2500, tone: "#7e8b8b", caption: "Stykkishólmur, Iceland", series: "iceland-2026", pages: ["home", "cityscapes"], lat: 65.0753, lng: -22.7298, date: "2026-05-25" }, // CHECK location
  { id: "torres-del-paine-peaks", src: "images/2025-03-22-torres-del-paine-peaks.jpg", w: 1667, h: 2500, tone: "#667080", caption: "Torres del Paine, Chile", series: "patagonia-2025", pages: ["home", "landscapes"], lat: -50.9420, lng: -72.9650, date: "2025-03-22" },
  { id: "lancaster-windmill", src: "images/2024-02-19-lancaster-windmill.jpg", w: 1667, h: 2500, tone: "#92a3a8", caption: "Lancaster, PA", series: null, pages: ["home", "landscapes"], lat: 40.0379, lng: -76.3055, date: "2024-02-19" }, // CHECK location
  { id: "whale", src: "images/2026-05-29-whale.jpg", w: 1667, h: 2500, tone: "#9ca0aa", caption: "Iceland", series: "iceland-2026", pages: ["home", "landscapes"], lat: 64.2500, lng: -15.2000, date: "2026-05-29" }, // CHECK: exact spot unknown
  // ADD-PHOTOS-MARKER (tools/add_photos.py inserts new entries above this line)
];

/* -----------------------------------------------------
   SERIES — one per trip. `cover` is a photo id.
   ----------------------------------------------------- */
const seriesList = [
  { id: "iceland-2026", title: "Iceland", when: "May 2026", cover: "vestrahorn",
    intro: "Ring Road, east to Stokksnes." },
  { id: "patagonia-2025", title: "Patagonia", when: "March 2025", cover: "torres-del-paine-sunrise",
    intro: "Torres del Paine and El Calafate." },
  { id: "china-2023", title: "China", when: "December 2023", cover: "suzhou-garden",
    intro: "Suzhou and Shanghai." }
];

/* Photos that rotate in the full-screen hero on Home */
const heroPhotos = ["vestrahorn", "torres-del-paine-sunrise", "selfoss", "suzhou-garden", "lago-argentino"];

const homePhotos = [
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/8eefcb08-6b09-4416-b7cd-d44ea4d04abf/DSC_9086.jpg", caption: "Torres del Paine, Chile" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/b2929d68-abb8-4fe0-8e55-639105ee2255/DSC_1064.jpg", caption: "Rio de Janeiro, Brazil" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/3703fed4-6528-4803-bf0d-255444e7655c/DSC_0639.jpg", caption: "Warsaw, Poland" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/dca9d149-c868-4060-b821-69a8930b9250/DSC_8758.jpg", caption: "Los Glaciares, Argentina" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/8c2bf6dd-59d5-4976-93d6-99fb9c28743f/DSC_6296.jpg", caption: "Tossa de Mar, Spain" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/75c5fcea-5b08-4c45-b042-97a2a44abc40/DSC_7357.jpg", caption: "Suzhou, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/51a2225d-778b-4c53-a9ff-c8c855e3d7d2/DSC_6370.jpg", caption: "Tossa de Mar, Spain" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/5d148512-5256-4217-be5d-5a42aa903774/DSC_8475.jpg", caption: "Brooklyn, NY" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/f70e462d-7100-469b-b687-e2d11cc89295/DSC_6240.jpg", caption: "Pyrenees, Spain" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/40d2ef9c-d5e8-4299-8a3b-8d6d4d6399ca/DSC_8020.jpg", caption: "Lancaster, PA" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/40320fb3-f06b-4c3b-824a-fdd458a2151d/DSC_7319.jpg", caption: "Yuyao, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/1d3ae196-fbbe-4c48-a734-26317ef93e56/DSC_8487.jpg", caption: "Brooklyn, NY" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/166aa10b-1c5d-420e-ace9-fea8c6ed3971/DSC_5264.jpg", caption: "Athens, Greece" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/7b571820-b934-4dc7-87ed-05f757c96bf8/DSC_8437.jpg", caption: "Brooklyn, NY" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/913a88b6-172e-46ff-9cff-05aad873f707/DSC_9542.jpg", caption: "Torres del Paine, Chile" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/e2e0e55f-d324-4ea9-a5e2-ca3ecabf7ccf/DSC_7078.jpg", caption: "Suzhou, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/a749e11f-e2e8-49ab-8f60-fc4278ff4713/DSC_5002.jpg", caption: "Corfu, Greece" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/88080287-74cd-49b4-8f99-4ff955adf9d0/DSC_6062.jpg", caption: "Cornwall, NY" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/0dcc512f-57b4-4a31-9aac-be6ed9491dc1/DSC_9432.jpg", caption: "Torres del Paine, Chile" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/b4bccf0b-aa77-46dd-852e-4448246bb7a9/DSC_7549.jpg", caption: "Shanghai, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/b81d4a0b-216c-478b-bcba-5ee8f196a2c4/DSC_6104.jpg", caption: "Espot, Spain" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/7c98c3e9-6a39-4e76-92fa-04c910812cd5/DSC_7311.jpg", caption: "Shanghai, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/2c6c2f1a-9d86-4cef-97f9-1791629971ce/DSC_5431.jpg", caption: "Sounion, Greece" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/472b8d45-2938-4c42-ae9a-a2d37c25bf1b/DSC_1119.jpg", caption: "Salvador, Brazil" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/b08d5c04-6d0b-4fc1-9046-b66292caa939/DSC_6903.jpg", caption: "Shanghai, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/69a473d1-706d-4604-8f1a-3a2c8ce2efda/DSC_4782.jpg", caption: "Corfu, Greece" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/88b1353f-ea58-4d3e-86f7-de7cafb192ae/DSC_3934.jpg", caption: "Prague, Czech Republic" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/79352d05-2987-4b86-b69f-d291343a4d25/DSC_4623.jpg", caption: "Ljubljana, Slovenia" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/2bb994de-5a91-4928-b993-8974e2b7e9a6/DSC_7627.jpg", caption: "Shanghai, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/a7f127ff-1f6e-4448-af94-2a453c9c3387/DSC_8177.jpg", caption: "Seattle, Washington" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/98445969-5775-4c71-b820-ea33fec37cb8/DSC_7698.jpg", caption: "Shanghai, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/8b450ea4-c50a-4e89-acb9-ee253eac8d1e/DSC_7169.jpg", caption: "Suzhou, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/de98f335-89a8-465c-ade6-53cc0503e870/DSC_4445.jpg", caption: "Lake Bled, Slovenia" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/09e8f566-de55-4b40-a825-5bd3b9f34db1/DSC_8869.jpg", caption: "El Calafate, Argentina" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/26e19f6e-28b5-4586-9a3f-b59fa4d83cd5/DSC_6375.jpg", caption: "Tossa de Mar, Spain" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/f7c6b85c-e03a-4893-82ee-a056c28e5c9e/DSC_6284.jpg", caption: "Pyrenees, Spain" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/a83fcd2f-1610-43cc-9192-43f1240d3ea8/DSC_6096.jpg", caption: "Pyrenees, Spain" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/ac0cf754-e5e4-4a7b-bade-511bf5418e50/DSC_6841.jpg", caption: "Shanghai, China" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/f883f480-3eb2-4dd2-8322-f8cab78ed92d/DSC_5574.jpg", caption: "Sounion, Greece" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/8faa9804-cfd4-49ea-8481-95ee817a5658/DSC_5121.jpg", caption: "Corfu, Greece" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/9afa8f77-8f81-47b2-b776-c61fc53b2b27/DSC_7969.jpg", caption: "Lancaster, PA" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/3ead0a31-a793-4b45-82a3-c7378c54419f/DSC_5912.jpg", caption: "Islamabad, Pakistan" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/016d6a97-a64a-4edc-9a3b-d282ddfb4d25/DSC_5686.jpg", caption: "Brooklyn, NY" }
];

const landscapePhotos = [
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/2372e597-0908-4af0-8649-64d531636231/DSC_9422.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/82074db6-0ba6-48e8-a801-46a353931521/DSC_9558.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/8aef2519-520a-4207-b1f2-8b41f26ad0be/DSC_6691.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/a36adec6-bda9-4d3b-bf0f-975ec729df69/DSC_6278.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/76d8a6fc-20b9-4dbf-ad81-8b36accf6ba1/DSC_9149.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/5ef922cb-dd3c-471c-8a46-9725bc676cb3/DSC_9695.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/74d3d412-4d2c-40fa-9585-705e6c148ee9/DSC_8819.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/3db8801e-7ae6-47ad-825f-be9047a984ef/DSC_9261.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/f4fe56b9-dc33-4441-a646-6199a752795f/DSC_6206.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/229f5377-14a4-4694-aee4-2548a990300e/DSC_6153.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/ed4e0382-c2fa-43f6-a720-15e086760d73/DSC_5544.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/ca6df9e9-ccf3-4d4e-9990-07d0144467a7/DSC_1791.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/e8fa8eef-2374-476c-bd17-038d054e3cd1/DSC_9572.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/fffb11c3-3b6b-4371-b93f-b2ec7e2f8c73/DSC_1218.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/1b21c3d5-afdf-4eb2-9751-55e908b0e786/DSC_1684.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/33e15965-9ef2-4b93-a4d3-2415225d3713/DSC_3265.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/90e2c9ef-d1b8-4b62-ba84-749f4a7cf1a8/DSC_5345.jpg", caption: "" }
];

const cityscapePhotos = [
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/ef7d614c-3513-4b9f-a5f9-2c761f9d2d52/DSC_6550.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/e69e00a7-4716-4dd1-b420-51d89dd156ab/DSC_9785.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/9b2912f3-1627-46ac-95af-2dc821b2aceb/DSC_7568.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/fa5acc12-32ba-4734-9bc5-9fcf4f0f00fc/DSC_6607.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/5e763a74-8a80-4706-bc78-58e712ef2536/DSC_4171.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/85080dee-d2ac-4828-9975-ec3f54e94989/DSC_4883.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/514ee46b-2db8-4d28-803b-cbf863bf6cbe/DSC_6835.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/64a9eb50-ba90-4d91-bd6a-cfd98994000b/DSC_9914.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/eff74e59-21a1-439a-9f8b-f8800bc9bf16/DSC_6446.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/81ed6841-8cf8-4bfe-b449-c63a6f2bd467/DSC_3638.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/cd18d7e5-7228-45eb-afc3-24c78d28795a/DSC_4636.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/b684aa7d-079e-4843-b14f-ef46e25c7c72/DSC_9902.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/2a6048c2-0e86-441c-b51c-6d0533a2b91d/DSC_6716.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/e887cb8b-ba83-4fbb-8691-92bec8e5267d/DSC_6598.jpg", caption: "" },
  { src: "https://images.squarespace-cdn.com/content/v1/659031f34313f00569f486f6/56a81dc4-ac38-4c93-8cda-51755cf16289/DSC_6496.jpg", caption: "" }
];
