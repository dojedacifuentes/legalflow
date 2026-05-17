import { cn } from "@/lib/utils";

interface ViabilityMeterProps {
  label: string;
  value: number;
  tone?: "petrol" | "green" | "amber" | "red";
}

const bars = {
  petrol: "bg-[#183d43]",
  green: "bg-[#236355]",
  amber: "bg-[#b98648]",
  red: "bg-[#7f2f33]"
};

export default function ViabilityMeter({ label, value, tone = "petrol" }: ViabilityMeterProps) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div className="rounded-xl border border-[#ddd7cb] bg-white/70 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-bold text-[#2d383e]">{label}</span>
        <span className="text-sm font-bold text-[#183d43]">{safe}/100</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#ebe7dd]">
        <div className={cn("h-full rounded-full transition-all duration-500", bars[tone])} style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}
