"use client";

import { BarChart3, CalendarDays, FileText, Pencil, Trash2 } from "lucide-react";
import type { Client, LaborCase } from "@/types";
import { caseStageLabels, caseStatusLabels, caseTypeLabels } from "@/data/options";
import { calculatePreliminaryAmounts } from "@/lib/calculations";
import { calculateCaseScore } from "@/lib/scoring";
import { formatCLP, formatDate } from "@/lib/utils";
import RiskBadge from "@/components/RiskBadge";
import ViabilityMeter from "@/components/ViabilityMeter";

interface CaseCardProps {
  caseData: LaborCase;
  client?: Client;
  onSelect: () => void;
  onEvaluate: () => void;
  onDocuments: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function CaseCard({ caseData, client, onSelect, onEvaluate, onDocuments, onEdit, onDelete }: CaseCardProps) {
  const score = calculateCaseScore(caseData);
  const amounts = calculatePreliminaryAmounts(caseData);

  return (
    <article className="lf-panel rounded-xl p-5 transition duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-4">
        <button type="button" onClick={onSelect} className="min-w-0 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-[#1f252b]">{caseTypeLabels[caseData.tipoCaso]}</h3>
            <RiskBadge level={score.riskLevel} />
          </div>
          <p className="mt-1 text-sm font-semibold text-[#667176]">{client?.nombre ?? "Cliente no encontrado"}</p>
        </button>
        <div className="flex items-center gap-1">
          <button type="button" onClick={onEdit} className="rounded-lg p-2 text-[#667176] transition hover:bg-[#ebe7dd]" title="Editar caso">
            <Pencil size={16} />
          </button>
          <button type="button" onClick={onDelete} className="rounded-lg p-2 text-[#7f2f33] transition hover:bg-[#f2e4e2]" title="Eliminar caso">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-[#ddd7cb] bg-white/60 p-3">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#667176]">Estado</p>
          <p className="mt-1 text-sm font-bold text-[#1f252b]">{caseStatusLabels[caseData.estado]} · {caseStageLabels[caseData.etapa]}</p>
        </div>
        <div className="rounded-xl border border-[#ddd7cb] bg-white/60 p-3">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#667176]">Cuantía preliminar</p>
          <p className="mt-1 text-sm font-bold text-[#1f252b]">{formatCLP(caseData.montoEstimado || amounts.totalPreliminar)}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 text-sm text-[#4d585e] sm:grid-cols-2">
        <span className="flex items-center gap-2">
          <CalendarDays size={15} className="text-[#b98648]" />
          Término {formatDate(caseData.fechaTermino)}
        </span>
        <span>Tribunal: {caseData.tribunal}</span>
      </div>

      <div className="mt-4">
        <ViabilityMeter label="Viabilidad" value={score.viabilityScore} tone={score.viabilityScore >= 70 ? "green" : score.viabilityScore >= 50 ? "amber" : "red"} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={onEvaluate} className="lf-button lf-button-primary">
          <BarChart3 size={16} />
          Evaluar
        </button>
        <button type="button" onClick={onDocuments} className="lf-button lf-button-secondary">
          <FileText size={16} />
          Documentos
        </button>
      </div>
    </article>
  );
}
