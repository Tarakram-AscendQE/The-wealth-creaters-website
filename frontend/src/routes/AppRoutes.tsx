import type { ReactElement } from "react";
import { useRoutes, type RouteObject } from "react-router";
import { ROUTES } from "@/constants/routes";
import { SiteLayout } from "@/layouts/SiteLayout";
import ComposerPage from "@/pages/ComposerPage";
import EssayPage from "@/pages/EssayPage";
import EssaysPage from "@/pages/EssaysPage";
import EventsPage from "@/pages/EventsPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import OurWordPage from "@/pages/OurWordPage";
import ShowsPage from "@/pages/ShowsPage";
import StartHerePage from "@/pages/StartHerePage";
import StudioPage from "@/pages/StudioPage";
import SubjectsPage from "@/pages/SubjectsPage";

/*
  Pages are bundled together rather than loaded on demand: every page is prerendered to HTML, the
  whole site's script is small, and this keeps hydration simple and instant. The studio loads its editor itself.
*/
/** A page at its own address, which some hosts also spell with index.html. */
function page(path: string, element: ReactElement): RouteObject[] {
  return [
    { path, element },
    { path: `${path}index.html`, element },
  ];
}

const routes: RouteObject[] = [
  // The composer and the studio are tools for the team, without the site's header and footer.
  { path: ROUTES.composer, element: <ComposerPage /> },
  ...page(ROUTES.studio, <StudioPage />),
  ...page("/studio/", <StudioPage />),
  {
    element: <SiteLayout />,
    children: [
      ...page(ROUTES.home, <HomePage />),
      ...page(ROUTES.start, <StartHerePage />),
      ...page(ROUTES.subjects, <SubjectsPage />),
      ...page(ROUTES.shows, <ShowsPage />),
      ...page(ROUTES.essays, <EssaysPage />),
      ...page(ROUTES.pledge, <OurWordPage />),
      ...page(ROUTES.events, <EventsPage />),
      { path: "/blog/:page", element: <EssayPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export function AppRoutes() {
  return useRoutes(routes);
}
