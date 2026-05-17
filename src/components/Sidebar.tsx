"use client";

import { BarChart3, BriefcaseBusiness, FileText, Gavel, LayoutDashboard, Settings, UsersRound } from "lucide-react";
import type { AppView } from "@/types";
import { cn } from "@/lib/utils";

interface SidebarProps {
  view: AppView;
  onChange: (view: AppView) => void;
}

const items: Array<{ view: AppView; label: string; icon: typeof LayoutDashboard }> = [
  { view: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { view: "clientes", label: "Clientes", icon: UsersRound },
  { view: "casos", label: "Casos", icon: BriefcaseBusiness },
  { view: "evaluacion", label: "Evaluación", icon: BarChart3 },
  { view: "documentos", label: "Documentos", icon: FileText },
  { view: "configuracion", label: "Configuración", icon: Settings }
];

export default function Sidebar({ view, onChange }: SidebarProps) {
  return (
    <aside className="hidden min-h-screen w-[280px] shrink-0 border-r border-[#ddd7cb] bg-[#1f252b] text-[#f5f2ea] lg:flex lg:flex-col">
      <div className="border-b border-white/10 px-6 py-6">
        <button type="button" onClick={() => onChange("dashboard")} className="flex w-full items-center gap-3 text-left">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#b98648] text-[#1f252b]">
            <Gavel size={21} />
          </span>
          <span>
            <span className="block text-base font-bold">LegalFlow</span>
            <span className="block text-xs font-semibold text-[#b9c4c7]">Laboral Chile</span>
          </span>
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-4 py-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = view === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onChange(item.view)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition",
                active ? "bg-[#f5f2ea] text-[#183d43] shadow-lg shadow-black/10" : "text-[#c9d1d1] hover:bg-white/8 hover:text-white"
              )}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-white/10 px-5 py-5">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#b98648]">Piloto local</p>
          <p className="mt-2 text-xs leading-5 text-[#b9c4c7]">Datos guardados en el navegador. Sin backend ni claves externas.</p>
        </div>
      </div>
    </aside>
  );
}
