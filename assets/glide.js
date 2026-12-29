// On Home and Playground, one scroll glides from the first part to the next,
// and one scroll up glides back. Everything further down scrolls normally, as
// do phones, windows too small for the first part, keyboards, and visitors
// whose device asks for reduced motion.
const first = document.querySelector(".screen");
const next = first.nextElementSibling;
const bar = document.querySelector(".top");
const wide = matchMedia("(min-width: 44.01rem)");
const still = matchMedia("(prefers-reduced-motion: reduce)");

let gliding = false; // on the way
let coasting = false; // arrived, but a trackpad may still be sending the same swipe
let started = 0, lastWheel = 0, lastInput = 0, lastSize = 0, steady = 0, direction = 0;

// Where the page rests with the next part just under the menu bar
function restingPlace() {
  const top = next.getBoundingClientRect().top + scrollY - bar.offsetHeight;
  return Math.floor(Math.min(top, document.documentElement.scrollHeight - innerHeight));
}

function active() {
  return wide.matches && !still.matches && first.offsetHeight + bar.offsetHeight <= innerHeight + 24;
}

function glide(to) {
  gliding = coasting = true;
  started = performance.now();
  scrollTo({ top: to, behavior: "smooth" });
}

addEventListener("wheel", (event) => {
  if (!active() || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const now = performance.now(), size = Math.abs(event.deltaY);
  // A finished swipe fades away. A pause, a sudden push or a steady scroll means
  // the visitor wants to move again.
  // On a busy computer the fading swipe can stutter, so a short pause only counts
  // if the next push is no weaker.
  const pause = event.timeStamp - lastInput;
  const newSwipe = pause > 400 || (pause > 150 && size >= lastSize) || size > lastSize * 2.5 + 10;
  steady = size >= 20 && size >= lastSize ? steady + 1 : 0;
  lastWheel = now;
  lastInput = event.timeStamp;
  lastSize = size;
  direction = Math.sign(event.deltaY);

  if (gliding && now - started > 1200) gliding = false; // in case the browser never says it arrived
  if (!gliding && (newSwipe || (steady > 3 && now - started > 900))) coasting = false;
  if (gliding || coasting) {
    if (event.cancelable) event.preventDefault();
    return;
  }
  const rest = restingPlace();
  const down = direction > 0 && scrollY < rest - 1;
  const up = direction < 0 && scrollY > 0 && scrollY <= rest + 1;
  if ((down || up) && event.cancelable) {
    event.preventDefault();
    glide(down ? rest : 0);
  }
}, { passive: false });

// A long swipe up from further down can stop between the two parts: finish it.
addEventListener("scrollend", () => {
  const rest = restingPlace();
  if (gliding) gliding = false;
  else if (active() && performance.now() - lastWheel < 600 && scrollY > 1 && scrollY < rest - 1) glide(direction > 0 ? rest : 0);
});
