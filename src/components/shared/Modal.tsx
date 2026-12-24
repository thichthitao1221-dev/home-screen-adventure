import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** "sheet" slides up from the bottom; "center" pops in the middle. */
  variant?: "center" | "sheet";
  className?: string;
}

/** Floating game pop-up, kept inside the phone frame (no portal). */
export function Modal({ title, onClose, children, variant = "center", className }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className={cn(
        "absolute inset-0 z-40 flex bg-ink/70 backdrop-blur-sm",
        variant === "center" ? "items-center justify-center p-4" : "items-end",
      )}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "glass flex max-h-[84%] w-full flex-col shadow-(--shadow-pop)",
          variant === "center" ? "animate-pop rounded-3xl" : "animate-slide-up rounded-t-3xl",
          className,
        )}
      >
        <div className="flex shrink-0 items-center gap-2 px-4 pt-3 pb-2">
          <h2 className="font-display min-w-0 flex-1 truncate text-lg font-bold">{title}</h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="bg-secondary text-secondary-foreground grid size-8 shrink-0 place-items-center rounded-full active:scale-90"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
      </div>
    </div>
  );
}
