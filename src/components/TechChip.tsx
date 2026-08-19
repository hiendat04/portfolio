import { getTechIcon } from "@/lib/tech-icons";

export function TechChip({ name }: { name: string }) {
  const icon = getTechIcon(name);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-xs text-muted">
      {icon?.({ className: "h-3.5 w-3.5 shrink-0", "aria-hidden": true })}
      {name}
    </span>
  );
}
