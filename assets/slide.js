// Works out which way the pages slide when you change tab. It loads in <head>
// so that the direction is known before the page appears.
{
  const tabs = ["index", "research", "teaching", "playground"];
  const file = location.pathname.split("/").pop().replace(/\.html$/, "") || "index";
  const here = tabs.indexOf(file);

  function arrive() {
    let before = null;
    try {
      before = sessionStorage.getItem("tab");
      if (here >= 0) sessionStorage.setItem("tab", here);
    } catch { /* storage is blocked: pages change without sliding */ }
    const from = before === null || here < 0 ? here : Number(before);
    // stars.js reads this to slide the sky along with the page.
    window.tabChange = { from: Math.max(from, 0), to: Math.max(here, 0), start: null };
    document.documentElement.dataset.slide = here > from ? "forward" : here < from ? "back" : "none";
  }

  arrive();
  addEventListener("pageshow", (event) => { if (event.persisted) arrive(); });
}
