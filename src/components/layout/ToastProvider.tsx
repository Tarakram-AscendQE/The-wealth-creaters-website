import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ToastContext } from "@/hooks/useToast";
import { cn } from "@/utils/cn";

const VISIBLE_MS = 4200;

export function ToastProvider({ children }: { readonly children: ReactNode }) {
  // A new object for every notice, so repeating one shows it for the full time again.
  const [toast, setToast] = useState<{ readonly message: string } | null>(null);
  const [visible, setVisible] = useState(false);

  const show = useCallback((message: string) => {
    setToast({ message });
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setVisible(false);
    }, VISIBLE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        className={cn(
          "fixed bottom-[92px] left-1/2 z-40 max-w-[min(92vw,460px)] -translate-x-1/2 rounded-[4px] bg-ivory px-[18px] py-3 text-[0.95rem] font-semibold text-ink shadow-[0_8px_30px_rgba(0,0,0,.45)]",
          !visible && "hidden",
        )}
      >
        {toast?.message}
      </div>
    </ToastContext>
  );
}
