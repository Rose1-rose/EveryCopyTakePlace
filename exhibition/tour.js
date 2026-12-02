const query = new URLSearchParams(location.search);
const language = query.get("lang") === "zh" ? 1 : 0;
const copy = {
  entranceQuestion: [
    "What changes when an image moves between a screen, a printed page, and the space around you?",
    "当一张图像在屏幕、印刷品和你所处的空间之间转换时，什么发生了变化？",
  ],
  balconyPrompt: [
    "Look back at the suspended portraits. What lines up differently from here?",
    "回头看看悬挂的肖像。从这里看，哪些部分的叠合关系变了？",
  ],
  about: ["About", "展览介绍"],
  concept: ["Exhibition Concept", "展览概念"],
  visit: ["Visit route", "参观路线"],
  works: ["Works", "作品"],
  photos: ["Photos", "摄影"],
  photoTitle: ["Installation views", "展厅摄影"],
  photoBetweenFloors: ["Between floors", "两层之间"],
  photoCredit: ["Photographic views rendered from the exhibition model.", "以下摄影视图渲染自展厅模型。"],
  viewPhotograph: ["View installation photograph", "查看展厅照片"],
  closePhoto: ["Close photograph", "关闭照片"],
  locatePhoto: ["View this location", "在全景中查看"],
  downloadPhoto: ["Download image", "下载图片"],
  playFilm: ["Play film", "播放影片"],
  pauseFilm: ["Pause film", "暂停影片"],
  muteFilm: ["Mute", "静音"],
  unmuteFilm: ["Unmute", "打开声音"],
  openFilm: ["Open video file", "打开视频文件"],
  wallControls: ["Wall film controls", "墙面影片控制"],
  filmPosition: ["Film position", "影片播放进度"],
  filmFullFrame: ["Full frame", "全幅"],
  filmLoading: ["Loading the film…", "正在加载影片…"],
  filmReady: ["The film is ready. Press play.", "影片已就绪，请点播放。"],
  filmUnavailable: ["The wall projection couldn’t play. You can open the video directly.", "墙面投影暂时无法播放，你可以直接打开视频。"],
  guide: ["Exhibition guide", "展览指南"],
  catalogue: ["Illustrated catalogue", "图文目录"],
  exhibitionNav: ["Exhibition", "展览"],
  language: ["Language", "语言"],
  skip: ["Skip to gallery", "跳到展厅"],
  gallery: ["Gallery", "展厅"],
  floor1: ["Floor 1", "一楼"],
  floor2: ["Floor 2", "二楼"],
  floorControls: ["Choose a floor", "选择楼层"],
  viewpoints: ["Viewpoints", "展厅点位"],
  routeIntro: [
    "Walk through the first floor, then go upstairs to look across the atrium. From the balcony you see the same suspended portraits at a different height.",
    "先绕一楼参观，再上二楼隔着中庭看。站在栏杆边，可以从另一个高度看到同一组悬挂的肖像。",
  ],
  panorama: ["360° gallery view", "360° 展厅全景"],
  unavailable: [
    "The 360° view couldn’t load. The works and exhibition guide are available.",
    "暂时无法加载 360° 展厅。你可以打开作品索引或阅读展览指南。",
  ],
  artworkLabel: ["Artwork label", "展签"],
  close: ["Close artwork label", "关闭展签"],
  closePanel: ["Close panel", "关闭面板"],
  drag: ["Drag to look around", "拖动画面环顾展厅"],
  move: ["Move", "移动"],
  read: ["Read a label", "打开作品展签"],
  zoomControls: ["Zoom controls", "视角缩放"],
  zoomOut: ["Zoom out", "缩小视角"],
  zoomIn: ["Zoom in", "放大视角"],
  resetView: ["Reset view", "恢复默认视角"],
  reset: ["Reset", "重置"],
  references: ["Related references", "相关参考"],
  more: ["Full description", "完整介绍"],
  source: ["Original source", "原始来源"],
  video: ["Watch the video", "观看视频"],
};

const local = (pair) => pair[language];
if (language) {
  document.documentElement.lang = "zh-Hans";
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = local(copy[node.dataset.text]);
  for (const node of document.querySelectorAll("[data-label]")) node.setAttribute("aria-label", local(copy[node.dataset.label]));
  for (const link of document.querySelectorAll("[data-return]")) {
    const url = new URL(link.href);
    url.searchParams.set("lang", "zh");
    link.href = url.href;
  }
}
for (const node of document.querySelectorAll("[data-exhibition]")) {
  node.textContent = local(exhibitionText[node.dataset.exhibition]);
}

const stage = document.querySelector("#tour-stage");
const panorama = document.querySelector("#panorama");
const place = document.querySelector("#tour-place");
const viewNote = document.querySelector("#view-note");
const error = document.querySelector("#tour-error");
const label = document.querySelector("#tour-label");
const labelBody = document.querySelector("#label-body");
const closeButton = document.querySelector("#close-label");
const worksIndex = document.querySelector("#work-index");
const photoViewer = document.querySelector("#photo-viewer");
const photoViewerImage = document.querySelector("#photo-viewer-image");
const photoLocation = document.querySelector("#photo-location");
const floorButtons = [...document.querySelectorAll("[data-floor]")];
const zoomButtons = [...document.querySelectorAll("[data-zoom]")];
const stopsContainer = document.querySelector("#tour-stops");
const languageLinks = [...document.querySelectorAll("[data-lang]")];
const sheets = new Map([...document.querySelectorAll(".gallery-sheet")].map((sheet) => [sheet.id, sheet]));
const catalogueEntries = new Map(catalogue.map((entry) => [entry.id, entry]));
const projectedFilm = {
  id: "digital-physical-film",
  wallFilm: true,
  at: Object.fromEntries(Object.entries(wallProjection.views)
    .filter(([, view]) => view.point)
    .map(([id, view]) => [id, view.point])),
};
const works = [...tourWorks, projectedFilm].map((entry) => ({ ...catalogueEntries.get(entry.id), ...entry }));
const markers = new Map();
const readyImages = new Map();
const imageJobs = new Map();
const mobileLabel = matchMedia("(max-width: 42rem)");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const cacheSize = 3;
const linkedWork = works.find((work) => "#" + work.id === location.hash);
const sectionStops = { "#print": "print", "#digital": "digital", "#atrium": "upper" };
let viewer;
let currentStop = Object.hasOwn(tourStops, query.get("view"))
  ? query.get("view")
  : sectionStops[location.hash] ?? (linkedWork && Object.keys(linkedWork.at)[0]) ?? "entrance";
let activePin;
let followFrame = 0;
let preloadTimer;
let pendingMove;
let queuedWork = linkedWork?.at[currentStop] ? { entry: linkedWork, id: currentStop } : undefined;
let previewFailed = false;
const wallFilm = createWallFilm(() => viewer, (key) => local(copy[key]));

function angles(origin, point) {
  const [x, y, z] = point.map((value, axis) => value - origin[axis]);
  const degrees = 180 / Math.PI;
  return { yaw: Math.atan2(x, z) * degrees, pitch: Math.atan2(-y, Math.hypot(x, z)) * degrees };
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function photoSource(photo) {
  return "exhibition/photos/" + photo.slug + ".webp";
}

function openPhotograph(photo) {
  const source = photoSource(photo);
  photoViewerImage.src = source;
  photoViewerImage.alt = local(photo.alt);
  document.querySelector("#photo-viewer-title").textContent = local(photo.title);
  document.querySelector("#photo-viewer-caption").textContent = local(photo.caption);
  document.querySelector("#photo-download").href = source;
  photoLocation.hidden = !viewer || previewFailed;
  photoLocation.onclick = () => {
    photoViewer.close();
    closeSheet();
    const look = photo.subject ? angles(tourStops[photo.stop].position, photo.subject) : undefined;
    go(photo.stop, { look });
  };
  photoViewer.showModal();
}

function renderLabel(container, entry, onStage) {
  const title = element(onStage ? "h2" : "h3", "", local(entry.title));
  if (onStage) title.id = "label-title";
  container.replaceChildren(title);
  if (entry.credit) container.append(element("p", "tour-label-credit", local(entry.credit)));
  container.append(element("p", "tour-label-description", local(entry.description)));
  if (entry.details) {
    const details = element("details", "tour-label-details");
    details.append(element("summary", "", local(copy.more)), element("p", "", local(entry.details)));
    container.append(details);
  }
  if (entry.source) {
    const link = element("a", "tour-label-source", local(entry.video ? copy.video : copy.source));
    link.href = entry.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    container.append(link);
  }
  if (entry.wallFilm) {
    if (onStage) {
      const trigger = element("button", "label-photo", local(copy.playFilm));
      trigger.type = "button";
      trigger.addEventListener("click", () => {
        closeLabel(false);
        wallFilm.toggle();
      });
      container.append(trigger);
    } else {
      const link = element("a", "tour-label-source", local(copy.openFilm));
      link.href = wallFilmFile;
      container.append(link);
    }
  }
  const photo = galleryPhotos.find((item) => item.works?.includes(entry.id));
  if (photo) {
    const trigger = element("button", "label-photo", local(copy.viewPhotograph));
    trigger.type = "button";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.addEventListener("click", () => openPhotograph(photo));
    container.append(trigger);
  }
}

function placeLabel() {
  followFrame = 0;
  if (label.hidden || !activePin || mobileLabel.matches) return;
  const stageRect = stage.getBoundingClientRect();
  const pinRect = activePin.getBoundingClientRect();
  const onScreen = getComputedStyle(activePin).visibility !== "hidden" &&
    pinRect.right > stageRect.left && pinRect.left < stageRect.right &&
    pinRect.bottom > stageRect.top && pinRect.top < stageRect.bottom;
  if (onScreen) {
    const gap = 7;
    const width = label.offsetWidth;
    const right = pinRect.right - stageRect.left + gap;
    const left = pinRect.left - stageRect.left - width - gap;
    const side = right + width < stage.clientWidth ? right : left;
    const x = Math.max(gap, Math.min(side, stage.clientWidth - width - gap));
    const y = Math.max(gap, Math.min(pinRect.top - stageRect.top - 14, stage.clientHeight - label.offsetHeight - gap));
    label.style.setProperty("--label-left", x + "px");
    label.style.setProperty("--label-top", y + "px");
  }
  const anchored = String(onScreen);
  if (label.dataset.anchored !== anchored) label.dataset.anchored = anchored;
}

function scheduleLabel() {
  if (!followFrame && activePin && !label.hidden && !mobileLabel.matches) {
    followFrame = requestAnimationFrame(placeLabel);
  }
}

function closeLabel(shouldFocus) {
  cancelAnimationFrame(followFrame);
  followFrame = 0;
  label.hidden = true;
  label.dataset.anchored = "false";
  activePin?.setAttribute("aria-expanded", "false");
  if (shouldFocus && activePin?.isConnected) activePin.focus({ preventScroll: true });
  activePin = undefined;
}

function closeSheet() {
  document.querySelector(".gallery-sheet[open]")?.close();
}

function openSheet(id) {
  const sheet = sheets.get(id);
  if (!sheet || sheet.open) return;
  closeSheet();
  wallFilm.pause();
  closeLabel(false);
  sheet.showModal();
}

function openLabel(entry, pin) {
  closeLabel(false);
  activePin = pin;
  pin?.setAttribute("aria-expanded", "true");
  renderLabel(labelBody, entry, true);
  label.hidden = false;
  label.scrollTop = 0;
  placeLabel();
  closeButton.focus({ preventScroll: true });
}

function createMarker(host, data) {
  const button = element("button");
  button.type = "button";
  const isFilm = data.entry?.wallFilm;
  const text = isFilm ? local(copy.playFilm) : data.entry ? local(data.entry.title) : local(tourStops[data.id].name);
  button.setAttribute("aria-label", text);
  button.title = text;
  const glyph = element("span", "", data.entry && !isFilm ? "+" : "");
  glyph.setAttribute("aria-hidden", "true");
  button.append(glyph);
  host.append(button);

  if (isFilm) {
    host.classList.add("wall-marker");
    button.dataset.wallTrigger = "";
    button.setAttribute("aria-controls", "wall-controls");
    markers.set(data.entry.id, button);
    button.addEventListener("click", () => {
      closeLabel(false);
      wallFilm.toggle();
    });
  } else if (data.entry) {
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", label.id);
    markers.set(data.entry.id, button);
    button.addEventListener("click", () => {
      if (activePin === button && !label.hidden) closeLabel(true);
      else openLabel(data.entry, button);
    });
  } else {
    button.addEventListener("click", () => go(data.id, { fromRing: true }));
  }
  button.addEventListener("mousedown", (event) => event.stopPropagation());
  button.addEventListener("touchstart", (event) => event.stopPropagation(), { passive: true });
  button.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") event.stopPropagation();
  });
}

function pointMarker(stop, point, cssClass, data) {
  return { ...angles(stop.position, point), cssClass, createTooltipFunc: createMarker, createTooltipArgs: data };
}

function screeningHfov() {
  const aspect = stage.clientHeight ? stage.clientWidth / stage.clientHeight : 1.65;
  const paddedVerticalAngle = 52;
  const fit = Math.atan(aspect * Math.tan(paddedVerticalAngle * Math.PI / 360)) * 360 / Math.PI;
  return Math.max(56, Math.min(mobileLabel.matches ? 112 : 132, fit));
}

function sceneFor(id, stop) {
  const points = stop.next.map((destination) => {
    const target = typeof destination === "string" ? { id: destination } : destination;
    const [x, , z] = tourStops[target.id].position;
    return pointMarker(stop, target.point || [x, stop.floor === 1 ? -0.02 : -5.08, z], "tour-ring", target);
  });
  for (const entry of works) {
    if (entry.at[id]) points.push(pointMarker(stop, entry.at[id], "tour-pin", { entry }));
  }
  return {
    panorama: "exhibition/tour/" + id + ".webp",
    yaw: stop.view[0],
    pitch: stop.view[1],
    hfov: id === "screening" ? screeningHfov() : mobileLabel.matches ? 87 : stop.view[2] || 100,
    hotSpots: points,
  };
}

const scenes = Object.fromEntries(Object.entries(tourStops).map(([id, stop]) => [id, sceneFor(id, stop)]));

function prepareImage(id, priority = "auto") {
  const cached = readyImages.get(id);
  if (cached) {
    readyImages.delete(id);
    readyImages.set(id, cached);
    return Promise.resolve(cached);
  }
  const job = imageJobs.get(id);
  if (job) {
    if (priority === "high") job.image.fetchPriority = priority;
    return job.ready;
  }
  const image = new Image();
  image.decoding = "async";
  image.fetchPriority = priority;
  const ready = new Promise((resolve) => {
    image.onload = async () => {
      try {
        await image.decode?.();
        resolve(image);
      } catch {
        resolve(null);
      }
    };
    image.onerror = () => resolve(null);
    image.src = scenes[id].panorama;
  }).then((loadedImage) => {
    imageJobs.delete(id);
    if (!loadedImage) return null;
    readyImages.set(id, loadedImage);
    if (readyImages.size > cacheSize) readyImages.delete(readyImages.keys().next().value);
    return loadedImage;
  });
  imageJobs.set(id, { image, ready });
  return ready;
}

function preloadNeighbors() {
  clearTimeout(preloadTimer);
  if (navigator.connection?.saveData) return;
  const id = currentStop;
  const destinations = tourStops[id].next.slice(0, 2).map((target) => (
    typeof target === "string" ? target : target.id
  ));
  preloadTimer = setTimeout(async () => {
    for (const destination of destinations) {
      if (id !== currentStop || pendingMove) return;
      await prepareImage(destination, "low");
    }
  }, 220);
}

function updateNavigation(id) {
  currentStop = id;
  wallFilm.changeView(id);
  setZoomEnabled(false);
  const stop = tourStops[id];
  place.textContent = local(stop.name);
  stage.dataset.view = id;
  viewNote.hidden = true;
  for (const button of floorButtons) button.setAttribute("aria-pressed", String(Number(button.dataset.floor) === stop.floor));
  for (const button of stopsContainer.querySelectorAll("button")) {
    if (button.dataset.stop === id) button.setAttribute("aria-current", "location");
    else button.removeAttribute("aria-current");
  }
  for (const link of languageLinks) {
    const target = new URL("./", location.href);
    if (link.dataset.lang === "zh") target.searchParams.set("lang", "zh");
    if (id !== "entrance") target.searchParams.set("view", id);
    link.href = target.href;
    if ((link.dataset.lang === "zh") === Boolean(language)) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function showRequestedStop() {
  if (!pendingMove?.prepared || (!viewer.isLoaded() && !previewFailed)) return;
  const { id, heading, fromRing, entry, look, image } = pendingMove;
  pendingMove = undefined;
  if (id === currentStop && viewer.isLoaded()) {
    if (entry) showWork(entry, id);
    else if (look) viewer.lookAt(look.pitch, look.yaw, viewer.getHfov(), reduceMotion ? false : 240);
    else if (id === "screening") {
      const { pitch, yaw } = scenes[id];
      viewer.lookAt(pitch, yaw, screeningHfov(), reduceMotion ? false : 240);
    }
    return;
  }
  closeLabel(false);
  markers.clear();
  queuedWork = entry ? { entry, id } : undefined;
  viewer.addScene(id, image ? { ...scenes[id], preparedImage: image } : scenes[id]);
  const hfov = id === "screening" ? screeningHfov() : fromRing ? "same" : undefined;
  viewer.loadScene(id, look?.pitch, look?.yaw ?? heading, hfov);
  viewer.addScene(id, scenes[id]);
}

async function go(id, { fromRing = false, entry, look } = {}) {
  if (!viewer) return;
  const heading = id !== "screening" && fromRing && tourStops[id].floor === tourStops[currentStop].floor
    ? "same" : undefined;
  const request = { id, heading, fromRing, entry, look };
  pendingMove = request;
  if (id !== currentStop || !viewer.isLoaded()) {
    request.image = await prepareImage(id, "high");
  }
  if (pendingMove !== request) return;
  request.prepared = true;
  showRequestedStop();
}

function showWork(entry, id) {
  const look = id === "screening" && entry.wallFilm ? scenes[id] : angles(tourStops[id].position, entry.at[id]);
  viewer.lookAt(look.pitch, look.yaw, id === "screening" ? screeningHfov() : 82, reduceMotion ? false : 330);
  openLabel(entry, markers.get(entry.id));
}

function addIndexSection(title, entries, floor) {
  const section = element("section");
  section.append(element("h3", "", title));
  const list = element("ul");
  for (const entry of entries) {
    const row = element("li");
    const item = element("button", "index-work");
    item.type = "button";
    const inlineLabel = element("div", "index-label");
    inlineLabel.hidden = true;
    const stops = floor ? Object.keys(entry.at).filter((id) => tourStops[id].floor === floor) : [];
    item.append(element("span", "", local(entry.title)));
    if (stops.length) item.append(element("span", "index-location", local(tourStops[stops[0]].name)));
    if (!stops.length) item.setAttribute("aria-expanded", "false");
    item.addEventListener("click", () => {
      if (viewer && !previewFailed && stops.length) {
        const id = entry.wallFilm ? "screening" : stops.includes(currentStop) ? currentStop : stops[0];
        closeSheet();
        go(id, { entry });
        return;
      }
      inlineLabel.hidden = !inlineLabel.hidden;
      item.setAttribute("aria-expanded", String(!inlineLabel.hidden));
      if (!inlineLabel.hidden) renderLabel(inlineLabel, entry, false);
    });
    row.append(item, inlineLabel);
    list.append(row);
  }
  section.append(list);
  worksIndex.append(section);
}

for (const floor of [1, 2]) {
  addIndexSection(local(copy["floor" + floor]), works.filter((entry) => (
    Object.keys(entry.at).some((id) => tourStops[id].floor === floor)
  )), floor);
  const choices = element("div");
  choices.append(element("p", "", local(copy["floor" + floor])));
  for (const [id, stop] of Object.entries(tourStops)) {
    if (stop.floor !== floor) continue;
    const button = element("button");
    button.type = "button";
    button.dataset.stop = id;
    choices.append(button);
  }
  stopsContainer.append(choices);
}
const placed = new Set(works.map((entry) => entry.id));
addIndexSection(local(copy.references), catalogue.filter((entry) => !placed.has(entry.id)));

function photographCard(photo) {
  const figure = element("figure", "installation-view");
  const trigger = element("button", "photo-open");
  trigger.type = "button";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-label", local(copy.viewPhotograph) + " · " + local(photo.title));
  const image = element("img");
  image.loading = "lazy";
  image.decoding = "async";
  image.width = 1440;
  image.height = 960;
  image.src = photoSource(photo);
  image.alt = local(photo.alt);
  trigger.append(image);
  trigger.addEventListener("click", () => openPhotograph(photo));
  const caption = element("figcaption");
  caption.append(element("h4", "", local(photo.title)), element("p", "", local(photo.caption)));
  figure.append(trigger, caption);
  return figure;
}

const photoArchive = document.querySelector("#photo-grid");
const photoGroups = [
  [copy.floor1, galleryPhotos.filter((photo) => !photo.betweenFloors && tourStops[photo.stop].floor === 1)],
  [copy.photoBetweenFloors, galleryPhotos.filter((photo) => photo.betweenFloors)],
  [copy.floor2, galleryPhotos.filter((photo) => !photo.betweenFloors && tourStops[photo.stop].floor === 2)],
];
for (const [title, photos] of photoGroups) {
  const section = element("section", "photo-section");
  const grid = element("div", "photo-grid");
  grid.append(...photos.map(photographCard));
  section.append(element("h3", "", local(title)), grid);
  photoArchive.append(section);
}

for (const button of document.querySelectorAll("button[data-stop]")) {
  const id = button.dataset.stop;
  button.textContent = local(tourStops[id].name);
  button.addEventListener("click", () => {
    closeSheet();
    go(id);
  });
}
for (const trigger of document.querySelectorAll("[data-panel]")) {
  trigger.setAttribute("aria-controls", trigger.dataset.panel);
  trigger.addEventListener("click", () => openSheet(trigger.dataset.panel));
}
for (const sheet of sheets.values()) {
  sheet.addEventListener("click", (event) => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
}
const panelForHash = {
  "#about": "about", "#overview": "about", "#exhibition-concept": "about",
  "#visit": "visit", "#journey": "visit", "#works": "works", "#photos": "photos",
};
openSheet(panelForHash[location.hash]);

closeButton.addEventListener("click", () => closeLabel(true));
label.addEventListener("toggle", scheduleLabel, true);
window.addEventListener("resize", scheduleLabel);
document.fonts?.ready.then(scheduleLabel);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !photoViewer.open && !label.hidden) closeLabel(true);
});
for (const button of floorButtons) {
  button.addEventListener("click", () => {
    const floor = Number(button.dataset.floor);
    if (tourStops[currentStop].floor !== floor) go(floor === 1 ? "entrance" : "upper");
  });
}

function setZoomEnabled(enabled) {
  for (const button of zoomButtons) button.disabled = !enabled;
}

for (const button of zoomButtons) {
  button.title = button.getAttribute("aria-label");
  button.addEventListener("click", () => {
    if (!viewer?.isLoaded()) return;
    viewer.stopMovement();
    if (button.dataset.zoom === "reset") {
      const { pitch, yaw, hfov } = scenes[currentStop];
      closeLabel(false);
      viewer.lookAt(pitch, yaw, currentStop === "screening" ? screeningHfov() : hfov, reduceMotion ? false : 240);
    } else {
      const step = button.dataset.zoom === "out" ? 12 : -12;
      viewer.setHfov(viewer.getHfov() + step, reduceMotion ? false : 140);
    }
  });
}

panorama.addEventListener("wheel", (event) => {
  if (!viewer?.isLoaded() || !event.deltaY) return;
  event.preventDefault();
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 240 : 1;
  const change = Math.max(-12, Math.min(12, event.deltaY * unit * .08));
  viewer.stopMovement();
  viewer.setHfov(viewer.getHfov() + change, false);
}, { passive: false });

function showError() {
  previewFailed = true;
  wallFilm.pause();
  setZoomEnabled(false);
  viewNote.hidden = true;
  pendingMove = undefined;
  queuedWork = undefined;
  error.hidden = false;
}

updateNavigation(currentStop);
try {
  viewer = pannellum.viewer(panorama, {
    default: {
      firstScene: currentStop,
      autoLoad: true,
      showZoomCtrl: false,
      showFullscreenCtrl: false,
      compass: false,
      escapeHTML: true,
      mouseZoom: false,
      minHfov: 45,
      maxHfov: mobileLabel.matches ? 112 : 132,
      friction: 0.25,
      maxRenderPixels: 1100000,
      hotSpotSize: 44,
      sceneFadeDuration: reduceMotion ? 0 : 185,
      strings: {
        loadingLabel: language ? "正在加载展厅…" : "Loading the gallery…",
        genericError: local(copy.unavailable),
      },
    },
    scenes: { ...scenes },
  });
  viewer.on("scenechange", updateNavigation);
  viewer.on("viewchange", scheduleLabel);
  viewer.on("load", () => {
    error.hidden = true;
    previewFailed = false;
    wallFilm.ready(currentStop);
    setZoomEnabled(true);
    viewNote.hidden = currentStop !== "upper";
    if (pendingMove?.prepared) showRequestedStop();
    if (queuedWork?.id === currentStop) {
      const { entry, id } = queuedWork;
      queuedWork = undefined;
      showWork(entry, id);
    }
    preloadNeighbors();
  });
  viewer.on("error", showError);
} catch {
  showError();
}
