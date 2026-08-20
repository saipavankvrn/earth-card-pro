import { Info } from "lucide-react";

export function DemoNotice({ text }: { text?: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-info/25 bg-info/8 px-3.5 py-2.5 text-xs text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0 text-info" />
      <p>
        {text ??
          "Demonstration data. This interface is a UI prototype — it is not connected to any laboratory, government system or live database."}
      </p>
    </div>
  );
}
