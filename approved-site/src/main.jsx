import React, { createRoot } from "./runtime/react.js";
import App from "./App.jsx";
import "./styles/global.css";
import "./styles/conecta.css";
import "./styles/growth.css";
import "./styles/theme-preview.css";
import { applyPreviewTheme } from "./theme.js";
import "./styles/production.css";
import { installAnalytics } from "./analytics.js";

applyPreviewTheme();
installAnalytics();
document.documentElement.classList.add("js");
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
