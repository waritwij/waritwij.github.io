// Lets you nudge the constellation on the home page: stars lean towards the
// pointer, spring back afterwards, and the nearest one shows its name.
// Without this file it is a still drawing. Visitors whose device asks for
// reduced motion still get the names, but nothing moves.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const svg = document.querySelector(".constellation svg");
const label = svg.querySelector("text");
const REACH = 190; // how far away (in drawing units) stars feel the pointer

const stars = new Map([...svg.querySelectorAll("[data-star]")].map((el) => [el.dataset.star, {
  el, name: el.dataset.name, x: +el.dataset.x, y: +el.dataset.y, dx: 0, dy: 0, vx: 0, vy: 0,
}]));
const lines = [...svg.querySelectorAll("line")].map((el) => ({
  el, from: stars.get(el.dataset.from), to: stars.get(el.dataset.to),
}));

let pointer = null, running = false, last = 0;

function draw() {
  for (const s of stars.values()) s.el.setAttribute("transform", `translate(${s.x + s.dx} ${s.y + s.dy})`);
  for (const { el, from, to } of lines) {
    el.setAttribute("x1", from.x + from.dx);
    el.setAttribute("y1", from.y + from.dy);
    el.setAttribute("x2", to.x + to.dx);
    el.setAttribute("y2", to.y + to.dy);
  }
}

function step(now) {
  const dt = Math.min(0.03, (now - last) / 1000);
  last = now;
  let moving = false;
  for (const s of stars.values()) {
    let goalX = 0, goalY = 0;
    if (pointer) {
      const x = pointer.x - s.x, y = pointer.y - s.y;
      const pull = 0.5 * Math.max(0, 1 - Math.hypot(x, y) / REACH);
      goalX = x * pull;
      goalY = y * pull;
    }
    s.vx += ((goalX - s.dx) * 110 - s.vx * 6) * dt;
    s.vy += ((goalY - s.dy) * 110 - s.vy * 6) * dt;
    s.dx += s.vx * dt;
    s.dy += s.vy * dt;
    if (Math.hypot(s.vx, s.vy) > 0.5 || Math.hypot(goalX - s.dx, goalY - s.dy) > 0.1) moving = true;
  }
  if (!moving && !pointer) for (const s of stars.values()) s.dx = s.dy = s.vx = s.vy = 0;
  draw();
  running = moving;
  if (running) requestAnimationFrame(step);
}

function wake() {
  if (running || still.matches) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(step);
}

function showName() {
  let nearest = null, distance = 70;
  for (const s of stars.values()) {
    const d = Math.hypot(pointer.x - s.x, pointer.y - s.y);
    if (d < distance) [nearest, distance] = [s, d];
  }
  label.textContent = nearest ? nearest.name : "";
  if (!nearest) return;
  const { width } = svg.viewBox.baseVal;
  const unit = width / svg.clientWidth; // keeps the name the same size on any screen
  label.setAttribute("font-size", 16 * unit);
  label.setAttribute("text-anchor", nearest.x > width * 0.8 ? "end" : nearest.x < width * 0.2 ? "start" : "middle");
  label.setAttribute("x", nearest.x);
  label.setAttribute("y", nearest.y - 20 * unit);
}

function move(event) {
  const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  pointer = { x: at.x, y: at.y };
  showName();
  wake();
}

function leave() {
  pointer = null;
  label.textContent = "";
  wake();
}

svg.addEventListener("pointerdown", move);
svg.addEventListener("pointermove", move);
svg.addEventListener("pointerleave", leave);
svg.addEventListener("pointercancel", leave);
