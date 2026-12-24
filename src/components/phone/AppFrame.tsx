import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  title: ReactNode;
  onBack: () => void;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  bodyClass?: string;
}

export function AppFrame({ title, onBack, right, children, footer, bodyClass }: Props) {
  return (
    <section className="bg-background animate-pop absolute inset-0 z-10 flex flex-col">
      <header className="bg-card flex shrink-0 items-center gap-2 px-2 py-2.5">
        <button
          aria-label="Quay lại"
          onClick={onBack}
          className="bg-secondary grid size-9 shrink-0 place-items-center rounded-full active:scale-90"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="font-display flex min-w-0 flex-1 items-center gap-2 truncate text-base font-bold">{title}</div>
        {right}
      </header>
      <div className={cn("no-scrollbar min-h-0 flex-1 overflow-y-auto p-3", bodyClass)}>{children}</div>
      {footer}
    </section>
  );
}
