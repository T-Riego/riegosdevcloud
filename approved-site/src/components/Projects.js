export function projectArrow(h) {
  return h("svg", {
    className: "rd-arrow", width: 14, height: 14, viewBox: "0 0 16 16",
    fill: "none", stroke: "currentColor", strokeWidth: 2,
    strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
  }, h("path", { d: "M3 13 13 3M3 3h10v10" }));
}

export const projects = [
  {
    id: "3d-printers",
    name: "3D Printers",
    question: "Como explicar uma peça personalizada pelo celular?",
    approach: "A galeria reúne exemplos de impressão 3D. O visitante pode escolher uma referência e conversar sobre o pedido pelo WhatsApp.",
    description:
      "Site de impressão 3D personalizada, com galeria de peças e pedidos pelo WhatsApp.",
    image: "/img/projetos/3d-printers.webp",
    alt: "Site da 3D Printers em uma tela de celular",
    site: "https://perse3d.vercel.app/",
  },
  {
    id: "tour-restaurante",
    name: "Tour imersivo de restaurante",
    question: "Como conhecer o ambiente antes de reservar?",
    approach: "O tour permite explorar o salão. O visitante pode consultar o cardápio e acessar a reserva enquanto decide onde comer.",
    description:
      "Site que apresenta o ambiente do restaurante e dá acesso ao cardápio e à reserva.",
    image: "/img/projetos/tour-restaurante.webp",
    alt: "Interior do restaurante apresentado no tour imersivo",
    site: "https://restaurante-tour.vercel.app/",
  },
  {
    id: "sushi",
    name: "Projeto Site Sushi",
    question: "Como escolher o pedido pelo celular?",
    approach: "No site da AYORUME, o visitante explora o cardápio e escolhe o que pedir. Quem prefere comer no local também encontra a opção de reserva.",
    description:
      "Experiência da AYORUME para explorar o cardápio, escolher pedidos e fazer reservas.",
    image: "/img/projetos/sushi.webp",
    alt: "Página inicial da AYORUME na versão para celular",
    site: null,
  },
  {
    id: "sergio-barbosa",
    name: "Landing page Serginho Barbosa",
    question: "Como apresentar a trajetória de um artista em uma página?",
    approach: "A página reúne a história de Serginho Barbosa, a discografia e os vídeos. O visitante pode conhecer o artista e assistir às apresentações no mesmo lugar.",
    description:
      "Site do Serginho Barbosa com trajetória, discografia e vídeos do artista.",
    image: "/img/projetos/sergio-barbosa.webp",
    alt: "Página inicial de Serginho Barbosa na versão para celular",
    site: "https://www.serginhobarbosa.com.br/",
  },
  {
    id: "protecao-veicular",
    name: "Proteção Veicular",
    question: "O que o motorista quer saber antes de pedir uma cotação?",
    approach: "Esta página apresenta benefícios e coberturas a quem procura proteção para o veículo. Já o Conecta Seguro é o software que as associações usam para atender e acompanhar propostas.",
    videoSrc: "/img/projetos/protecao-veicular-charon-bg.mp4",
    muted: false,
    description:
      "Página de proteção veicular com benefícios, coberturas e canais para solicitar cotação.",
    image: "/img/projetos/protecao-veicular.webp",
    alt: "Página de Proteção Veicular na versão para celular",
    site: "https://protecaoveicular.riegosdev.cloud/",
  },
];

export function createProjectDemo({
  createElement: h,
  useEffect,
  useRef,
  useState,
}) {
  function ProjectDemo({ project, onClose }) {
    const dialog = useRef(null);
    const cursor = useRef(null);
    const viewport = useRef(null);
    const animation = useRef(null);
    const [view, setView] = useState("video");
    const [playing, setPlaying] = useState(false);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
      dialog.current.showModal();
      return () => cancelAnimationFrame(animation.current);
    }, []);

    function stop() {
      cancelAnimationFrame(animation.current);
      setPlaying(false);
    }

    function change(next) {
      if (next === view) return;
      stop();
      setReady(false);
      setFailed(false);
      setView(next);
    }

    function scrollPreview() {
      if (playing) return stop();
      const screen = viewport.current;
      const limit = screen.scrollHeight - screen.clientHeight;
      if (limit <= 0) return;
      const start = screen.scrollTop >= limit - 2 ? 0 : screen.scrollTop;
      const duration = 6500 * (1 - start / limit);
      const initial = performance.now();
      setPlaying(true);
      function tick(now) {
        const progress = Math.min(1, (now - initial) / duration);
        screen.scrollTop = start + (limit - start) * progress;
        if (progress < 1) animation.current = requestAnimationFrame(tick);
        else stop();
      }
      animation.current = requestAnimationFrame(tick);
    }

    function moveCursor(event) {
      if (event.pointerType !== "mouse") return;
      const modal = dialog.current;
      const dot = cursor.current;
      modal.dataset.orangeCursor = "true";
      dot.style.setProperty("--cursor-x", event.clientX + "px");
      dot.style.setProperty("--cursor-y", event.clientY + "px");
      dot.classList.toggle(
        "is-active",
        Boolean(event.target.closest("button, a, video")),
      );
    }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const choices = [
      ["video", "Vídeo"],
      ["desktop", "Computador"],
      ["celular", "Celular"],
    ];
    return h(
      "dialog",
      {
        ref: dialog,
        className: "riegos-project-modal",
        "aria-labelledby": "riegos-demo-title",
        "data-lenis-prevent": "",
        onClose,
        onPointerMove: moveCursor,
        onPointerLeave: () => {
          delete dialog.current.dataset.orangeCursor;
        },
        onClick: (event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        },
      },
      h("span", {
        className: "riegos-modal-cursor",
        ref: cursor,
        "aria-hidden": true,
      }),
      h(
        "div",
        { className: "riegos-modal-inner" },
        h(
          "div",
          { className: "riegos-modal-header" },
          h("h3", { id: "riegos-demo-title" }, project.name),
          h(
            "button",
            { type: "button", onClick: () => dialog.current.close() },
            "Fechar",
          ),
        ),
        project.question &&
          h("div", { className: "rd-project-context" },
            h("p", null, h("strong", null, project.question)),
            h("p", null, project.approach),
          ),
        !project.videoOnly &&
          h(
            "div",
            { className: "riegos-demo-options" },
            h(
              "div",
              {
                className: "riegos-device-options",
                role: "group",
                "aria-label": "Formato da demonstração",
              },
              choices.map(([id, label]) =>
                h(
                  "button",
                  {
                    key: id,
                    type: "button",
                    "aria-pressed": view === id,
                    onClick: () => change(id),
                  },
                  label,
                ),
              ),
            ),
            view !== "video" &&
              !reduced &&
              h(
                "button",
                { type: "button", disabled: !ready, onClick: scrollPreview },
                playing ? "Pausar rolagem" : "Percorrer site",
              ),
          ),
        view === "video"
          ? h("video", {
              className: "riegos-demo-video",
              controls: true,
              autoPlay: true,
              muted: project.muted ?? true,
              playsInline: true,
              preload: "metadata",
              poster: project.image,
              src: project.videoSrc || "/img/projetos/" + project.id + ".mp4",
              "aria-label": "Vídeo de " + project.name,
            })
          : h(
              "div",
              { className: "riegos-demo-device " + view },
              h(
                "div",
                {
                  className: "riegos-demo-viewport",
                  key: view,
                  ref: viewport,
                  tabIndex: 0,
                  role: "region",
                  "aria-label": "Prévia rolável do site",
                  onWheel: stop,
                  onTouchStart: stop,
                  onKeyDown: stop,
                },
                failed
                  ? h(
                      "p",
                      null,
                      "Prévia indisponível. Você pode abrir o site abaixo.",
                    )
                  : h("img", {
                      src:
                        "/img/projetos/" +
                        project.id +
                        "-" +
                        view +
                        "-scroll.webp",
                      alt: "Captura rolável do site de " + project.name,
                      decoding: "async",
                      onLoad: () => setReady(true),
                      onError: () => setFailed(true),
                    }),
              ),
            ),
        project.site &&
          h(
            "a",
            {
              className: "riegos-project-live rd-action",
              href: project.site,
              target: "_blank",
              rel: "noopener noreferrer",
              onClick: () => {
                stop();
                dialog.current.querySelector("video")?.pause();
              },
            },
            "Visitar site",
          ),
      ),
    );
  }

  return ProjectDemo;
}

export function createRiegosProjects(React, useProjectsJourney) {
  const { createElement: h, useEffect, useRef, useState } = React;
  const ProjectDemo = createProjectDemo(React);

  return function RiegosProjects() {
    const section = useRef(null);
    const [selected, setSelected] = useState(null);
    useProjectsJourney(section);
    useEffect(() => {
      if (location.hash !== "#projetos" && location.hash !== "#browser") return;
      const frame = requestAnimationFrame(() =>
        section.current.scrollIntoView({ block: "start", behavior: "instant" }),
      );
      return () => cancelAnimationFrame(frame);
    }, []);

    return h(
      "section",
      {
        id: "projetos",
        ref: section,
        className: "riegos-projects",
        "aria-labelledby": "riegos-projects-title",
      },
      h("span", { id: "browser", "aria-hidden": true }),
      h(
        "div",
        { className: "conecta-wrap" },
        h(
          "span",
          {
            className: "riegos-projects-mascot cutu-anchor",
            "data-cutu-anchor": "projects",
            "aria-hidden": true,
          },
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
        h(
          "div",
          { className: "conecta-intro" },
          h("p", { className: "conecta-kicker" }, "Projetos Riegos Dev"),
          h("h2", { id: "riegos-projects-title" }, "Sites feitos sob medida."),
        ),
        h(
          "div",
          { className: "riegos-project-grid" },
          projects.map((project) =>
            h(
              "article",
              { className: "riegos-project", key: project.name },
              h("img", {
                src: project.image,
                fetchPriority: "low",
                width: 432,
                height: 768,
                loading: "lazy",
                decoding: "async",
                alt: project.alt,
              }),
              h(
                "div",
                { className: "riegos-project-copy" },
                h("h3", null, project.name),
                h("p", null, project.description),
                h(
                  "button",
                  {
                    type: "button",
                    onClick: () => setSelected(project),
                    "aria-haspopup": "dialog",
                    className: "rd-action",
                    "aria-label": "Ver demonstração de " + project.name,
                  },
                  "Ver demonstração",
                  projectArrow(h),
                ),
                project.site &&
                  h(
                    "a",
                    {
                      className: "riegos-project-open rd-action",
                      href: project.site,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      title: "Abrir o site de " + project.name + " em nova aba",
                    },
                    "Abra o site!",
                    projectArrow(h),
                  ),
              ),
            ),
          ),
        ),
      ),
      selected &&
        h(ProjectDemo, {
          key: selected.id,
          project: selected,
          onClose: () => setSelected(null),
        }),
    );
  };
}
