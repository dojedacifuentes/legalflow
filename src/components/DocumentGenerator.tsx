"use client";

import { FileSignature, Sparkles } from "lucide-react";
import { useState } from "react";
import type { Client, DocumentType, GeneratedDocument, LaborCase, LawyerConfig } from "@/types";
import { documentTypeLabels, documentTypeOptions } from "@/data/options";
import { generateDocument } from "@/lib/documents";

interface DocumentGeneratorProps {
  client?: Client;
  caseData?: LaborCase;
  lawyer: LawyerConfig;
  onGenerated: (document: GeneratedDocument) => void;
}

const priorityDocs: DocumentType[] = ["carta-asesoria", "checklist-probatorio", "informe-interno", "demanda-despido-injustificado", "demanda-nulidad-despido", "correo-cliente", "mensaje-whatsapp"];

export default function DocumentGenerator({ client, caseData, lawyer, onGenerated }: DocumentGeneratorProps) {
  const [type, setType] = useState<DocumentType>("carta-asesoria");
  const canGenerate = Boolean(client && caseData);

  const handleGenerate = (nextType = type) => {
    if (!client || !caseData) return;
    onGenerated(generateDocument(nextType, client, caseData, lawyer));
  };

  return (
    <section className="lf-panel rounded-xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Generador de escritos</p>
          <h3 className="mt-1 text-xl font-bold text-[#1f252b]">{client ? client.nombre : "Sin caso seleccionado"}</h3>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f4eadc] text-[#8a5a25]">
          <FileSignature size={21} />
        </span>
      </div>

      <div className="mt-5">
        <span className="lf-label">Documento</span>
        <select className="lf-input" value={type} onChange={(event) => setType(event.target.value as DocumentType)} disabled={!canGenerate}>
          {documentTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {priorityDocs.map((docType) => (
          <button
            type="button"
            key={docType}
            disabled={!canGenerate}
            onClick={() => {
              setType(docType);
              handleGenerate(docType);
            }}
            className="lf-chip disabled:cursor-not-allowed disabled:opacity-45"
          >
            {documentTypeLabels[docType]}
          </button>
        ))}
      </div>

      <button type="button" disabled={!canGenerate} onClick={() => handleGenerate()} className="lf-button lf-button-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-45">
        <Sparkles size={16} />
        Generar documento
      </button>
    </section>
  );
}
