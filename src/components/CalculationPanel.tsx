import { BadgeDollarSign } from "lucide-react";
import type { LaborCase } from "@/types";
import { calculatePreliminaryAmounts } from "@/lib/calculations";
import { formatCLP } from "@/lib/utils";

interface CalculationPanelProps {
  caseData: LaborCase;
}

export default function CalculationPanel({ caseData }: CalculationPanelProps) {
  const amounts = calculatePreliminaryAmounts(caseData);
  const rows = [
    ["Indemnización sustitutiva", amounts.indemnizacionSustitutiva],
    ["Años de servicio", amounts.indemnizacionAniosServicio],
    ["Recargo art. 168 CT", amounts.recargoArt168],
    ["Feriado proporcional", amounts.feriadoProporcional],
    ["Remuneraciones / horas extra", amounts.remuneracionesAdeudadas]
  ] as const;

  return (
    <section className="lf-panel rounded-xl p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Calculadora preliminar</p>
          <h3 className="mt-1 text-xl font-bold text-[#1f252b]">{formatCLP(amounts.totalPreliminar)}</h3>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#e5efeb] text-[#236355]">
          <BadgeDollarSign size={21} />
        </span>
      </div>
      <div className="mt-5 divide-y divide-[#ebe7dd] rounded-xl border border-[#ddd7cb] bg-white/60">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <span className="font-semibold text-[#4d585e]">{label}</span>
            <span className="font-bold text-[#1f252b]">{formatCLP(value)}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold text-[#7b6a54]">Cálculo preliminar sujeto a revisión profesional.</p>
    </section>
  );
}
