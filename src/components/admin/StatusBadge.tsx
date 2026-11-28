import { bookingStatusMeta } from "@/lib/format";

const toneStyles: Record<string, string> = {
  pending: "border-gold/40 bg-gold/10 text-gold-deep",
  success: "border-emerald-600/30 bg-emerald-50 text-emerald-700",
  danger: "border-crimson/30 bg-crimson/5 text-crimson",
  neutral: "border-obsidian/20 bg-obsidian/5 text-obsidian/60",
};

export function StatusBadge({ status }: { status: string }) {
  const meta = bookingStatusMeta[status] ?? {
    label: status,
    tone: "neutral" as const,
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold ${toneStyles[meta.tone]}`}
    >
      {meta.label}
    </span>
  );
}
