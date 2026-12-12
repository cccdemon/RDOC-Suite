import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { BASE } from "./api";
import "./styles.css";

const saved = localStorage.getItem("fp2-theme");
if (saved === "dunkel" || saved === "hell") document.documentElement.dataset.theme = saved;
else if (window.matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.dataset.theme = "dunkel";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={BASE || "/"}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
