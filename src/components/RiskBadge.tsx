import type { RiskLevel, Urgency } from "@/types";
import { cn } from "@/lib/utils";

interface RiskBadgeProps {
  level: RiskLevel | Urgency;
  label?: string;
}

const styles: Record<string, string> = {
  bajo: "border-[#9bb8ae] bg-[#e5efeb] text-[#236355]",
  baja: "border-[#9bb8ae] bg-[#e5efeb] text-[#236355]",
  medio: "border-[#d6b780] bg-[#f4eadc] text-[#8a5a25]",
  media: "border-[#d6b780] bg-[#f4eadc] text-[#8a5a25]",
  alto: "border-[#c9928f] bg-[#f2e4e2] text-[#7f2f33]",
  alta: "border-[#c9928f] bg-[#f2e4e2] text-[#7f2f33]",
  critico: "border-[#7f2f33] bg-[#7f2f33] text-white",
  critica: "border-[#7f2f33] bg-[#7f2f33] text-white"
};

export default function RiskBadge({ level, label }: RiskBadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold uppercase", styles[level])}>
      {label ?? level}
    </span>
  );
}
