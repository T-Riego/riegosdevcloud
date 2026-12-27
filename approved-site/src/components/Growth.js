import { createProjectDemo } from "./Projects.js";

const showcase = {
  id: "divulgacao-acessorios",
  name: "Divulgação de acessórios",
  image: "/img/growth/divulgacao-acessorios.webp",
  videoSrc: "/img/growth/divulgacao-acessorios.mp4",
  videoOnly: true,
  muted: false,
};

export function createRiegosGrowth(React, useGrowthReveal) {
  const { createElement: h, useEffect, useRef, useState } = React;
  const MediaDemo = createProjectDemo(React);

  return function RiegosGrowth() {
    const section = useRef(null);
    const [opened, setOpened] = useState(false);
    useGrowthReveal(section);
    useEffect(() => {
      if (location.hash !== "#growth") return;
      const frame = requestAnimationFrame(() =>
        section.current.scrollIntoView({ block: "start", behavior: "instant" }),
      );
      return () => cancelAnimationFrame(frame);
    }, []);

    return h(
      "section",
      {
        id: "growth",
        ref: section,
        className: "riegos-growth",
        "aria-labelledby": "growth-title",
      },
      h(
        "div",
        { className: "conecta-wrap" },
        h(
          "span",
          {
            className: "riegos-projects-mascot cutu-anchor",
            "data-cutu-anchor": "growth",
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
          h("p", { className: "conecta-kicker" }, "Growth e marketing visual"),
          h("h2", { id: "growth-title" }, "Sua marca em movimento."),
          h(
            "p",
            { className: "conecta-summary" },
            "Criamos vídeos e peças visuais para apresentar sua oferta com clareza. Conteúdo, site e atendimento pensados juntos, com tecnologia e automação sob medida.",
          ),
        ),
        h(
          "div",
          { className: "riegos-project-grid" },
          h(
            "article",
            {
              className: "riegos-project riegos-growth-card",
            },
            h("img", {
              src: showcase.image,
              alt: "Estudo visual de divulgação de acessórios",
              width: 432,
              height: 768,
              loading: "lazy",
              decoding: "async",
            }),
            h(
              "div",
              { className: "riegos-project-copy" },
              h(
                "span",
                { className: "riegos-growth-study" },
                "Estudo de divulgação",
              ),
              h("h3", null, showcase.name),
              h(
                "p",
                null,
                "Estudo de divulgação em vídeo, com foco no produto, na composição visual e em uma mensagem curta.",
              ),
              h(
                "button",
                {
                  type: "button",
                  "aria-haspopup": "dialog",
                  className: "rd-action",
                  "aria-label": "Ver demonstração de " + showcase.name,
                  onClick: () => setOpened(true),
                },
                "Ver demonstração",
                h("span", { className: "rd-arrow", "aria-hidden": "true" }),
              ),
            ),
          ),
        ),
      ),
      opened &&
        h(MediaDemo, { project: showcase, onClose: () => setOpened(false) }),
    );
  };
}
