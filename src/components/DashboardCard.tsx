import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone?: "petrol" | "green" | "amber" | "red" | "graphite";
}

const tones = {
  petrol: "bg-[#e4eeee] text-[#183d43]",
  green: "bg-[#e5efeb] text-[#236355]",
  amber: "bg-[#f4eadc] text-[#8a5a25]",
  red: "bg-[#f2e4e2] text-[#7f2f33]",
  graphite: "bg-[#ebe9e3] text-[#1f252b]"
};

export default function DashboardCard({ label, value, detail, icon: Icon, tone = "petrol" }: DashboardCardProps) {
  return (
    <div className="lf-panel rounded-xl p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_60px_rgba(31,37,43,0.11)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#667176]">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-normal text-[#1f252b]">{value}</p>
        </div>
        <span className={cn("grid h-11 w-11 place-items-center rounded-xl", tones[tone])}>
          <Icon size={20} strokeWidth={1.9} />
        </span>
      </div>
      {detail ? <p className="mt-3 text-sm leading-5 text-[#667176]">{detail}</p> : null}
    </div>
  );
}
