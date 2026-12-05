import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";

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
    build: {
      target: "esnext",
      emptyOutDir: true,
      rolldownOptions: {
        input: Object.fromEntries(
          ["index", "privacidade", "termos", "exclusao-de-dados"].map(
            (name) => [
              name,
              fileURLToPath(new URL(`./${name}.html`, import.meta.url)),
            ],
          ),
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
