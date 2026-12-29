import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";

function packModel() {
  const model = readFileSync(new URL("./public/models/riegos/duotone.glb", import.meta.url));
  return gzipSync(model, { level: 9 });
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(
    mode,
    fileURLToPath(new URL(".", import.meta.url)),
    "VITE_GOOGLE_SITE_VERIFICATION",
  );
  const googleVerification =
    env.VITE_GOOGLE_SITE_VERIFICATION ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  return {
    // This site ships plain/precompiled CSS; never inherit the unfinished Next app's PostCSS config.
    css: { postcss: { plugins: [] } },
    plugins: [
      {
        name: "mascot-transfer",
        configureServer(server) {
          server.middlewares.use("/models/riegos/duotone.glb.pack", (_, res) => {
            res.setHeader("Content-Type", "application/octet-stream");
            res.end(packModel());
          });
        },
        generateBundle() {
          this.emitFile({
            type: "asset",
            fileName: "models/riegos/duotone.glb.pack",
            source: packModel(),
          });
        },
      },
      {
        name: "optional-google-site-verification",
        transformIndexHtml() {
          return googleVerification
            ? [
                {
                  tag: "meta",
                  attrs: {
                    name: "google-site-verification",
                    content: googleVerification,
                  },
                  injectTo: "head",
                },
              ]
            : [];
        },
      },
    ],
    server: { headers: { "X-Robots-Tag": "noindex, nofollow" } },
    preview: { headers: { "X-Robots-Tag": "noindex, nofollow" } },
    build: {
      target: "esnext",
      emptyOutDir: true,
      rolldownOptions: {
        input: Object.fromEntries(
          [
            "index",
            "sobre",
            "solucoes",
            "automacao",
            "artigos",
            "cotacao-protecao-veicular-whatsapp",
            "reformular-site-google",
            "portfolio-serginho-barbosa",
            "calculadora-rampa",
            "privacidade",
            "termos",
            "exclusao-de-dados",
          ].map((name) => [
            name,
            fileURLToPath(new URL(`./${name}.html`, import.meta.url)),
          ]),
        ),
      },
    },
    oxc: {
      jsx: {
        runtime: "classic",
        pragma: "React.createElement",
        pragmaFrag: "React.Fragment",
      },
    },
  };
});
