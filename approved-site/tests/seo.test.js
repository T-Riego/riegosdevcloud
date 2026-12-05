import { readFileSync, existsSync } from "node:fs";
import { expect, test } from "vitest";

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

test.each(routes)(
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
    const page = schema["@graph"]?.find((item) => item["@type"] === "WebPage");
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
