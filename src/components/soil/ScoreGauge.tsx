import { scoreBand } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export function ScoreGauge({
  score,
  size = 200,
  label,
  className,
}: {
  score: number;
  size?: number;
  label?: string;
  className?: string;
}) {
  const radius = (size - 18) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const band = scoreBand(score);
  const color =
    score >= 81
      ? "var(--success)"
      : score >= 61
        ? "var(--primary)"
        : score >= 41
          ? "var(--warning)"
          : "var(--destructive)";

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        role="img"
        aria-label={`Soil health score ${score} of 100`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={12}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="metric-number text-4xl font-extrabold" style={{ fontSize: size / 4.5 }}>
          {score}
        </span>
        <span className="text-xs font-medium text-muted-foreground">/ 100</span>
        <span className="mt-1 text-sm font-semibold" style={{ color }}>
          {label ?? band}
        </span>
      </div>
    </div>
  );
}
