import type { LucideIcon } from "lucide-react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AlertBoxProps {
  title: string;
  items: string[];
  icon?: LucideIcon;
  tone?: "amber" | "red" | "green" | "petrol";
}

const tones = {
  amber: "border-[#d6b780] bg-[#fbf5ea] text-[#6b471f]",
  red: "border-[#c9928f] bg-[#f8ecea] text-[#6e282b]",
  green: "border-[#9bb8ae] bg-[#eef6f2] text-[#1f594c]",
  petrol: "border-[#9eb8bb] bg-[#edf4f4] text-[#183d43]"
};

export default function AlertBox({ title, items, icon: Icon = AlertTriangle, tone = "amber" }: AlertBoxProps) {
  if (!items.length) return null;
  return (
    <section className={cn("rounded-xl border p-4", tones[tone])}>
      <div className="flex items-center gap-2">
        <Icon size={17} />
        <h3 className="text-sm font-bold">{title}</h3>
      </div>
      <ul className="mt-3 space-y-2 text-sm leading-5">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-current opacity-60" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
