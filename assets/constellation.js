// Draws the exoplanet of the week (from exoplanets.js) and lets you nudge its
// constellation: stars lean towards the pointer, settle back afterwards, and
// the nearest one shows its name. Visitors whose device asks for reduced
// motion still get the names, but nothing moves.
import { planets } from "./exoplanets.js";

const still = matchMedia("(prefers-reduced-motion: reduce)");
const figure = document.querySelector(".constellation");
const svg = figure.querySelector("svg");
const REACH = 190; // how far away (in drawing units) stars feel the pointer
const PULL = 0.25; // how far they lean towards it, 0 to 1
const STIFFNESS = 260; // higher returns faster
const DAMPING = 32; // higher wobbles less; about 2 x the square root of STIFFNESS stops it entirely

const FIRST_MONDAY = Date.UTC(2026, 11, 28); // the week the list starts from
const week = Math.floor((Date.now() - FIRST_MONDAY) / (7 * 24 * 60 * 60 * 1000));
const now = planets[((week % planets.length) + planets.length) % planets.length];

function add(parent, tag, attributes = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  return parent.appendChild(el);
}

svg.setAttribute("aria-label", `The constellation ${now.constellation}, with the position of ${now.planet} marked`);
const lineEls = now.lines.map(() => add(svg, "line"));
const stars = now.stars.map(([x, y, size, name]) => {
  const el = add(svg, "g", { "data-name": name });
  add(el, "circle", { r: size });
  return { el, name, x, y, dx: 0, dy: 0, vx: 0, vy: 0 };
});
const lines = now.lines.map(([from, to], i) => ({ el: lineEls[i], from: stars[from], to: stars[to] }));

const host = add(svg, "g", { "data-name": now.planet });
add(host, "circle", { class: "host", r: 6 });
add(host, "circle", { class: "orbit", r: 20 });
const planet = add(host, "circle", { class: "planet", cx: 20, r: 4 });
// One day passes each second, within limits that are comfortable to watch.
planet.style.animationDuration = `${Math.min(30, Math.max(1.5, now.days))}s`;
stars.push({ el: host, name: now.planet, x: now.host[0], y: now.host[1], dx: 0, dy: 0, vx: 0, vy: 0 });
const label = add(svg, "text");

figure.querySelector("[data-planet]").textContent = now.planet;
figure.querySelector("[data-fact]").textContent = now.fact;
figure.querySelector("[data-numbers]").textContent =
  `In ${now.constellation}, ${now.distance} away. A year there lasts ${now.year}.`;

let pointer = null, running = false, last = 0;

function draw() {
  for (const s of stars) s.el.setAttribute("transform", `translate(${s.x + s.dx} ${s.y + s.dy})`);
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
  for (const s of stars) {
    let goalX = 0, goalY = 0;
    if (pointer) {
      const x = pointer.x - s.x, y = pointer.y - s.y;
      const pull = PULL * Math.max(0, 1 - Math.hypot(x, y) / REACH);
      goalX = x * pull;
      goalY = y * pull;
    }
    s.vx += ((goalX - s.dx) * STIFFNESS - s.vx * DAMPING) * dt;
    s.vy += ((goalY - s.dy) * STIFFNESS - s.vy * DAMPING) * dt;
    s.dx += s.vx * dt;
    s.dy += s.vy * dt;
    if (Math.hypot(s.vx, s.vy) > 0.5 || Math.hypot(goalX - s.dx, goalY - s.dy) > 0.1) moving = true;
  }
  if (!moving && !pointer) for (const s of stars) s.dx = s.dy = s.vx = s.vy = 0;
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
  for (const s of stars) {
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

draw();
figure.hidden = false;
