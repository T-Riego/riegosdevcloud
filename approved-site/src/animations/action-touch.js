// Some touch browsers delay :active until the finger lifts.
let pressed;
function release(event) {
  if (!pressed || (event.pointerId != null && event.pointerId !== pressed.id)) return;
  pressed.link.removeAttribute("data-rd-pressed");
  pressed = undefined;
}
if (typeof window !== "undefined") {
  const passive = { passive: true, capture: true };
  window.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.pointerType !== "touch") return;
    const link = event.target.closest?.("a.rd-action, button.rd-action, .about a.pill");
    if (!link) return;
    pressed = { link, id: event.pointerId };
    link.setAttribute("data-rd-pressed", "");
  }, passive);
  for (const type of ["pointerup", "pointercancel", "blur", "pagehide"]) {
    window.addEventListener(type, release, type.startsWith("pointer") ? passive : false);
  }
}
