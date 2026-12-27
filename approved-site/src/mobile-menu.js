import "./styles/mobile-menu.css";

export function installMenu(links) {
  if (!links) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "rd-menu-toggle";
  links.id ||= "rd-links";
  button.setAttribute("aria-controls", links.id);
  const bars = document.createElement("span");
  bars.setAttribute("aria-hidden", "true");
  button.append(bars);

  const events = new AbortController();
  const options = { signal: events.signal };
  const compact = matchMedia("(max-width: 1200px)");
  function setOpen(open) {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  }
  function outside(event) {
    if (!links.contains(event.target) && !button.contains(event.target)) setOpen(false);
  }
  setOpen(false);
  links.before(button);
  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"), options);
  links.addEventListener("click", () => setOpen(false), options);
  document.addEventListener("pointerdown", outside, options);
  document.addEventListener("focusin", outside, options);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      button.focus();
    }
  }, options);
  compact.addEventListener("change", () => setOpen(false), options);
  window.addEventListener("pageshow", () => setOpen(false), options);
  return () => {
    events.abort();
    button.remove();
  };
}
