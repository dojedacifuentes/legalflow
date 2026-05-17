"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import type { LaborCase } from "@/types";

interface ChecklistPanelProps {
  caseData: LaborCase;
}

export default function ChecklistPanel({ caseData }: ChecklistPanelProps) {
  const items = useMemo(() => {
    const base = [
      "Contrato de trabajo y anexos",
      "Liquidaciones de remuneraciones",
      "Carta de despido y comprobantes",
      "Finiquito o reserva de derechos",
      "Certificados AFP, AFC y salud",
      "Registro de asistencia y turnos",
      "Correos, mensajes y comunicaciones",
      "Testigos asociados a hechos concretos"
    ];
    if (!caseData.cotizacionesPagadas) base.push("Cartola histórica de cotizaciones impagas");
    if (caseData.fuero || caseData.embarazo || caseData.sindicato) base.push("Antecedentes de fuero o protección especial");
    if (caseData.vulneracionDerechos || caseData.acosoLaboral || caseData.discriminacion) base.push("Matriz de indicios de tutela laboral");
    if (caseData.reclamoInspeccion) base.push("Reclamo DT y acta de comparendo");
    return base;
  }, [caseData]);

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const completed = items.filter((item) => checked[item]).length;

  return (
    <section className="lf-panel rounded-xl p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Checklist probatorio</p>
          <h3 className="mt-1 text-xl font-bold text-[#1f252b]">
            {completed}/{items.length} completos
          </h3>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#e4eeee] text-[#183d43]">
          <ClipboardCheck size={21} />
        </span>
      </div>
      <div className="mt-5 space-y-2">
        {items.map((item) => (
          <label
            key={item}
            className="flex items-center gap-3 rounded-xl border border-[#ddd7cb] bg-white/60 px-3 py-2.5 text-sm font-semibold text-[#3e4a50] transition hover:bg-white"
          >
            <input
              type="checkbox"
              checked={Boolean(checked[item])}
              onChange={(event) => setChecked((current) => ({ ...current, [item]: event.target.checked }))}
              className="h-4 w-4 accent-[#183d43]"
            />
            <span className="flex-1">{item}</span>
            {checked[item] ? <CheckCircle2 size={16} className="text-[#236355]" /> : null}
          </label>
        ))}
      </div>
    </section>
  );
}
