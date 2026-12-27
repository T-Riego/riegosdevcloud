import { installMenu } from "./mobile-menu.js";
import "./animations/action-touch.js";
import "./legal.js";

installMenu(document.querySelector(".inner-nav"));

const host = document.querySelector(".pipop-live");
const button = host.querySelector("button");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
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
    } finally {
      loading = false;
    }
  }
  if (scene && enabled() && !failed) {
    scene.start();
    button.hidden = false;
  }
}

button.addEventListener("click", () => scene?.react());
motion.addEventListener("change", sync);
document.addEventListener("visibilitychange", sync);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(host);
