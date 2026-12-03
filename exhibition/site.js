const chinese = {
  ...Object.fromEntries(Object.entries(exhibitionText).map(([key, phrases]) => [key, phrases[1]])),
  skip: "跳到正文",
  nav: "展览",
  language: "语言",
  navOverview: "展览概念",
  navCatalogue: "展品与参考",
  navFloorPlan: "展厅分布",
  navTour: "展厅",
  introLabel: "展览",
  conceptHeading: "展览介绍",
  conceptLink: "阅读展览介绍",
  enterTour: "进入虚拟展厅",
  conceptContinuation: "展览介绍正文",
  catalogueTitle: "展品与参考",
  floorIntro: "实体与数字作品共处于两层展厅。模型展示了三种信息呈现方式如何改变我们能看到什么，以及在空间中如何观看。",
  printingAlt: "一楼印刷展区里的玻璃展柜、白色书脊和印花织物",
  printingCaption: "一楼的印刷展品、书脊和印花织物",
  viewInstallation: "查看展厅摄影",
  digitalGameAlt: "展厅模型里的 Becoming Data 屏幕、操作台和照片印刷品",
  digitalScannerAlt: "展厅模型右墙旁的扫描装置和发光台面",
  upperAlt: "从二楼走廊隔着中庭看悬挂的肖像碎片",
  upperCaption: "隔着中庭看悬挂的肖像",
  backTop: "返回顶部",
  detailLabel: "展品与参考",
  close: "关闭",
  detailSource: "来源",
};

const copyNodes = [...document.querySelectorAll("[data-copy]")];
const labelNodes = [...document.querySelectorAll("[data-label]")];
const altNodes = [...document.querySelectorAll("[data-alt]")];
const tourLinks = [...document.querySelectorAll("[data-tour-link]")];
const english = new Map();
for (const node of copyNodes) english.set(node, node.textContent);
for (const node of labelNodes) english.set(node, node.getAttribute("aria-label"));
for (const node of altNodes) english.set(node, node.alt);

const languageButtons = [...document.querySelectorAll("[data-language]")];
const grid = document.querySelector("#catalogue-grid");
const template = document.querySelector("#catalogue-card");
const dialog = document.querySelector(".catalogue-dialog");
const detail = {
  title: document.querySelector("#detail-title"),
  credit: document.querySelector("#detail-credit"),
  description: document.querySelector("#detail-description"),
  game: document.querySelector("#detail-game"),
  source: document.querySelector("#detail-source"),
  visual: dialog.querySelector(".detail-visual"),
};
let copyIndex = 0;
let currentEntry;
let opener;

function makeVisual(entry, isCard = false) {
  const img = document.createElement("img");
  img.src = entry.image || ("exhibition/catalogue/" + entry.id + ".webp");
  img.alt = isCard ? "" : entry.title[copyIndex];
  img.loading = isCard ? "lazy" : "eager";
  img.decoding = "async";
  return img;
}

function makeVideoPoster(entry) {
  const poster = document.createElement("button");
  poster.className = "video-poster";
  poster.type = "button";
  poster.setAttribute("aria-label", (copyIndex ? "播放 " : "Play ") + entry.title[copyIndex]);

  const image = makeVisual(entry);
  image.alt = "";
  const icon = document.createElement("span");
  icon.className = "video-play-mark";
  icon.setAttribute("aria-hidden", "true");
  poster.append(image, icon);

  poster.addEventListener("click", () => {
    if (entry.videoFile) {
      const player = document.createElement("video");
      player.className = "detail-player";
      player.controls = true;
      player.playsInline = true;
      player.src = entry.videoFile;
      player.setAttribute("aria-label", entry.title[copyIndex]);
      poster.replaceWith(player);
      player.focus();
      player.play().catch(() => {});
      return;
    }
    const src = new URL(entry.video);
    src.searchParams.set("autoplay", "1");
    const player = document.createElement("iframe");
    player.className = "detail-player";
    player.src = src.href;
    player.title = entry.title[copyIndex];
    player.allow = "autoplay; fullscreen; picture-in-picture";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
    poster.replaceWith(player);
    player.focus();
  }, { once: true });
  return poster;
}

function fillDialog(entry) {
  detail.title.textContent = entry.title[copyIndex];
  detail.credit.textContent = entry.credit[copyIndex];
  detail.description.textContent = (entry.details || entry.description)[copyIndex];
  detail.source.hidden = !entry.source;
  if (entry.source) detail.source.href = entry.source;
  else detail.source.removeAttribute("href");
  detail.visual.replaceChildren(entry.video || entry.videoFile ? makeVideoPoster(entry) : makeVisual(entry));
  detail.game.hidden = !entry.gameUrl;
  detail.game.replaceChildren();
  if (entry.gameUrl) detail.game.append(gameLauncher(entry, copyIndex));
}

function updateCard(card) {
  card.title.textContent = card.entry.title[copyIndex];
  card.credit.textContent = card.entry.credit[copyIndex];
  card.description.textContent = card.entry.description[copyIndex];
  if (card.mediaLabel) card.mediaLabel.textContent = ["Video", "视频"][copyIndex];
}

const cards = catalogue.map((entry) => {
  const article = template.content.firstElementChild.cloneNode(true);
  if (typeof entry.id === "string") article.id = entry.id;
  const button = article.querySelector(".card-button");
  const visual = article.querySelector(".card-visual");
  visual.append(makeVisual(entry, true));
  if (entry.fit === "contain") visual.classList.add("contained");
  if (entry.position) visual.style.setProperty("--image-position", entry.position);
  const card = {
    entry,
    title: article.querySelector(".card-title"),
    credit: article.querySelector(".card-credit"),
    description: article.querySelector(".card-description"),
  };
  if (entry.video || entry.videoFile) {
    card.mediaLabel = document.createElement("span");
    card.mediaLabel.className = "media-label";
    visual.append(card.mediaLabel);
  }
  updateCard(card);
  button.addEventListener("click", () => {
    currentEntry = entry;
    opener = button;
    fillDialog(entry);
    dialog.showModal();
  });
  grid.append(article);
  return card;
});

dialog.addEventListener("close", () => {
  if (currentEntry?.video || currentEntry?.videoFile) detail.visual.replaceChildren();
  currentEntry = undefined;
  opener?.focus();
});

function setLanguage(language) {
  const translated = language === "zh";
  copyIndex = translated ? 1 : 0;
  document.documentElement.lang = translated ? "zh-Hans" : "en";
  for (const node of copyNodes) node.textContent = translated ? chinese[node.dataset.copy] : english.get(node);
  for (const node of labelNodes) node.setAttribute("aria-label", translated ? chinese[node.dataset.label] : english.get(node));
  for (const node of altNodes) node.alt = translated ? chinese[node.dataset.alt] : english.get(node);
  for (const button of languageButtons) button.setAttribute("aria-pressed", button.dataset.language === language);
  for (const link of tourLinks) {
    const fragment = link.dataset.tourLink ? "#" + link.dataset.tourLink : "";
    link.href = (translated ? "./?lang=zh" : "./") + fragment;
  }
  cards.forEach(updateCard);
  if (currentEntry) fillDialog(currentEntry);
}

for (const button of languageButtons) {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
}
if (new URLSearchParams(window.location.search).get("lang") === "zh") setLanguage("zh");
