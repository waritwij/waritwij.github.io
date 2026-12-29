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
const SLIDE_TIME = 0.45; // seconds
const SPARE = 300; // px of stars kept ready above and below the screen on phones

// The same "random" sky on every page and every visit.
let seed = 1969;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const wrap = (value, size) => ((value % size) + size) % size;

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

const skies = [page, ...document.querySelectorAll(".top, .bottom")].map((el) => {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  el.prepend(canvas);
  return { el, canvas, pen: canvas.getContext("2d"), words: [], width: 0, height: 0, start: 0, across: {} };
});

// On phones the page's stars scroll with it (see .sky in style.css). A canvas as
// long as the page would be slow, so a shorter one follows the screen along.
let scrollsWithPage = false;

function resize() {
  scrollsWithPage = getComputedStyle(page).position === "absolute";
  for (const sky of skies) {
    const { el, canvas, pen } = sky;
    const edge = el.getBoundingClientRect();
    sky.words = [...el.querySelectorAll("a, span")].map((word) => {
      const box = word.getBoundingClientRect();
      return { left: box.left - 4, right: box.right + 4, top: box.top - edge.top, bottom: box.bottom - edge.top };
    });
    sky.width = el.clientWidth;
    sky.height = el.clientHeight;
    sky.across = {};
    if (el === page) {
      if (scrollsWithPage && !still.matches) sky.height = Math.min(sky.height, screen.height + 2 * SPARE);
      sky.start = 0;
      canvas.style.top = "0";
      canvas.style.height = `${sky.height}px`;
    }
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = sky.width * scale;
    canvas.height = sky.height * scale;
    pen.scale(scale, scale);
  }
  draw(skyTab(performance.now()), true);
}

// Stamping a ready-made dot is quicker than drawing a circle each time.
const dots = Object.fromEntries(["#00a8e8", "#ffffff"].map((colour) => {
  const dot = document.createElement("canvas");
  dot.width = dot.height = 16;
  const pen = dot.getContext("2d");
  pen.fillStyle = colour;
  pen.arc(8, 8, 8, 0, 2 * Math.PI);
  pen.fill();
  return [colour, dot];
}));

function drawStar(pen, star, x, y, seconds, onPage, behind) {
  const wave = 0.5 + 0.5 * Math.sin(seconds * star.pace + star.phase);
  const colour = onPage ? "#00a8e8" : star.colour, r = 0.7 + 1.1 * star.bright;
  pen.globalAlpha = (onPage ? PAGE_STRENGTH : behind ? 0.3 : 1) * (0.5 + 0.5 * star.bright) * (0.25 + 0.75 * wave);
  pen.drawImage(dots[colour], x - r, y - r, 2 * r, 2 * r);
  if (star.bright > (onPage ? 0.75 : 0.5) && !behind) { // the brightest ones glint
    const reach = 2 + 9 * star.bright * wave;
    pen.globalAlpha *= 0.6;
    pen.fillStyle = colour;
    pen.fillRect(x - reach, y - 0.35, 2 * reach, 0.7);
    pen.fillRect(x - 0.35, y - reach, 0.7, 2 * reach);
  }
}

// The stars within a sky's width, worked out again only when something slides.
function starsAcross(sky, tab, shift = 0) {
  if (sky.across.tab !== tab) sky.across = { tab };
  return (sky.across[shift] ??= stars.flatMap((star) => {
    const x = wrap(star.x - tab * TAB_SHIFT * (0.2 + 0.8 * star.bright) + shift, SKY.width);
    return x <= sky.width ? [{ star, x }] : [];
  }));
}

function drawScrollingPage(sky, seconds, tab) {
  const { canvas, pen, width, height } = sky;
  sky.start = still.matches ? 0 : Math.max(0, Math.min(scrollY - SPARE, page.clientHeight - height));
  canvas.style.top = `${sky.start}px`;
  pen.clearRect(0, 0, width, height);
  for (let tile = Math.floor(sky.start / SKY.height); tile * SKY.height < sky.start + height; tile++) {
    for (const { star, x } of starsAcross(sky, tab, tile * 1300)) { // shifted, so repeats look different
      const y = star.y + tile * SKY.height - sky.start;
      if (y > -12 && y < height + 12) drawStar(pen, star, x, y, seconds, true, false);
    }
  }
}

function draw(tab, withPage) {
  // Clock time, so the twinkling carries on from one page to the next.
  const seconds = still.matches ? 0 : (Date.now() % 1e7) / 1000;
  for (const sky of skies) {
    const { el, pen, words, width, height } = sky;
    const onPage = el === page;
    if (onPage && !withPage) continue;
    if (onPage && scrollsWithPage) {
      drawScrollingPage(sky, seconds, tab);
      continue;
    }
    const { top, bottom } = el.getBoundingClientRect();
    if (!still.matches && (bottom < 0 || top > innerHeight)) continue;
    const scroll = still.matches ? 0 : scrollY;
    const offset = still.matches ? 0 : top;
    pen.clearRect(0, 0, width, height);
    for (const { star, x } of starsAcross(sky, tab)) {
      const y = wrap(star.y - scroll * star.drift, SKY.height) - offset;
      if (y < -8 || y > height + 8) continue;
      // Keep stars faint behind words, so the words stay easy to read.
      const behind = words.some((w) => x > w.left && x < w.right && y > w.top && y < w.bottom);
      drawStar(pen, star, x, y, seconds, onPage, behind);
    }
  }
}

// Which tab the sky is at: a whole number at rest, in between while sliding.
function skyTab(now) {
  const change = window.tabChange ?? { from: 0, to: 0 };
  if (still.matches || change.from === change.to) return change.to;
  change.start ??= now;
  const t = Math.max(0, Math.min(1, (now - change.start) / 1000 / SLIDE_TIME));
  if (t === 1) change.from = change.to;
  return change.from + (change.to - change.from) * (1 - (1 - t) ** 3);
}

// Redraws on every frame while scrolling or sliding. Otherwise it sleeps between
// twinkles: about 15 a second in the bars, and 5 behind the page, where the big
// canvas costs the most.
let lastScroll = -1, turn = 0, frame = 0, timer = 0;

function next(soon) {
  clearTimeout(timer);
  if (soon) frame ||= requestAnimationFrame(loop);
  else timer = setTimeout(() => next(true), 58);
}

function loop(now) {
  frame = 0;
  const tab = skyTab(now), sliding = !Number.isInteger(tab), scrolled = scrollY !== lastScroll;
  // On phones the page's stars are already moving with it, so only redraw them
  // when the screen nears the end of the ones that are ready.
  const { start, height } = skies[0];
  const ready = scrollsWithPage && scrollY > start - 1 + (start && 100) && scrollY + screen.height < start + height - 100;
  const resting = turn++ % 3 === 0 && !scrolled;
  draw(tab, sliding || resting || (scrolled && !ready));
  lastScroll = scrollY;
  if (!still.matches) next(sliding || scrolled);
}

const watcher = new ResizeObserver(resize);
skies.forEach(({ el }) => watcher.observe(el));
document.fonts.ready.then(resize); // words change width when the font arrives
still.addEventListener("change", () => { resize(); next(true); });
addEventListener("scroll", () => { if (!still.matches) next(true); }, { passive: true });
addEventListener("pageshow", () => next(true)); // the Back button slides too
next(true);
