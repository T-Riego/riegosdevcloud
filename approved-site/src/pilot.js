const ga = import.meta.env.VITE_GA4_ID || "";
const key = "rd.metrics.v1";
let active = false;
function tag() {
  window.dataLayer.push(arguments);
}
function choice() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function path() {
  const allowed = ["/", "/sobre", "/solucoes", "/automacao", "/calculadora-rampa", "/privacidade", "/termos", "/exclusao-de-dados", "/artigos", "/cotacao-protecao-veicular-whatsapp", "/reformular-site-google", "/portfolio-serginho-barbosa"];
  return (
    location.origin +
    (allowed.includes(location.pathname) ? location.pathname : "/")
  );
}
export function sendMetric(event) {
  if (!active || event.event_name === "page_viewed") return;
  const params = { page_location: path(), page_referrer: referrer() };
  if (event.event_name === "whatsapp_clicked")
    params.cta_location = event.cta_location;
  else if (event.event_name === "nav_clicked") {
    if (
      !["topo", "onde", "growth", "projetos", "contato"].includes(
        event.target_id,
      )
    )
      return;
    params.target_id = event.target_id;
  } else if (event.event_name === "outbound_link_clicked")
    params.destination_type = "instagram";
  else return;
  tag("event", event.event_name, params);
}
function referrer() {
  try {
    return new URL(document.referrer).origin + "/";
  } catch {
    return "";
  }
}
export function startPilot(startClarity) {
  if (!/^G-[A-Z0-9]{6,16}$/.test(ga)) return startClarity();
  const box = document.createElement("aside");
  box.setAttribute("aria-label", "Preferências de métricas");
  box.style.cssText =
    "background:#1c1c19;color:#fff5df;padding:16px;text-align:center;font:15px/1.5 system-ui;position:relative;z-index:10000";
  document.body.append(box);
  function button(label, fn) {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.style.cssText =
      "margin:6px;border:1px solid #ff713d;padding:9px 14px;color:#fff5df;background:#1c1c19;cursor:pointer!important";
    btn.onclick = fn;
    box.append(btn);
  }
  function activate() {
    if (active) return;
    active = true;
    window.dataLayer ||= [];
    tag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    tag("set", {
      page_location: path(),
      page_referrer: referrer(),
      send_page_view: false,
    });
    tag("js", new Date());
    const campaign = {};
    const query = new URLSearchParams(location.search);
    for (const name of ["source", "medium", "campaign"]) {
      const value = query.get("utm_" + name);
      if (
        value &&
        /^[a-z][a-z0-9_-]{0,49}$/i.test(value) &&
        !/\d{6}/.test(value)
      )
        campaign[name === "campaign" ? "campaign_name" : "campaign_" + name] =
          value;
    }
    tag("config", ga, {
      ...campaign,
      send_page_view: false,
      page_location: path(),
      page_referrer: referrer(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    tag("event", "page_view", {
      page_location: path(),
      page_referrer: referrer(),
    });
    const script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "origin";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + ga;
    document.head.append(script);
    startClarity();
  }
  function select(value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
    if (value === "yes") activate();
    if (value === "no" && active) {
      active = false;
      window["ga-disable-" + ga] = true;
      tag("consent", "update", { analytics_storage: "denied" });
      window.clarity?.("consentv2", {
        analytics_Storage: "denied",
        ad_Storage: "denied",
      });
      location.reload();
      return;
    }
    box.style.position = "relative";
    box.replaceChildren();
    button("Preferências de métricas", show);
  }
  function show() {
    box.style.cssText +=
      ";position:fixed;bottom:0;left:0;right:0;max-height:60vh;overflow:auto";
    box.textContent =
      "Podemos usar cookies do Google Analytics e do Microsoft Clarity para medir visitas, cliques e gravar sessões de navegação? Você pode mudar sua escolha no rodapé. ";
    const privacy = document.createElement("a");
    privacy.href = "/privacidade";
    privacy.textContent = "Privacidade";
    privacy.style.cssText = "text-decoration:underline;color:inherit";
    box.append(privacy);
    button("Recusar", () => select("no"));
    button("Permitir", () => select("yes"));
  }
  const stored = choice();
  if (["yes", "no"].includes(stored)) select(stored);
  else show();
}
