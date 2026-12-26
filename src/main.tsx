import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App";
import { APP_READY_ATTRIBUTE } from "./constants/dom";
import { essayPath, essaySlugOf, normalizePath } from "./constants/routes";
import { essayInPage } from "./services/essays";
import "./styles/index.css";

const container = document.getElementById("root");
if (!container) throw new Error("The page is missing its #root element.");

document.documentElement.setAttribute(APP_READY_ATTRIBUTE, "");

const app = (
  <StrictMode>
    <BrowserRouter>
      <App essay={essayInPage(document)} />
    </BrowserRouter>
  </StrictMode>
);

/*
  Built pages arrive prerendered, and the root records which page that HTML is (data-page).
  Attach to it when it belongs to this address. Otherwise (the development server, or a host that
  answers unknown addresses with another page's HTML) render the page fresh.
*/
const slug = essaySlugOf(window.location.pathname);
const address = slug ? essayPath(slug) : normalizePath(window.location.pathname);
if (container.dataset.page === address) {
  hydrateRoot(container, app);
} else {
  container.replaceChildren();
  createRoot(container).render(app);
}
