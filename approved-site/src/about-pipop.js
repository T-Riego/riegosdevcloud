import { installMenu } from "./mobile-menu.js";
import "./animations/action-touch.js";
import "./legal.js";

installMenu(document.querySelector(".inner-nav"));

const host = document.querySelector(".pipop-live");
const button = host.querySelector("button");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const mobile = matchMedia("(max-width: 760px), (pointer: coarse)");
let activated = !mobile.matches;
let pendingReaction = false;
let visible = false;
let scene;
let loading = false;
let failed = false;

function enabled() {
  return (
    visible &&
    !document.hidden &&
    !motion.matches &&
    !navigator.connection?.saveData
  );
}

async function sync() {
  if (!enabled()) {
    scene?.pause();
    button.hidden = true;
    return;
  }
  if (failed || loading) return;
  button.hidden = false;
  if (!activated) return;
  if (!scene) {
    loading = true;
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!context) throw new Error("WebGL 2 indisponível");
      const { createPipop } = await import("./pipop-growth.js");
      scene = await createPipop(canvas, context, host);
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        scene.pause();
        failed = true;
        button.hidden = true;
      });
      canvas.addEventListener("webglcontextrestored", () => {
        failed = false;
        sync();
      });
    } catch {
      failed = true;
      button.hidden = true;
    } finally {
      loading = false;
    }
  }
  if (scene && enabled() && !failed) {
    scene.start();
    if (pendingReaction) scene.react();
    pendingReaction = false;
    button.hidden = false;
  }
}

// Keep the lightweight pose while reading. Load the interactive rig on intent.
function activate() {
  if (activated) return;
  activated = true;
  requestAnimationFrame(() => sync());
}
if (!activated) {
  const events = new AbortController();
  function firstInteraction(event) {
    if (event.target.closest?.("header")) return;
    events.abort();
    activate();
  }
  for (const type of ["pointerdown", "keydown", "scroll"]) {
    window.addEventListener(type, firstInteraction, {
      passive: true,
      signal: events.signal,
    });
  }
  mobile.addEventListener("change", firstInteraction, { signal: events.signal });
}
button.addEventListener("click", () => {
  if (scene) scene.react();
  else {
    pendingReaction = true;
    activate();
  }
});
motion.addEventListener("change", sync);
document.addEventListener("visibilitychange", sync);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(host);
