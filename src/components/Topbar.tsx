"use client";

import { RefreshCcw, Scale, ShieldCheck } from "lucide-react";
import type { AppView, LaborCase } from "@/types";
import { caseTypeLabels } from "@/data/options";
import RiskBadge from "@/components/RiskBadge";

interface TopbarProps {
  view: AppView;
  selectedCase?: LaborCase;
  onViewChange: (view: AppView) => void;
  onResetDemo: () => void;
}

const titles: Record<AppView, string> = {
  dashboard: "Panel ejecutivo",
  clientes: "Clientes",
  casos: "Casos laborales",
  evaluacion: "Evaluación estratégica",
  documentos: "Centro documental",
  configuracion: "Configuración del abogado"
};

export default function Topbar({ view, selectedCase, onViewChange, onResetDemo }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#ddd7cb] bg-[#f5f2ea]/88 px-4 py-4 backdrop-blur-xl md:px-7">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#183d43] text-white lg:hidden">
            <Scale size={20} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-[#1f252b] md:text-2xl">{titles[view]}</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9bb8ae] bg-[#e5efeb] px-2.5 py-1 text-xs font-bold text-[#236355]">
                <ShieldCheck size={13} />
                Local
              </span>
            </div>
            {selectedCase ? (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#667176]">
                <span>{caseTypeLabels[selectedCase.tipoCaso]}</span>
                <span className="text-[#c0b6a6]">/</span>
                <RiskBadge level={selectedCase.urgencia} label={`Urgencia ${selectedCase.urgencia}`} />
              </div>
            ) : (
              <p className="mt-1 text-sm text-[#667176]">Gestión laboral chilena, documentos y estrategia desde datos guiados.</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-[#ddd7cb] bg-white/70 p-1 lg:hidden">
            {(["dashboard", "clientes", "casos", "documentos"] as AppView[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onViewChange(item)}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${view === item ? "bg-[#183d43] text-white" : "text-[#667176]"}`}
              >
                {titles[item].split(" ")[0]}
              </button>
            ))}
          </div>
          <button type="button" className="lf-button lf-button-secondary" onClick={onResetDemo} title="Restaurar datos demo">
            <RefreshCcw size={16} />
            Demo
          </button>
        </div>
      </div>
    </header>
  );
}
