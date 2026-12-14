const stage = document.querySelector(".orbital-stage");
if (stage) {
  const fallback=()=>stage.classList.add("no-webgl");
  stage.querySelector("canvas").addEventListener("webglcontextlost",fallback);
  let loaded = false;
  new IntersectionObserver(([entry]) => {
    window.dispatchEvent(new CustomEvent("fusion-orbit-visible", {detail: entry.isIntersecting}));
    if (entry.isIntersecting && !loaded) { loaded = true; if (!window.WebGL2RenderingContext) return fallback(); import("./three-scene.js?v=6").catch(fallback); }
  }).observe(stage);
}
