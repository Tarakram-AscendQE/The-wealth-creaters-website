import { MessageSection } from "@/components/common/MessageSection";
import { NOT_FOUND } from "@/content/messagePages";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { NOT_FOUND_META } from "@/routes/pageMeta";

export default function NotFoundPage() {
  useDocumentHead(NOT_FOUND_META);
  return <MessageSection copy={NOT_FOUND} />;
}
