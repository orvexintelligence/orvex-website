const stage = document.querySelector(".orbital-stage");
if (stage) {
  let loaded = false;
  new IntersectionObserver(([entry]) => {
    window.dispatchEvent(new CustomEvent("fusion-orbit-visible", {detail: entry.isIntersecting}));
    if (entry.isIntersecting && !loaded) { loaded = true; import("./three-scene.js"); }
  }).observe(stage);
}
