import { EssayInPageContext } from "@/hooks/useEssay";
import { AppRoutes } from "@/routes/AppRoutes";
import type { Essay } from "@/types/essay";

interface AppProps {
  /** The essay this HTML page carries, if it is an essay page. */
  readonly essay: Essay | null;
}

export default function App({ essay }: AppProps) {
  return (
    <EssayInPageContext value={essay}>
      <AppRoutes />
    </EssayInPageContext>
  );
}
