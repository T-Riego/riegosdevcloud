import "../styles/project-effects.css";

const clamp = (value) => Math.min(1, Math.max(0, value));

export function installProjectEffects() {
  const cards = [
    ...document.querySelectorAll(".riegos-project-grid > .riegos-project"),
  ];
  const touch = matchMedia("(hover: none), (pointer: coarse)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  let frame = 0;
  let active;
  let listeners;
  const resize = new ResizeObserver(schedule);

  function clear() {
    active?.classList.remove("rd-tilt", "rd-reading");
    active = null;
  }

  function move(event) {
    if (event.pointerType !== "mouse") return;
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    const x = clamp((event.clientX - box.left) / box.width);
    const y = clamp((event.clientY - box.top) / box.height);
    card.style.setProperty("--rd-center", card.clientWidth / 2 + "px");
    card.style.setProperty("--rd-dx", (x - 0.5) * 6 + "px");
    card.style.setProperty("--rd-dy", (y - 0.5) * 4 + "px");
    card.style.setProperty("--rd-x", x * 100 + "%");
    card.style.setProperty("--rd-y", y * 100 + "%");
    card.style.setProperty("--rd-rx", (0.5 - y) * 3 + "deg");
    card.style.setProperty("--rd-ry", (x - 0.5) * 4 + "deg");
    if (active !== card) {
      clear();
      active = card;
      card.classList.add("rd-tilt");
    }
  }

  function update() {
    frame = 0;
    const center = innerHeight / 2;
    const bounds = cards.map((card) => card.getBoundingClientRect());
    // Measure actual rows so a final unpaired card gets its full turn.
    const row = bounds.find((box) => box.top <= center && center < box.bottom);
    if (!row) return clear();
    const peers = cards.filter((_, i) => Math.abs(bounds[i].top - row.top) < 1);
    const position = clamp((center - row.top) / row.height) * peers.length;
    const index = Math.min(peers.length - 1, Math.floor(position));
    const card = peers[index];
    if (active !== card) {
      clear();
      active = card;
      card.classList.add("rd-reading");
    }
    card.style.setProperty("--rd-scroll", (position - index) * 360 + "deg");
  }

  function schedule() {
    if (!frame && touch.matches && !reduced.matches)
      frame = requestAnimationFrame(update);
  }

  function stop() {
    listeners?.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    clear();
  }

  function configure() {
    stop();
    if (reduced.matches) return;
    listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    if (touch.matches) {
      window.addEventListener("scroll", schedule, options);
      window.addEventListener("resize", schedule, options);
      resize.observe(document.body);
      cards.forEach((card) => resize.observe(card));
      schedule();
    } else if (mouse.matches) {
      for (const card of cards) {
        card.addEventListener("pointermove", move, options);
        card.addEventListener("pointerleave", clear, options);
        card.addEventListener("pointercancel", clear, options);
        card.addEventListener("click", clear, options);
      }
      window.addEventListener("blur", clear, options);
    }
  }

  const queries = [touch, mouse, reduced];
  queries.forEach((query) => query.addEventListener("change", configure));
  configure();
  return () => {
    queries.forEach((query) => query.removeEventListener("change", configure));
    stop();
  };
}
