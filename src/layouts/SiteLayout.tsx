import { Outlet, useLocation } from "react-router";
import { MessageSection } from "@/components/common/MessageSection";
import { LaunchOverlay } from "@/components/launch/LaunchOverlay";
import { ActionBar } from "@/components/layout/ActionBar";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PreviewRibbon } from "@/components/layout/PreviewRibbon";
import { ToastProvider } from "@/components/layout/ToastProvider";
import { hasLaunchFilm } from "@/constants/routes";
import { PAGE_FAILED } from "@/content/messagePages";
import { useLaunchFilm } from "@/hooks/useLaunchFilm";
import { useNavigationScroll } from "@/hooks/useNavigationScroll";
import type { LaunchStyle } from "@/types/config";

/** Header, main content, and footer around every page, and the launch film over the pages that have one. */
export function SiteLayout() {
  const { pathname } = useLocation();
  const { film, state } = useLaunchFilm();
  const covered = hasLaunchFilm(pathname);

  useNavigationScroll();

  const replay = (style: LaunchStyle) => {
    film.replay(style);
  };

  return (
    <>
      {covered ? <LaunchOverlay film={film} state={state} /> : null}
      {/* While the overlay is up, the page behind it cannot be reached by keyboard or screen reader. */}
      <div inert={state.mode !== null}>
        <ToastProvider>
          <PreviewRibbon onReplay={covered ? replay : null} />
          <Header />
          <main>
            <ErrorBoundary key={pathname} fallback={<MessageSection copy={PAGE_FAILED} />}>
              <Outlet />
            </ErrorBoundary>
          </main>
          <Footer />
          <ActionBar />
        </ToastProvider>
      </div>
    </>
  );
}
