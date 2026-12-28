// Fills the menu bar and footer with stars. Both are windows onto one sky that
// drifts as you scroll; brighter stars drift faster, so they look closer.
// It is decoration: without it the bars are plain navy. Visitors whose device
// asks for reduced motion get stars that stay still.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const SKY = { width: 4000, height: Math.max(screen.height, 700) };
const AREA_PER_STAR = 1100; // px²: raise it for fewer stars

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

const bars = [...document.querySelectorAll(".top, .bottom")].map((bar) => {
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
  draw(0);
}

function draw(seconds) {
  for (const { bar, pen, words } of bars) {
    const { top, bottom, width, height } = bar.getBoundingClientRect();
    if (!still.matches && (bottom < 0 || top > innerHeight)) continue;
    const scroll = still.matches ? 0 : scrollY;
    const offset = still.matches ? 0 : top;
    pen.clearRect(0, 0, width, height);
    for (const star of stars) {
      if (star.x > width) continue;
      const inSky = (((star.y - scroll * star.drift) % SKY.height) + SKY.height) % SKY.height;
      const y = inSky - offset;
      if (y < -8 || y > height + 8) continue;
      const wave = 0.5 + 0.5 * Math.sin(seconds * star.pace + star.phase);
      // Keep stars faint behind words, so the words stay easy to read.
      const behind = words.some((w) => star.x > w.left && star.x < w.right && y > w.top && y < w.bottom);
      pen.globalAlpha = (behind ? 0.3 : 1) * (0.5 + 0.5 * star.bright) * (0.25 + 0.75 * wave);
      pen.fillStyle = star.colour;
      pen.beginPath();
      pen.arc(star.x, y, 0.7 + 1.1 * star.bright, 0, 2 * Math.PI);
      pen.fill();
      if (star.bright > 0.5 && !behind) { // the brightest ones glint
        const reach = 2 + 9 * star.bright * wave;
        pen.globalAlpha *= 0.6;
        pen.fillRect(star.x - reach, y - 0.35, 2 * reach, 0.7);
        pen.fillRect(star.x - 0.35, y - reach, 0.7, 2 * reach);
      }
    }
  }
}

// Redraw at once while scrolling, and about 20 times a second otherwise.
let lastTime = 0, lastScroll = -1;
function loop(now) {
  if (still.matches) return draw(0);
  if (scrollY !== lastScroll || now - lastTime > 50) {
    draw(now / 1000);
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
