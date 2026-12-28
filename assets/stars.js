// Fills the menu bar and footer with stars. Both are windows onto one sky that
// drifts as you scroll; brighter stars drift faster, so they look closer.
// It is decoration: without it the bars are plain navy. Visitors whose device
// asks for reduced motion get stars that stay still.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const SKY = { width: 4000, height: Math.max(screen.height, 700) };
const AREA_PER_STAR = 2200; // px²: raise it for fewer stars

// The same "random" sky on every page and every visit.
let seed = 1969;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const stars = Array.from({ length: (SKY.width * SKY.height) / AREA_PER_STAR }, () => {
  const bright = random() ** 4; // a few bright stars, many faint ones
  return {
    x: random() * SKY.width,
    y: random() * SKY.height,
    bright,
    drift: 0.1 + 0.4 * bright,
    pace: 0.6 + random() * 1.6,
    phase: random() * 2 * Math.PI,
    colour: random() < 0.25 ? "#00a8e8" : "#ffffff",
  };
});

const bars = [...document.querySelectorAll(".top, .bottom")].map((bar) => {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  bar.prepend(canvas);
  return { bar, canvas, pen: canvas.getContext("2d") };
});

function resize() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  for (const { bar, canvas, pen } of bars) {
    canvas.width = bar.clientWidth * scale;
    canvas.height = bar.clientHeight * scale;
    pen.scale(scale, scale);
  }
  draw(0);
}

function draw(seconds) {
  for (const { bar, pen } of bars) {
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
      pen.globalAlpha = (0.35 + 0.6 * star.bright) * (0.4 + 0.6 * wave);
      pen.fillStyle = star.colour;
      pen.beginPath();
      pen.arc(star.x, y, 0.6 + star.bright, 0, 2 * Math.PI);
      pen.fill();
      if (star.bright > 0.6) { // the brightest ones glint
        const reach = 3 + 5 * wave;
        pen.globalAlpha *= 0.45;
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
still.addEventListener("change", () => requestAnimationFrame(loop));
requestAnimationFrame(loop);
