import type { ReactNode } from "react";

type Variant = "online" | "p2p" | "cloud" | "sending" | "receiving";

const styles: Record<Variant, string> = {
  online: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
  p2p: "bg-teal-500/20 text-teal-200 border-teal-400/40",
  cloud: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  sending: "bg-sky-500/20 text-sky-200 border-sky-400/40",
  receiving: "bg-violet-500/20 text-violet-200 border-violet-400/40",
};

export function Badge({ children, variant }: { children: ReactNode; variant: Variant }) {
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs ${styles[variant]}`}>{children}</span>;
}
