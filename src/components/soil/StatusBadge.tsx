import { cn } from "@/lib/utils";

type Tone = "good" | "medium" | "low" | "neutral" | "info";

const toneClass: Record<Tone, string> = {
  good: "bg-success/12 text-success border-success/25",
  medium: "bg-warning/15 text-warning-foreground border-warning/40",
  low: "bg-destructive/10 text-destructive border-destructive/25",
  info: "bg-info/10 text-info border-info/25",
  neutral: "bg-muted text-muted-foreground border-border",
};

export function toneFor(value: string): Tone {
  const v = value.toLowerCase();
  if (["good", "completed", "normal", "active", "excellent", "high"].includes(v)) return "good";
  if (["medium", "processing", "fair", "slightly acidic"].includes(v)) return "medium";
  if (["low", "poor", "disabled", "inactive"].includes(v)) return "low";
  if (["pending", "draft"].includes(v)) return "info";
  return "neutral";
}

export function StatusBadge({
  children,
  tone,
  className,
}: {
  children: string;
  tone?: Tone;
  className?: string;
}) {
  const resolved = tone ?? toneFor(children);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        toneClass[resolved],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  );
}
