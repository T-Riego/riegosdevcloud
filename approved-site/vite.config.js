import { defineConfig } from "vite";

export default defineConfig({
  build: { target: "esnext", emptyOutDir: true },
  oxc: {
    jsx: {
      runtime: "classic",
      pragma: "React.createElement",
      pragmaFrag: "React.Fragment",
    },
  },
});
