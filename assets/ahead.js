// Fetches the other tabs in advance, so they are ready when you click. GitHub
// lets browsers keep a page for 10 minutes; after that, pointing at a tab
// fetches it again.
const links = [...document.querySelectorAll(".top .links a[href$='.html']:not([aria-current])")];
const fetched = new Map();

function fetchAhead(url) {
  if (navigator.connection?.saveData || performance.now() - (fetched.get(url) ?? -Infinity) < 9 * 60 * 1000) return;
  fetched.set(url, performance.now());
  fetch(url, { priority: "low" }).catch(() => fetched.delete(url));
}

addEventListener("load", () => setTimeout(() => links.forEach((link) => fetchAhead(link.href)), 300));
for (const link of links) {
  for (const sign of ["pointerenter", "touchstart", "focus"]) link.addEventListener(sign, () => fetchAhead(link.href), { passive: true });
}
