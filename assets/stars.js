// Draws one sky behind the whole site: white stars in the menu bar and footer,
// faint blue ones behind the page. It drifts as you scroll and slides when you
// change tab; brighter stars move more, so they look closer.
// It is decoration: the site works without it. Visitors whose device asks for
// reduced motion get stars that stay still.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const SKY = { width: 4000, height: Math.max(screen.height, 700) };
const AREA_PER_STAR = 1100; // px²: raise it for fewer stars
const PAGE_STRENGTH = 0.42; // how visible stars are behind the page, 0 to 1
const TAB_SHIFT = 700; // px the brightest stars slide per tab
const SLIDE_TIME = 0.6; // seconds

// The same "random" sky on every page and every visit.
let seed = 1969;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const stars = Array.from({ length: (SKY.width * SKY.height) / AREA_PER_STAR }, () => {
  const bright = random() ** 3; // a few bright stars, many faint ones
  return {
    x: random() * SKY.width,
    y: random() * SKY.height,
    bright,
    drift: 0.1 + 0.4 * bright,
    pace: 0.9 + random() * 2.2,
    phase: random() * 2 * Math.PI,
    colour: random() < 0.25 ? "#00a8e8" : "#ffffff",
  };
});

const page = document.createElement("div");
page.className = "sky";
document.body.prepend(page);

const bars = [page, ...document.querySelectorAll(".top, .bottom")].map((bar) => {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  bar.prepend(canvas);
  return { bar, canvas, pen: canvas.getContext("2d"), words: [] };
});

function resize() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  for (const item of bars) {
    const { bar, canvas, pen } = item;
    const edge = bar.getBoundingClientRect();
    item.words = [...bar.querySelectorAll("a, span")].map((word) => {
      const box = word.getBoundingClientRect();
      return { left: box.left - 4, right: box.right + 4, top: box.top - edge.top, bottom: box.bottom - edge.top };
    });
    canvas.width = bar.clientWidth * scale;
    canvas.height = bar.clientHeight * scale;
    pen.scale(scale, scale);
  }
  draw((still.matches ? 0 : Date.now() % 1e7) / 1000);
}

// Which tab the sky is at: a whole number at rest, in between while sliding.
function skyTab(now) {
  const change = window.tabChange ?? { from: 0, to: 0 };
  if (still.matches || change.from === change.to) return change.to;
  change.start ??= now;
  const t = Math.min(1, (now - change.start) / 1000 / SLIDE_TIME);
  if (t === 1) change.from = change.to;
  return change.from + (change.to - change.from) * (1 - (1 - t) ** 3);
}

function drawStar(pen, star, x, y, seconds, onPage, behind) {
  const wave = 0.5 + 0.5 * Math.sin(seconds * star.pace + star.phase);
  pen.globalAlpha = (onPage ? PAGE_STRENGTH : behind ? 0.3 : 1) * (0.5 + 0.5 * star.bright) * (0.25 + 0.75 * wave);
  pen.fillStyle = onPage ? "#00a8e8" : star.colour;
  pen.beginPath();
  pen.arc(x, y, 0.7 + 1.1 * star.bright, 0, 2 * Math.PI);
  pen.fill();
  if (star.bright > (onPage ? 0.75 : 0.5) && !behind) { // the brightest ones glint
    const reach = 2 + 9 * star.bright * wave;
    pen.globalAlpha *= 0.6;
    pen.fillRect(x - reach, y - 0.35, 2 * reach, 0.7);
    pen.fillRect(x - 0.35, y - reach, 0.7, 2 * reach);
  }
}

const wrap = (value, size) => ((value % size) + size) % size;
const skyX = (star, tab) => wrap(star.x - tab * TAB_SHIFT * (0.2 + 0.8 * star.bright), SKY.width);

// On phones the page's stars scroll with it (see .sky in style.css). The sky
// repeats down the page, and only the stretch near the screen is redrawn (or
// all of it, once, when nothing is meant to move).
function drawScrollingPage(pen, top, width, height, seconds, tab) {
  const from = still.matches ? 0 : Math.max(0, -top - 100);
  const to = still.matches ? height : Math.min(height, -top + screen.height + 100);
  pen.save();
  pen.beginPath();
  pen.rect(0, from, width, to - from);
  pen.clip();
  pen.clearRect(0, from, width, to - from);
  for (let tile = Math.floor(from / SKY.height); tile * SKY.height < to; tile++) {
    for (const star of stars) {
      const x = wrap(skyX(star, tab) + tile * 1300, SKY.width); // so repeats look different
      const y = star.y + tile * SKY.height;
      if (x <= width && y > from - 12 && y < to + 12) drawStar(pen, star, x, y, seconds, true, false);
    }
  }
  pen.restore();
}

function draw(seconds, tab = window.tabChange?.from ?? 0) {
  const scrolls = getComputedStyle(page).position === "absolute";
  for (const { bar, pen, words } of bars) {
    const { top, bottom, width, height } = bar.getBoundingClientRect();
    const onPage = bar === page;
    if (onPage && scrolls) {
      drawScrollingPage(pen, top, width, height, seconds, tab);
      continue;
    }
    if (!still.matches && (bottom < 0 || top > innerHeight)) continue;
    const scroll = still.matches ? 0 : scrollY;
    const offset = still.matches ? 0 : top;
    pen.clearRect(0, 0, width, height);
    for (const star of stars) {
      const x = skyX(star, tab);
      if (x > width) continue;
      const y = wrap(star.y - scroll * star.drift, SKY.height) - offset;
      if (y < -8 || y > height + 8) continue;
      // Keep stars faint behind words, so the words stay easy to read.
      const behind = words.some((w) => x > w.left && x < w.right && y > w.top && y < w.bottom);
      drawStar(pen, star, x, y, seconds, onPage, behind);
    }
  }
}

// Redraw at once while scrolling, and about 20 times a second otherwise.
let lastTime = 0, lastScroll = -1;
function loop(now) {
  if (still.matches) return draw(0, skyTab(now));
  const tab = skyTab(now);
  if (scrollY !== lastScroll || !Number.isInteger(tab) || now - lastTime > 50) {
    // Clock time, so the twinkling carries on from one page to the next.
    draw((Date.now() % 1e7) / 1000, tab);
    lastTime = now;
    lastScroll = scrollY;
  }
  requestAnimationFrame(loop);
}

const watcher = new ResizeObserver(resize);
bars.forEach(({ bar }) => watcher.observe(bar));
document.fonts.ready.then(resize); // words change width when the font arrives
still.addEventListener("change", () => requestAnimationFrame(loop));
requestAnimationFrame(loop);
