import assert from "node:assert/strict";
const base = process.argv[2] || "http://127.0.0.1:4188";
const response = await fetch(base);
assert.equal(response.status, 200);
const html = await response.text();
assert.match(html, /data-theme="light"/);
assert.match(html, /Tiago Riêgo/);
assert.match(html, /Daniel Riêgo/);
assert.match(html, /canonical" href="https:\/\/riegosdev.cloud\//);
assert.doesNotMatch(html, /tc-cinematic|_next\/|data-experience=/);
const receipt = await (
  await fetch(new URL("/release-source.json", base))
).json();
assert.equal(receipt.source, "lp-store-approved-5173");
const entry = html.match(/<script[^>]+src="([^"]+)"/)[1];
const script = await (await fetch(new URL(entry, base))).text();
for (const phrase of [
  "Sites feitos sob medida.",
  "Sua marca em movimento.",
  "Proteção Veicular",
  "Landing page Serginho Barbosa",
  "Instagram · Riegos Dev",
])
  assert.ok(script.includes(phrase), phrase);
assert.doesNotMatch(script, /tc-cinematic|TechnologyScene|ImmersiveExperience/);
for (const path of [
  "/img/projetos/protecao-veicular-charon-bg.mp4",
  "/runtime/mascot-stages.js",
  "/models/riegos/duotone.glb",
  "/models/riegos/duotone.glb.pack",
  "/runtime/mascot-model.js",
  "/img/pipop-hero.webp",
  "/robots.txt",
  "/sitemap.xml",
  "/privacidade",
  "/termos",
  "/exclusao-de-dados",
])
  assert.equal(
    (await fetch(new URL(path, base), { method: "HEAD" })).status,
    200,
    path,
  );
const meta = (page, key) =>
  page.match(
    new RegExp(`<meta[^>]+(?:name|property)="${key}"[^>]+content="([^"]+)"`),
  )?.[1];
const verification = process.env.GOOGLE_SITE_VERIFICATION;
if (verification) {
  const head = html.split("</head>")[0];
  assert.ok(
    meta(head, "google-site-verification") === verification,
    "Google Search Console verification missing or incorrect in the home page head",
  );
}
const articles = [
  "/cotacao-protecao-veicular-whatsapp",
  "/reformular-site-google",
  "/portfolio-serginho-barbosa",
];
const sitemap = await (await fetch(new URL("/sitemap.xml", base))).text();
for (const path of [
  "/artigos",
  ...articles,
  "/",
  "/sobre",
  "/solucoes",
  "/automacao",
  "/calculadora-rampa",
  "/privacidade",
  "/termos",
  "/exclusao-de-dados",
]) {
  const page =
    path === "/" ? html : await (await fetch(new URL(path, base))).text();
  const canonical = `https://riegosdev.cloud${path}`;
  assert.ok(
    page.replace(/\s+/g, " ").includes(`rel="canonical" href="${canonical}"`),
    `${path}: canonical`,
  );
  assert.ok(meta(page, "description")?.length > 60, `${path}: description`);
  assert.equal(
    meta(page, "og:description"),
    meta(page, "description"),
    `${path}: Open Graph`,
  );
  assert.equal(
    meta(page, "twitter:description"),
    meta(page, "description"),
    `${path}: Twitter`,
  );
  assert.equal(
    meta(page, "facebook-domain-verification"),
    "1txp2ekkyl8396fc8vuv6gp1aqu76a",
    `${path}: Meta verification`,
  );
  const graph = JSON.parse(
    page.match(
      /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,
    )[1],
  );
  if (path === "/artigos" || articles.includes(path)) {
    const kind = path === "/artigos" ? "CollectionPage" : "Article";
    const item = graph["@graph"].find((node) => node["@type"] === kind);
    assert.equal(item?.url, canonical, path);
    assert.equal((page.match(/<h1\b/g) || []).length, 1, path);
    assert.equal(meta(page, "og:url"), canonical, path);
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`), path);
    if (kind === "Article") {
      assert.equal(item.author["@id"], "https://riegosdev.cloud/#organization");
      assert.ok(page.includes(`datetime="${item.datePublished}"`), path);
      assert.ok(page.includes('href="/artigos"'), path);
    } else {
      for (const route of articles) {
        assert.ok(page.includes(`href="${route}"`), route);
        assert.ok(item.hasPart.some((a) => a.url === "https://riegosdev.cloud" + route));
      }
    }
    continue;
  }
  const webpage = graph["@graph"].find(
    (entity) =>
      entity["@type"] === (path === "/sobre" ? "AboutPage" : "WebPage"),
  );
  assert.equal(webpage.url, canonical, `${path}: schema URL`);
  assert.deepEqual(
    webpage.author.map((author) => author.name),
    ["Tiago Riêgo", "Daniel Riêgo"],
    `${path}: authors`,
  );
  if (path === "/sobre") {
    assert.match(page, /<h1\b/);
    assert.ok(page.includes('href="/#conecta-seguro"'));
  } else if (["/solucoes", "/automacao", "/calculadora-rampa"].includes(path)) {
    assert.equal((page.match(/<h1\b/g) || []).length, 1);
    assert.ok(page.includes('href="/sobre"'));
    assert.ok(
      graph["@graph"].some((node) => node["@id"] === webpage.mainEntity["@id"]),
    );
  } else if (path !== "/") {
    assert.match(page, /<h1\b/);
    assert.ok(
      page.includes("Meta") && page.includes("LGPD"),
      `${path}: legal content`,
    );
  }
}
console.log(
  JSON.stringify({
    source: receipt.source,
    theme: "light",
    status: 200,
    authors: ["Tiago Riêgo", "Daniel Riêgo"],
    approvedSections: true,
    refactorExcluded: true,
  }),
);
