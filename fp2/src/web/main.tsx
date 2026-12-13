import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { BASE } from "./api";
import "./styles.css";

const saved = localStorage.getItem("fp2-theme");
if (saved === "dunkel" || saved === "hell") document.documentElement.dataset.theme = saved;
// Dark is the brand's default scheme; light only on an explicit system preference.
else if (window.matchMedia("(prefers-color-scheme: light)").matches) document.documentElement.dataset.theme = "hell";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={BASE || "/"}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
