// These positions use the Blender model's coordinates, with negative Y up.
// Each starting view gives yaw, pitch, and optionally horizontal field of view.
const tourStops = {
  entrance: {
    name: ["Entrance", "入口"], floor: 1, position: [0, -1.68, -6.7], view: [7, 4, 112],
    next: [
      { id: "print", point: [-2.6, -0.02, -6.03] },
      { id: "digital", point: [1.67, -0.02, -3.5] },
      { id: "screening", point: [-.48, -0.02, -2.92] },
    ],
  },
  screening: {
    name: ["Front view", "正面观影"], floor: 1, position: [1.82, -1.755, -3.6], view: [-65.4, 0],
    next: ["entrance", { id: "digital", point: [1.65, -0.02, -4.85] }],
  },
  print: {
    name: ["Print gallery", "印刷展区"], floor: 1, position: [-6.1, -1.67, -4.8], view: [-94, -3, 108],
    next: [{ id: "entrance", point: [-2.92, -0.02, -6.32] }, "rear"],
  },
  rear: {
    name: ["Back gallery", "后展厅"], floor: 1, position: [-2.6, -1.68, 5.2], view: [33, -4],
    next: ["print", { id: "scanner", point: [2.8, -0.02, 6.1] }],
  },
  scanner: {
    name: ["Scanning installation", "扫描装置"], floor: 1, position: [7.12, -1.68, 3.95], view: [68, -6],
    next: [{ id: "rear", point: [-0.3, -0.02, 6.2] }, { id: "digital", point: [7.9, -0.02, -1.3] }],
  },
  digital: {
    name: ["Screen and prints", "屏幕与照片"], floor: 1, position: [7.65, -1.68, -4.95], view: [-48, 7],
    next: [
      "entrance",
      { id: "scanner", point: [8, -0.02, -0.3] },
      { id: "landing", point: [9.12, -1.30, -4.6] },
    ],
  },
  landing: {
    name: ["Stair landing", "楼梯平台"], floor: 2, position: [8.5, -6.74, 3.06], view: [-31, -3],
    next: [
      "north",
      { id: "upper", point: [7.95, -5.08, -2.2] },
      { id: "digital", point: [9.45, -4.95, 1.6] },
    ],
  },
  north: {
    name: ["Window gallery", "窗边展区"], floor: 2, position: [4.4, -6.74, 6.28], view: [-83, -2],
    next: ["landing", { id: "west", point: [-3.6, -5.08, 6.2] }],
  },
  west: {
    name: ["Upper west gallery", "二楼西侧展区"], floor: 2, position: [-7.75, -6.74, 0.8], view: [-10, -9],
    next: [{ id: "north", point: [-6.6, -5.08, 5.6] }, { id: "upper", point: [-6.1, -5.08, -5.75] }],
  },
  upper: {
    name: ["Atrium balcony", "中庭栏杆"], floor: 2, position: [1.18, -6.75, -6.32], view: [-3, -6],
    next: [{ id: "west", point: [-4.8, -5.08, -6.5] }, { id: "landing", point: [5.68, -5.08, -6.2] }],
  },
};

const tourWorks = [
  { id: 52669911, at: { print: [-9.2, -1.31, -6.27] } },
  { id: 52696314, at: { print: [-10.44, -2.28, -6.58] } },
  { id: 52691532, at: { print: [-10.22, -1.99, -5.26] } },
  { id: 52667686, at: { print: [-10.0, -2.15, -2.9] } },
  {
    id: "printed-vessel",
    title: ["Printed textile vessel", "印花织物器皿"],
    description: [
      "The printed cloth folds over a vessel. Its pattern follows the surface, disappearing into folds and returning as you move around it.",
      "印花织物覆在器皿上。图案随表面起伏，在褶皱间隐去，又随着观看位置的变化重新显现。",
    ],
    at: { print: [-6.66, -1.67, -3.65] },
  },
  {
    id: "24hrs-in-photos",
    title: ["24HRS in Photos", "24HRS in Photos"],
    credit: ["Erik Kessels", "埃里克·凯塞尔斯"],
    description: [
      "Kessels printed photographs uploaded to Flickr over a single day. The piles give the volume of online pictures a scale you can see in the room.",
      "凯塞尔斯把一天内上传到 Flickr 的照片印出来。成堆的照片让网络影像的数量在展厅里变成可见的体量。",
    ],
    source: "https://www.erikkessels.com/24hrs-in-photos",
    at: { rear: [-5.78, -0.67, 4.98] },
  },
  { id: 52632366, at: { rear: [0.6, -2.58, 7.47], scanner: [0.6, -2.58, 7.47] } },
  {
    id: "eggplant-phone",
    title: ["Eggplant (phone)", "《茄子（电话）》"],
    credit: ["Margaret Lee · 2012", "玛格丽特·李 · 2012 年"],
    description: [
      "A rotary phone takes the form of an eggplant. Lee also photographed the sculpture, giving the object a second life as a staged image.",
      "拨号电话呈现为茄子的形状。李也为这件雕塑拍了照片，让同一个物件再次成为一张经过布置的图像。",
    ],
    source: "https://www.moma.org/calendar/exhibitions/3758",
    at: { rear: [2.03, -1.55, 4.9], scanner: [2.15, -1.58, 4.98] },
  },
  { id: 52632368, at: { scanner: [6.66, -2.55, 7.26], rear: [6.66, -2.55, 7.26] } },
  { id: 52632371, at: { scanner: [9.42, -1.31, 5.15] } },
  {
    id: "becoming-data",
    at: { entrance: [6.8, -2.7, -2.72], digital: [5.07, -2.67, -2.72] },
  },
  {
    id: "sweatshoppe-video-painting-europe",
    at: { print: [-2.31, -1.8, -2.82] },
  },
  {
    id: 52632376,
    credit: ["Images by Joachim Schmid · 1991", "图像作者：约阿希姆·施密德 · 1991 年"],
    description: [
      "Printed fragments hang on translucent panels at different heights in the atrium. Look up from the first floor, then look across from the balcony. The same fragments meet and separate as your line of sight changes.",
      "肖像碎片印在半透明面板上，悬挂于中庭不同的高度。先从一楼仰看，再从二楼栏杆边平视。同样的碎片会随着视线变化叠在一起，或重新分开。",
    ],
    at: {
      entrance: [0.65, -6.1, 0.51], upper: [0.65, -6.1, 0.51],
      north: [0.65, -6.1, 0.57], west: [-3.15, -6.05, 0.04],
    },
  },
  { id: 52669542, at: { upper: [0, -6.63, -7.13] } },
  {
    id: "folded-prints",
    title: ["Folded prints", "折叠印刷品"],
    description: [
      "Printed surfaces and reflective backs turn the image into a series of folds. As you move, the surfaces alternate between showing their own images and reflecting the gallery.",
      "印刷表面和反光背面把图像折成立体形状。移动时，不同折面轮流显出自身的图像和展厅的倒影。",
    ],
    at: { west: [-8.56, -6.02, -4.65], upper: [-8.34, -6.02, -4.65] },
  },
  {
    id: "segmented-landscape",
    title: ["Segmented landscape", "分段的风景"],
    description: [
      "A landscape is distributed across low blocks. The gap between one part and the next becomes visible in the gallery floor. From another angle, the same sections form a different arrangement.",
      "一幅风景图分布在几块低矮的台面上。图像之间的间隔在地面上看得见，换个角度时，同样的部分会形成另一种排列。",
    ],
    at: { west: [-8.7, -5.46, 4.65], north: [-8.7, -5.46, 4.65] },
  },
  { id: 52669343, at: { north: [0.12, -6.72, 7.24], landing: [0.12, -6.72, 7.24] } },
  {
    id: 52632360,
    title: ["Untitled", "《无题》"],
    credit: ["Wade Guyton · 2006 · Inkjet on linen", "韦德·盖顿 · 2006 年 · 亚麻布喷墨印刷"],
    at: { north: [5.38, -6.53, 7.42], landing: [5.38, -6.53, 7.42] },
  },
];

const galleryPhotos = [
  {
    slug: "print-gallery",
    stop: "print",
    title: ["Print Gallery", "印刷展区"],
    alt: ["An oblique view of the print gallery with glass, framed pages, white book spines and a printed textile vessel", "从斜侧面看印刷展区，画面中有玻璃展柜、装裱的纸页、白色书脊和印花织物器皿"],
    caption: ["A view along the first-floor wall, from the vitrine to the books and printed textile.", "沿一楼展墙看过去，玻璃展柜、书册与印花织物同处一个空间。"],
    works: [52691532, 52667686, "printed-vessel"],
  },
  {
    slug: "printing-block",
    stop: "print",
    title: ["Inside the Vitrine", "玻璃展柜内"],
    alt: ["Close view of the block and its printed representation on two supports beneath glass", "隔着玻璃近看，两个展托上陈列着印版及其印刷图像"],
    caption: ["Looking down through the glass shows the thickness and edges of the display supports.", "隔着玻璃俯看，能看见展托的厚度和边缘。"],
    works: [52669911],
  },
  {
    slug: "photo-piles",
    stop: "rear",
    title: ["24HRS in Photos", "24HRS in Photos"],
    alt: ["A floor-level view of loose photographic prints heaped together", "从接近地面的视角看堆叠在一起的照片印刷品"],
    caption: ["Individual photographs become a pile, with a shape and height of its own.", "一张张照片堆在一起，在地面上形成自己的轮廓与高度。"],
    works: ["24hrs-in-photos"],
  },
  {
    slug: "printed-portrait",
    stop: "digital",
    title: ["Becoming Data · Print detail", "Becoming Data · 照片细节"],
    alt: ["A pixelated portrait on a sheet of paper emerging from the printer", "一张从打印机出来的像素肖像印刷品"],
    caption: ["A close view of the game portrait as a print, with an edge you can see.", "走近看来自游戏的肖像，图像现在有了可见的纸张边缘。"],
    works: ["becoming-data"],
  },
  {
    slug: "balcony-portraits",
    stop: "north",
    title: ["Across the Atrium", "隔着中庭看"],
    alt: ["Translucent portrait fragments suspended across the exhibition atrium", "展厅中庭上方悬挂的半透明肖像碎片"],
    caption: ["From the upper floor, the suspended prints overlap across the atrium.", "从二楼看过去，悬挂的印刷肖像隔着中庭相互叠合。"],
    works: [52632376],
  },
  {
    slug: "ground-to-balcony",
    stop: "screening",
    subject: [-3.9, -3.95, .2],
    betweenFloors: true,
    title: ["From the Film Wall to the Balcony", "从影片墙仰看二楼"],
    alt: ["A first-floor view upward from the curved film wall to the rail and hanging portrait panels", "在一楼从弧形影片墙往上看，二楼栏杆和悬挂的肖像面板进入画面"],
    caption: ["Looking up beside the film wall brings the curve of the upper balcony and the suspended prints into view.", "站在影片墙旁仰看，二楼弧形栏杆与悬挂的印刷肖像一起进入画面。"],
  },
  {
    slug: "ground-to-portraits",
    stop: "rear",
    subject: [-.55, -4.1, -.7],
    betweenFloors: true,
    title: ["From Below the Portraits", "从一楼仰看肖像"],
    alt: ["Upward view from the first floor past the curved display wall to the balcony and suspended portraits", "从一楼越过弧形展墙，仰看栏杆与悬挂肖像"],
    caption: ["From the rear gallery, the curved wall rises into the foreground while the suspended portraits hang above the balcony edge.", "站在一楼后展厅，弧形展墙就在眼前，悬挂的肖像则出现在栏杆上方。"],
  },
  {
    slug: "balcony-to-photo-piles",
    stop: "upper",
    subject: [-4.4, -1.15, 3.4],
    betweenFloors: true,
    title: ["Looking Down at 24HRS in Photos", "从二楼俯看 24HRS in Photos"],
    alt: ["An elevated view across suspended portraits to the piles of prints beside the curved wall below", "从二楼透过悬挂肖像俯看弧形墙旁成堆的照片"],
    caption: ["From above, the piles of prints read as part of the floor plan. The hanging portraits and the film wall sit between the camera and the prints.", "从二楼俯看，能看清照片堆在一楼占据的位置。视线经过悬挂肖像和弧形影片墙，再落到照片堆上。"],
  },
  {
    slug: "balcony-to-curved-wall",
    stop: "west",
    subject: [-1.6, -2.26, -2],
    betweenFloors: true,
    title: ["The Curved Wall from Above", "从二楼俯看弧形墙"],
    alt: ["A downward view from the west balcony showing moving imagery on the S-shaped wall, with the stairs behind", "从西侧二楼往下看，影像沿 S 形墙面铺开，后方是楼梯"],
    caption: ["The film follows the S-shaped wall. From the west balcony you can see the curve in relation to the stairs behind it.", "影像沿着 S 形墙面展开。从西侧栏杆往下看，可以看清弧形墙和后方楼梯的位置关系。"],
  },
  {
    slug: "balcony-to-digital",
    stop: "north",
    subject: [4.71, -2.95, -2.55],
    betweenFloors: true,
    title: ["Behind the Screen", "从二楼看屏幕背面"],
    alt: ["Translucent prints in front of a view down to the back of the Becoming Data screen and its floor stands", "透过半透明印刷品，从二楼看 Becoming Data 的屏幕背面和落地支架"],
    caption: ["From the balcony you can see the brackets and floor stands that hold the screen for Becoming Data in place.", "从二楼俯看，可以看到《Becoming Data》的屏幕背面，以及把它固定在展厅里的落地支架。"],
  },
  {
    slug: "upper-atrium-crossing",
    stop: "north",
    subject: [-6.8, -5.97, 2.33],
    title: ["Along the Upper Balcony", "沿二楼栏杆看"],
    alt: ["The second-floor corridor follows the curved railing, with suspended prints on one side and wall works on the other", "二楼走廊沿弧形栏杆延伸，一侧是悬挂肖像，另一侧是墙上作品"],
    caption: ["Looking along the second-floor corridor puts the suspended prints and the works on the outer wall in the same view.", "沿二楼走廊看，栏杆另一侧的悬挂印刷品和外墙作品同时进入视野。"],
  },
  {
    slug: "upper-window-wall",
    stop: "north",
    subject: [2.19, -6.35, 7.4],
    title: ["Window Work from the Side", "从侧面看窗边作品"],
    alt: ["An oblique view of a window image mounted on a second-floor gallery wall", "二楼墙面上的窗景图像，从侧面拍摄"],
    caption: ["The side view shows how the image sits out from the wall. Its frame casts a shadow on the surface behind it.", "从斜侧面可以看见图像与墙面的距离，以及边框投在墙上的影子。"],
    works: [52669343],
  },
  {
    slug: "upper-landscape",
    stop: "west",
    subject: [-8.84, -5.44, 4.85],
    title: ["Segmented Landscape", "分段的风景"],
    alt: ["Landscape images across stepped blocks on the floor of the second-floor west gallery", "二楼西侧展区里，分布在高低不同的台面上的风景图像"],
    caption: ["At close range, the edges of the blocks interrupt the landscape. The image changes as you walk around them.", "走近时，台面的边缘把风景分成几段。绕着作品走，画面各部分的关系也随之变化。"],
    works: ["segmented-landscape"],
  },
  {
    slug: "upper-west-gallery",
    stop: "west",
    subject: [-8.48, -5.9, -4.82],
    title: ["Folded Prints from the Side", "从侧面看折叠印刷品"],
    alt: ["Folded surfaces with small areas of colour, seen obliquely in the second-floor west gallery", "从二楼西侧展区的斜侧面看带有局部色彩的折叠印刷品"],
    caption: ["From the side, the printed image is broken up by the folds. Each angled surface catches the gallery light differently.", "从侧面看，折面把印刷图像分成几段。不同角度的表面各自反射展厅里的光。"],
    works: ["folded-prints"],
  },
  {
    slug: "upper-landing",
    stop: "landing",
    subject: [5.38, -6.53, 7.42],
    title: ["Stair Landing", "二楼楼梯平台"],
    alt: ["The flight of stairs opens onto the second-floor walkway beside the curved atrium railing", "楼梯通向二楼走廊，旁边是中庭的弧形栏杆"],
    caption: ["The staircase opens onto the upper walkway. Following the railing takes you past the framed works on the outer wall.", "走上楼梯就是二楼走廊。沿着栏杆走，可以看到外墙上一件件装裱的作品。"],
  },
];
