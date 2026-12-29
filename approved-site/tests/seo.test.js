import { readFileSync, existsSync } from "node:fs";
import { expect, test } from "vitest";
import { projects } from "../src/components/Projects.js";

const routes = ["/", "/privacidade", "/termos", "/exclusao-de-dados"];
const authors = ["Tiago Riêgo", "Daniel Riêgo"];

function documentFor(route) {
  const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
  const source = existsSync(file) ? file : `public/${file}`;
  return new DOMParser().parseFromString(
    readFileSync(source, "utf8"),
    "text/html",
  );
}

test.each([...routes, "/sobre", "/solucoes", "/automacao", "/calculadora-rampa"])(
  "%s oferece SEO completo no HTML, antes de executar JavaScript",
  (route) => {
    const doc = documentFor(route);
    const meta = (key) =>
      doc.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.content;
    const canonical = `https://riegosdev.cloud${route === "/" ? "/" : route}`;
    expect(doc.documentElement.lang).toBe("pt-BR");
    expect(doc.title).toContain("Riegos Dev");
    expect(meta("description")?.length).toBeGreaterThan(60);
    expect(meta("robots")).toBe("index, follow");
    expect(
      doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    ).toBe(canonical);
    expect(meta("og:url")).toBe(canonical);
    expect(meta("og:title")).toBe(doc.title);
    expect(meta("twitter:title")).toBe(doc.title);
    expect(meta("og:description")).toBe(meta("description"));
    expect(meta("twitter:description")).toBe(meta("description"));
    expect(meta("og:image")).toBe("https://riegosdev.cloud/og-riegosdev.jpg");
    expect(meta("twitter:image")).toBe(meta("og:image"));
    expect(meta("twitter:card")).toBe("summary_large_image");
    expect(meta("facebook-domain-verification")).toBe(
      "1txp2ekkyl8396fc8vuv6gp1aqu76a",
    );
    expect(
      [...doc.querySelectorAll('meta[name="author"]')].map(
        (tag) => tag.content,
      ),
    ).toEqual(authors);
    const schema = JSON.parse(
      doc.querySelector('script[type="application/ld+json"]')?.textContent ||
        "{}",
    );
    const type = route === "/sobre" ? "AboutPage" : "WebPage";
    const page = schema["@graph"]?.find((item) => item["@type"] === type);
    expect(page?.name).toBe(doc.title);
    expect(page?.url).toBe(canonical);
    expect(page?.description).toBe(meta("description"));
    expect(page?.author.map((author) => author.name)).toEqual(authors);
  },
);

test("a home preserva o título anterior e apresenta os dois autores na descrição", () => {
  const doc = documentFor("/");
  expect(doc.title).toBe(
    "Riegos Dev - Automação com IA & Desenvolvimento Full Stack",
  );
  for (const author of authors)
    expect(doc.querySelector('meta[name="description"]').content).toContain(
      author,
    );
});

test.each(routes.slice(1))(
  "%s preserva o conteúdo jurídico e a navegação entre documentos",
  (route) => {
    const doc = documentFor(route);
    expect(doc.querySelector("main").textContent).toContain("Meta");
    expect(doc.querySelector("main").textContent).toContain("LGPD");
    expect(
      doc.querySelector('a[href="mailto:contato@riegosdev.cloud"]'),
    ).not.toBeNull();
    for (const destination of routes.slice(1))
      expect(doc.querySelector(`a[href="${destination}"]`)).not.toBeNull();
  },
);

test("a marca, o produto e o contato podem ser identificados sem scripts", () => {
  const home = documentFor("/");
  const about = documentFor("/sobre");
  expect(home.querySelector('main a[href="/sobre"]')).toBeTruthy();
  expect(home.querySelector('link[rel="preload"][href*=".glb"]')).toBeNull();
  expect(home.querySelector('link[rel="modulepreload"][href="/runtime/motion.js"]')).toBeTruthy();
  expect(about.querySelector('a[href="/#conecta-seguro"]')).toBeTruthy();
  expect(readFileSync("public/sitemap.xml", "utf8")).toContain(
    "<loc>https://riegosdev.cloud/sobre</loc>",
  );
  for (const doc of [home, about]) {
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    const main = doc.querySelector("main").textContent;
    for (const term of [
      ...authors,
      "Riegos Dev",
      "Conecta Seguro",
      "software",
    ]) {
      expect(main.toLowerCase()).toContain(term.toLowerCase());
    }
    const graph = JSON.parse(
      doc.querySelector('script[type="application/ld+json"]').textContent,
    )["@graph"];
    const org = graph.find((node) => node["@type"] === "Organization");
    expect(org.sameAs).toContain("https://www.instagram.com/riegosdev/");
    const page = graph.find(
      (node) => node["@type"] === (doc === home ? "WebPage" : "AboutPage"),
    );
    expect(page.about["@id"]).toBe(org["@id"]);
    expect(page.name).toBe(doc.title);
    expect(page.url).toBe(doc.querySelector('link[rel="canonical"]').href);
    expect(page.description).toBe(
      doc.querySelector('meta[name="description"]').content,
    );
  }
});

test("os exemplos de automação levam ao produto e à demonstração", () => {
  const doc = documentFor("/automacao");
  const flow = doc.querySelector("#exemplos details[open]");
  expect(flow.textContent).toContain("Conecta Seguro");
  expect(flow.querySelector('a[href="/#conecta-seguro"]')).toBeTruthy();
  expect(documentFor("/solucoes").querySelector('a[href="/automacao#exemplos"]')).toBeTruthy();
  expect(documentFor("/sobre").querySelector("#site-oficial").textContent).toContain("riegos.dev");
});

test("os perfis de autoria apontam para a mesma equipe no Sobre", () => {
  const about = documentFor("/sobre");
  for (const route of ["/", "/sobre", "/solucoes", "/automacao", "/calculadora-rampa"]) {
    const doc = documentFor(route);
    const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)["@graph"];
    const page = graph.find((node) => ["AboutPage", "WebPage"].includes(node["@type"]));
    expect(page.author).toHaveLength(2);
    for (const person of page.author) {
      const url = new URL(person["@id"]);
      expect(url.origin + url.pathname).toBe("https://riegosdev.cloud/sobre");
      expect(about.querySelector(url.hash)?.textContent).toBe(person.name);
    }
  }
});

test("a galeria mantém os mesmos exemplos no HTML e nas demonstrações", () => {
  const home = documentFor("/");
  const gallery = home.querySelector("#projetos");
  expect(gallery.querySelectorAll("h3")).toHaveLength(projects.length);
  for (const project of projects) {
    for (const text of [project.name, project.question, project.approach])
      expect(gallery.textContent).toContain(text);
  }
  for (const route of ["/sobre", "/automacao", "/solucoes", "/calculadora-rampa"]) {
    const nav = documentFor(route).querySelector(".inner-nav");
    expect(nav.querySelector('a[href="/calculadora-rampa"]')).toBeNull();
    expect(nav.querySelector('a[href="/#projetos"]')).toBeTruthy();
  }
  expect(documentFor("/solucoes").querySelector('#ferramentas a[href="/calculadora-rampa"]')).toBeTruthy();
});

test("guias ligam autoria, fonte e serviço a destinos verificáveis", () => {
  const guides = ["/portfolio-serginho-barbosa", "/cotacao-protecao-veicular-whatsapp", "/reformular-site-google"];
  for (const guide of guides) {
    expect(documentFor(guide).querySelector('main a[href="/sobre#metodo"]')?.textContent).toBe("Riegos Dev");
  }
  expect(documentFor("/sobre").getElementById("metodo")).toBeTruthy();
  expect(documentFor("/solucoes").querySelector('main a[href="/portfolio-serginho-barbosa"]')).toBeTruthy();
  expect(documentFor(guides[1]).querySelector('main a[href="https://www.fipe.org.br/pt-br/indices/veiculos"]')).toBeTruthy();
});
