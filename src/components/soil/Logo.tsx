import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sprout className="size-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-base font-extrabold tracking-tight",
            dark && "text-sidebar-foreground",
          )}
        >
          SoilSmart
        </span>
        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Soil Health Cards
        </span>
      </span>
    </span>
  );
}
