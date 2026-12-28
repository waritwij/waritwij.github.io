// Turns each <svg class="string"> into lines you can pluck.
// It is decoration: the page works without it, and it stays still for
// visitors whose device asks for reduced motion.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const WAVES = 12; // how many overtones make up the vibration
const REACH = 26; // how close (px) the pointer must be to catch a line

for (const svg of document.querySelectorAll(".string")) {
  const lines = [...svg.querySelectorAll("path")].map((path) => ({
    path, waves: null, start: 0, held: null,
  }));
  let width, height, running = false, last = null;

  const restY = (i) => (height * (i + 1)) / (lines.length + 1);
  const draw = (i, points) =>
    lines[i].path.setAttribute("d", "M" + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L"));

  function measure() {
    ({ width, height } = svg.getBoundingClientRect());
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    lines.forEach((line, i) => {
      line.waves = line.held = null;
      draw(i, [[0, restY(i)], [width, restY(i)]]);
    });
  }

  // Release a line pulled `pull` pixels away at `x`: the shape is a triangle,
  // and these are the sine waves that add up to it.
  function release(line, x, pull) {
    const p = Math.min(0.97, Math.max(0.03, x / width));
    line.waves = Array.from({ length: WAVES }, (_, k) => {
      const n = k + 1;
      return (2 * pull * Math.sin(n * Math.PI * p)) / (n * n * Math.PI ** 2 * p * (1 - p));
    });
    line.held = null;
    line.start = performance.now();
    if (!running) { running = true; requestAnimationFrame(frame); }
  }

  function frame(now) {
    running = false;
    lines.forEach((line, i) => {
      if (!line.waves) return;
      const t = Math.max(0, now - line.start) / 1000;
      const done = t > 4;
      const sizes = line.waves.map((a, k) => done ? 0 : a * Math.cos((k + 1) * 17 * t) * Math.exp(-(1.1 + 0.35 * k) * t));
      const points = [];
      for (let s = 0; s <= 120; s++) {
        const u = s / 120;
        points.push([u * width, restY(i) + sizes.reduce((sum, a, k) => sum + a * Math.sin((k + 1) * Math.PI * u), 0)]);
      }
      draw(i, points);
      if (done) line.waves = null; else running = true;
    });
    if (running) requestAnimationFrame(frame);
  }

  const place = (e) => {
    const box = svg.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  function move(e) {
    if (still.matches) return;
    const { x, y } = place(e);
    const limit = (height / (lines.length + 1)) * 0.8;
    lines.forEach((line, i) => {
      const pull = y - restY(i);
      const crossed = last && (last.y - restY(i)) * pull < 0;
      if (line.held === null && (crossed || Math.abs(pull) < REACH / lines.length)) {
        line.held = 0;
        line.waves = null;
      }
      if (line.held === null) return;
      if (Math.abs(pull) > limit) return release(line, x, Math.sign(pull) * limit);
      line.held = pull;
      draw(i, [[0, restY(i)], [x, y], [width, restY(i)]]);
    });
    last = { x, y };
  }

  function letGo() {
    lines.forEach((line) => { if (line.held !== null) release(line, last.x, line.held); });
    last = null;
  }

  svg.addEventListener("pointerdown", move);
  svg.addEventListener("pointermove", move);
  for (const end of ["pointerup", "pointerleave", "pointercancel"]) svg.addEventListener(end, letGo);

  // Resize only when the width changes, so phone toolbars don't interrupt it.
  new ResizeObserver(() => { if (svg.clientWidth !== Math.round(width)) measure(); }).observe(svg);
  measure();

  // One gentle pluck on arrival hints that the line can be played with.
  if (!still.matches) lines.forEach((line, i) => release(line, width * (0.25 + 0.2 * i), Math.min(36, height / (lines.length + 1) * 0.7)));
}
