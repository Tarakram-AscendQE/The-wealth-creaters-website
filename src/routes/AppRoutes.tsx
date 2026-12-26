import { useRoutes, type RouteObject } from "react-router";
import { SiteLayout } from "@/layouts/SiteLayout";
import ComposerPage from "@/pages/ComposerPage";
import EssayPage from "@/pages/EssayPage";
import EssaysPage from "@/pages/EssaysPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";

/*
  Pages are bundled together rather than loaded on demand: every page is prerendered to HTML, the
  whole site's script is small, and this keeps hydration simple and instant.
*/
const routes: RouteObject[] = [
  // The composer is a tool for the team, without the site's header and footer.
  { path: "/blog/compose.html", element: <ComposerPage /> },
  {
    element: <SiteLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/index.html", element: <HomePage /> },
      { path: "/blog", element: <EssaysPage /> },
      { path: "/blog/index.html", element: <EssaysPage /> },
      { path: "/blog/:page", element: <EssayPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export function AppRoutes() {
  return useRoutes(routes);
}
