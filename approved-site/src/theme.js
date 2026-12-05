// A review URL selects the experiment; it never changes the default or saves a preference.
export function applyPreviewTheme(search = window.location.search) {
  const dark = new URLSearchParams(search).get("tema") === "escuro";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#1c1c19" : "#F6F4EF");
}

export function brandLogo() {
  return document.documentElement.dataset.theme === "dark"
    ? "/img/logos/riegos-dev-ponto-dark.svg"
    : "/img/logos/riegos-dev-ponto.svg";
}
