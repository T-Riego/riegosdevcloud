export function createConectaDemo(
  { createElement: h, useEffect, useLayoutEffect, useState, useRef },
  Desktop,
  Phone,
  useMascotJourney,
  usePipelineJourney,
) {
  const request = "Oi! Quero uma simulação para meu carro.";
  const customer = "Marina Alves";
  const associates = [
    { name: "Lucas Demo", city: "Belo Horizonte/MG", vehicle: "Moto" },
    { name: "Paula Demo", city: "Betim/MG", vehicle: "Carro" },
    { name: "Rafael Demo", city: "Contagem/MG", vehicle: "Carro" },
    { name: "Bianca Demo", city: "Nova Lima/MG", vehicle: "Moto" },
    { name: "Daniela Demo", city: "Belo Horizonte/MG", vehicle: "Carro" },
  ];
  const announcements = [
    "Aguardando mensagem.",
    "Mensagem recebida no WhatsApp.",
    "A conversa apareceu no CRM como Novo Lead.",
  ];
  const stages = [
    { name: "Novo Lead", color: "#3a79fb", records: [] },
    {
      name: "Qualificado",
      color: "#8949e9",
      records: ["Lucas Demo", "Paula Demo"],
    },
    {
      name: "Em Atendimento",
      color: "#d59a03",
      records: ["Rafael Demo", "Bianca Demo"],
    },
    { name: "Aguardando confirmação", color: "#f57934", records: [] },
    { name: "Vistoria pendente", color: "#dc940d", records: ["Daniela Demo"] },
    { name: "Vistoria agendada", color: "#009fd2", records: [] },
    { name: "Em vistoria", color: "#00a7b1", records: [] },
  ];

  function WhatsApp({ step, pipelineStage }) {
    const messages = useRef(null);
    const [quoteReady, setQuoteReady] = useState(false);
    const hasPlate = pipelineStage >= 2;
    const showQuote = hasPlate && quoteReady;

    useEffect(() => {
      if (!hasPlate) {
        setQuoteReady(false);
        return;
      }
      const timer = setTimeout(() => setQuoteReady(true), 650);
      return () => clearTimeout(timer);
    }, [hasPlate]);

    useLayoutEffect(() => {
      const log = messages.current;
      const reducedMotion = matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      log.scrollTo({
        top: log.scrollHeight,
        behavior: reducedMotion ? "instant" : "smooth",
      });
    }, [step, pipelineStage, showQuote]);

    return h(
      "div",
      {
        className: "conecta-chat" + (pipelineStage >= 1 ? " com-resposta" : ""),
      },
      h(
        "div",
        { className: "conecta-chat-heading" },
        h("span", { className: "conecta-avatar", "aria-hidden": true }, "MA"),
        h(
          "div",
          null,
          h("strong", null, customer),
          h("small", null, "WhatsApp"),
        ),
      ),
      h(
        "div",
        {
          className: "conecta-messages",
          ref: messages,
          role: "log",
          tabIndex: 0,
          "aria-label": "Conversa de exemplo no WhatsApp",
          "data-lenis-prevent": "",
        },
        h("span", { className: "conecta-chat-date" }, "Hoje"),
        (step > 0 || pipelineStage >= 0) &&
          h(
            "p",
            { className: "conecta-bubble recebida conecta-arrival" },
            request,
            h("small", null, "Recebida · 09:41"),
          ),
        pipelineStage >= 1 &&
          h(
            "p",
            { className: "conecta-bubble enviada conecta-arrival" },
            h("strong", null, "Ana"),
            "Claro, Marina! Qual é a placa do carro?",
          ),
        hasPlate &&
          h(
            "p",
            { className: "conecta-bubble recebida conecta-arrival" },
            h("strong", null, "DEMO-01"),
            h("small", null, "Placa fictícia"),
          ),
        showQuote &&
          h(
            "div",
            {
              className: "conecta-bubble enviada conecta-quote conecta-arrival",
            },
            h(
              "small",
              { className: "conecta-quote-label" },
              "Simulação · Auto",
            ),
            h("strong", null, "Plano Prata"),
            h("span", null, "Roubo, furto e colisão"),
            h(
              "div",
              { className: "conecta-quote-price" },
              h("b", null, "R$ 129/mês"),
              h("small", null, "Valor fictício"),
            ),
          ),
      ),
      h("span", { className: "conecta-chat-footer" }, "Atendimento de exemplo"),
    );
  }

  function Crm({ step }) {
    const records =
      step === 2
        ? [
            associates[0],
            {
              name: customer,
              city: "Não informada",
              vehicle: "Carro",
              lead: true,
            },
            ...associates.slice(1),
          ]
        : associates;
    return h(
      "div",
      { className: "conecta-crm" },
      h(
        "div",
        { className: "conecta-crm-capture" },
        h("img", {
          src: "/img/conecta-crm-demo-768.webp",
          srcSet:
            "/img/conecta-crm-demo-768.webp 768w, /img/conecta-crm-demo-1280.webp 1280w",
          sizes: "(min-width: 1180px) 850px, (min-width: 721px) 68vw, 92vw",
          width: 1280,
          height: 587,
          loading: "lazy",
          decoding: "async",
          alt: "Tela de associados do CRM Conecta Seguro preparada para demonstração.",
        }),
        h(
          "span",
          { className: "conecta-crm-credit", "aria-hidden": true },
          "by RiegosDev",
        ),
        h(
          "span",
          { className: "conecta-crm-total", "aria-hidden": true },
          records.length + " associados",
        ),
        h(
          "span",
          { className: "conecta-crm-list-count", "aria-hidden": true },
          records.length,
        ),
        h(
          "div",
          {
            className: "conecta-crm-records",
            "aria-label": "Associados fictícios",
          },
          records.map((record) =>
            h(
              "div",
              {
                key: record.name,
                className:
                  "conecta-crm-record" +
                  (record.lead ? " conecta-ticket conecta-arrival" : ""),
              },
              h(
                "div",
                { className: "conecta-crm-record-header" },
                h(
                  "span",
                  { className: "conecta-crm-initial", "aria-hidden": true },
                  record.name.charAt(0),
                ),
                h(
                  "div",
                  null,
                  h("strong", null, record.name),
                  h(
                    "span",
                    { className: "conecta-crm-stage" },
                    "Ativo ",
                    h(
                      "span",
                      {
                        className:
                          "conecta-crm-badge " +
                          (record.lead ? "novo" : "qualificado"),
                      },
                      record.lead ? "Novo Lead" : "Qualificado",
                    ),
                  ),
                ),
              ),
              h(
                "div",
                { className: "conecta-crm-record-body" },
                h("p", null, "Sem email"),
                h(
                  "p",
                  null,
                  record.lead ? "WhatsApp · 09:41" : "Telefone de exemplo",
                ),
                h(
                  "div",
                  { className: "conecta-crm-details" },
                  h("span", null, h("small", null, "Cidade"), record.city),
                  h("span", null, h("small", null, "Tipo"), record.vehicle),
                  h("span", null, h("small", null, "Uso"), "Particular"),
                ),
                h(
                  "span",
                  { className: "conecta-crm-inspection" },
                  record.lead ? "Cotação de seguro auto" : "Vistoria Pendente",
                ),
              ),
              h(
                "div",
                { className: "conecta-crm-record-footer" },
                "Ver Detalhes",
              ),
            ),
          ),
        ),
      ),
      step === 2 &&
        h(
          "div",
          { className: "conecta-lead-zoom", "aria-hidden": true },
          h("span", { className: "conecta-lead-badge" }, "Novo Lead"),
          h("strong", null, customer),
          h("span", null, "Cotação de seguro auto"),
          h("small", null, "WhatsApp · 09:41"),
        ),
    );
  }

  function PipelineScreen({ pipelineStage }) {
    const board = useRef(null);
    const previous = useRef(null);

    useLayoutEffect(() => {
      const card = board.current.querySelector(".is-lead");
      const last = previous.current;
      previous.current = card
        ? { left: card.offsetLeft, top: card.offsetTop }
        : null;

      if (
        pipelineStage < 0 ||
        !card ||
        !last ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const x = last.left - card.offsetLeft;
      const y = last.top - card.offsetTop;
      if (!x && !y) return;

      const motion = card.animate(
        [
          { transform: "translate(" + x + "px, " + y + "px)" },
          { transform: "translate(0, 0)" },
        ],
        { duration: 360, easing: "cubic-bezier(.2,.75,.3,1)" },
      );
      return () => motion.cancel();
    }, [pipelineStage]);

    return h(
      "div",
      { className: "conecta-pipeline-screen" },
      h("img", {
        src: "/img/conecta-pipeline-demo-768.webp",
        srcSet:
          "/img/conecta-pipeline-demo-768.webp 768w, /img/conecta-pipeline-demo-1280.webp 1280w",
        sizes: "(min-width: 1180px) 850px, (min-width: 721px) 68vw, 92vw",
        width: 1280,
        height: 633,
        loading: "lazy",
        decoding: "async",
        alt: "Tela do Pipeline do Conecta Seguro preparada para a demonstração.",
      }),
      h(
        "div",
        {
          className: "conecta-pipeline-board",
          ref: board,
          "aria-label": "Pipeline com contatos fictícios",
        },
        stages.map((stage, index) => {
          const records =
            index === Math.max(0, pipelineStage)
              ? [customer, ...stage.records]
              : stage.records;
          return h(
            "div",
            {
              className: "conecta-pipeline-column",
              key: stage.name,
              "aria-label": stage.name,
            },
            h(
              "div",
              { className: "conecta-pipeline-stage" },
              h("span", {
                className: "conecta-pipeline-dot",
                style: { backgroundColor: stage.color },
                "aria-hidden": true,
              }),
              h("strong", null, stage.name),
              h("small", null, records.length),
            ),
            records.map((name) =>
              h(
                "div",
                {
                  className:
                    "conecta-pipeline-card" +
                    (name === customer ? " is-lead" : ""),
                  key: name,
                },
                h("strong", null, name),
                h(
                  "span",
                  null,
                  name === customer
                    ? "WhatsApp · Cotação de seguro auto"
                    : "Cotação de exemplo",
                ),
              ),
            ),
          );
        }),
      ),
    );
  }

  return function ConectaDemo() {
    const area = useRef(null);
    const preview = useRef(null);
    const track = useRef(null);
    const pipelineAnchor = useRef(null);
    const timers = useRef([]);
    const replayFrame = useRef(null);
    const introStarted = useRef(false);
    const [step, setStep] = useState(0);
    const [pipelineStage, setPipelineStage] = useState(-1);
    const [replaying, setReplaying] = useState(false);
    const pipeline = pipelineStage >= 0;
    useMascotJourney(area, track);
    usePipelineJourney(track, preview, setPipelineStage);

    function playIntro() {
      introStarted.current = true;
      timers.current.forEach(clearTimeout);
      setStep(0);
      timers.current = [
        setTimeout(() => setStep(1), 550),
        setTimeout(() => setStep(2), 1550),
      ];
    }

    function stopReplay() {
      if (replayFrame.current === null) return;
      cancelAnimationFrame(replayFrame.current);
      replayFrame.current = null;
      setReplaying(false);
    }

    function replayDemo() {
      if (replayFrame.current !== null) return stopReplay();
      const journey = track.current;
      const screen = preview.current;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const stickyTop = Number.parseFloat(getComputedStyle(screen).top);
      const start = journey.getBoundingClientRect().top + scrollY - stickyTop;
      const travel = journey.offsetHeight - screen.offsetHeight;
      const stops = [
        [0, scrollY],
        [450, start + travel * 0.12],
        [2280, start + travel * 0.12],
        [3540, start + travel * 0.68],
        [4290, start + travel * 0.68],
        [4950, start + travel * 0.82],
        [5700, start + travel * 0.82],
        [6340, start + travel * 0.965],
        [7450, start + travel * 0.965],
      ];
      const began = performance.now();
      let next = 1;

      playIntro();
      setReplaying(true);
      const tick = (now) => {
        const elapsed = now - began;
        while (next < stops.length - 1 && elapsed >= stops[next][0]) next++;
        const [since, from] = stops[next - 1];
        const [until, to] = stops[next];
        const progress = Math.min(
          1,
          Math.max(0, (elapsed - since) / (until - since)),
        );
        const eased = reduced
          ? Number(progress === 1)
          : progress * progress * (3 - 2 * progress);
        window.scrollTo({
          top: from + (to - from) * eased,
          behavior: "instant",
        });
        if (elapsed < stops.at(-1)[0])
          replayFrame.current = requestAnimationFrame(tick);
        else stopReplay();
      };
      replayFrame.current = requestAnimationFrame(tick);
    }

    useEffect(() => {
      const section = area.current;
      const target =
        location.hash === "#pipeline" || location.hash === "#recursos"
          ? pipelineAnchor.current
          : location.hash === "#onde" || location.hash === "#conecta-seguro"
            ? section
            : null;
      const deepLink = target
        ? requestAnimationFrame(() =>
            target.scrollIntoView({ block: "start", behavior: "instant" }),
          )
        : null;
      if (
        target === pipelineAnchor.current ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setStep(2);
      }
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (
            entry.isIntersecting &&
            !introStarted.current &&
            target !== pipelineAnchor.current &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            playIntro();
          if (entry.isIntersecting) observer.disconnect();
        },
        { threshold: 0.08 },
      );
      observer.observe(preview.current);
      const stopForScrollKey = (event) => {
        if (
          [
            "ArrowDown",
            "ArrowUp",
            "PageDown",
            "PageUp",
            "Home",
            "End",
            "Escape",
          ].includes(event.key)
        )
          stopReplay();
      };
      window.addEventListener("wheel", stopReplay, { passive: true });
      window.addEventListener("touchstart", stopReplay, { passive: true });
      window.addEventListener("keydown", stopForScrollKey);
      return () => {
        observer.disconnect();
        if (deepLink !== null) cancelAnimationFrame(deepLink);
        if (replayFrame.current !== null)
          cancelAnimationFrame(replayFrame.current);
        window.removeEventListener("wheel", stopReplay);
        window.removeEventListener("touchstart", stopReplay);
        window.removeEventListener("keydown", stopForScrollKey);
        timers.current.forEach(clearTimeout);
      };
    }, []);

    return h(
      "section",
      {
        id: "onde",
        className: "conecta-demo",
        ref: area,
        "aria-labelledby": "onde-title",
      },
      h(
        "div",
        { className: "conecta-wrap" },
        h(
          "div",
          { id: "conecta-seguro", className: "conecta-intro" },
          h("p", { className: "conecta-kicker" }, "Conecta Seguro"),
          h("h2", { id: "onde-title" }, "Do WhatsApp ao CRM."),
          h(
            "p",
            { className: "conecta-summary" },
            "O Conecta Seguro é um software da Riegos Dev para associações de proteção veicular. A IA atende pelo WhatsApp, calcula a cotação com a FIPE e a tabela da associação e registra a proposta no CRM. A equipe comercial conduz a adesão.",
          ),
        ),
        h(
          "div",
          { className: "conecta-demo-controls" },
          h(
            "button",
            {
              type: "button",
              onClick: replayDemo,
              "aria-controls": "conecta-screens",
            },
            replaying ? "Parar demonstração" : "Reproduzir demonstração",
          ),
          h("a", { className: "rd-product-contact", href: "https://wa.me/5531988969661?text=Ol%C3%A1%21%20Quero%20saber%20como%20o%20Conecta%20Seguro%20pode%20ajudar%20no%20atendimento%20da%20minha%20equipe." }, "Falar sobre o Conecta Seguro"),
          h("p", { role: "status", "aria-atomic": true }, announcements[step]),
        ),
        h(
          "div",
          { className: "conecta-journey", ref: track },
          h("span", {
            id: "pipeline",
            className: "conecta-pipeline-marker",
            ref: pipelineAnchor,
            "aria-hidden": true,
          }),
          h("span", {
            id: "recursos",
            className: "conecta-pipeline-marker",
            "aria-hidden": true,
          }),
          h(
            "div",
            {
              id: "conecta-screens",
              className: "conecta-screens",
              ref: preview,
              "data-screen": pipeline ? "pipeline" : "crm",
            },
            h(
              "figure",
              { className: "conecta-device conecta-mobile" },
              h("figcaption", null, "No celular · WhatsApp"),
              h(
                "div",
                { className: "conecta-phone-frame" },
                h(Phone, null, h(WhatsApp, { step, pipelineStage })),
              ),
            ),
            h(
              "figure",
              { className: "conecta-device conecta-desktop" },
              h(
                "figcaption",
                { className: "conecta-monitor-heading" },
                h(
                  "span",
                  null,
                  pipeline
                    ? "No desktop · Pipeline Conecta Seguro"
                    : "No desktop · CRM Conecta Seguro",
                ),
                h(
                  "div",
                  {
                    className: "conecta-monitor-mascot cutu-anchor",
                    "aria-hidden": true,
                  },
                  ["statement", "conecta", "win", "android", "features"].map(
                    (name) =>
                      h("span", {
                        key: name,
                        className: "conecta-mascot-point",
                        "data-cutu-anchor": name,
                      }),
                  ),
                  h("img", {
                    className: "cutu-static",
                    src: "/img/duotone-static.webp",
                    alt: "",
                    width: 388,
                    height: 265,
                    loading: "lazy",
                    decoding: "async",
                  }),
                ),
              ),
              h(
                Desktop,
                null,
                h(
                  "div",
                  { className: "conecta-screen-stack" },
                  h(
                    "div",
                    {
                      className: "conecta-screen-layer conecta-layer-crm",
                      "aria-hidden": pipeline,
                      inert: pipeline,
                    },
                    h(Crm, { step }),
                  ),
                  h(
                    "div",
                    {
                      className: "conecta-screen-layer conecta-layer-pipeline",
                      "aria-hidden": !pipeline,
                      inert: !pipeline,
                    },
                    h(PipelineScreen, { pipelineStage }),
                  ),
                ),
              ),
              h(
                "p",
                { className: "conecta-screen-caption", "aria-live": "polite" },
                pipeline
                  ? customer + " · " + stages[pipelineStage].name
                  : "Role para ver o Pipeline no monitor.",
              ),
            ),
          ),
        ),
      ),
    );
  };
}
