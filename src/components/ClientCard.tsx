"use client";

import { BriefcaseBusiness, FileText, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import type { Client } from "@/types";
import EmailButton from "@/components/EmailButton";
import WhatsAppButton from "@/components/WhatsAppButton";

interface ClientCardProps {
  client: Client;
  caseCount: number;
  onViewCases: () => void;
  onNewCase: () => void;
  onDocuments: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ClientCard({ client, caseCount, onViewCases, onNewCase, onDocuments, onEdit, onDelete }: ClientCardProps) {
  const message = `Hola ${client.nombre}, le escribo desde LegalFlow para coordinar antecedentes de su caso laboral.`;

  return (
    <article className="lf-panel rounded-xl p-5 transition duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-[#1f252b]">{client.nombre}</h3>
            <span className="rounded-full border border-[#ddd7cb] bg-white/70 px-2.5 py-1 text-xs font-bold uppercase text-[#667176]">
              {client.tipo}
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-[#667176]">{client.rut}</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={onEdit} className="rounded-lg p-2 text-[#667176] transition hover:bg-[#ebe7dd]" title="Editar cliente">
            <Pencil size={16} />
          </button>
          <button type="button" onClick={onDelete} className="rounded-lg p-2 text-[#7f2f33] transition hover:bg-[#f2e4e2]" title="Eliminar cliente">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-2 text-sm text-[#4d585e]">
        <span className="flex items-center gap-2">
          <MapPin size={15} className="text-[#b98648]" />
          {client.ciudad || "Ciudad no informada"}
        </span>
        <span className="flex items-center gap-2">
          <BriefcaseBusiness size={15} className="text-[#183d43]" />
          {caseCount} caso{caseCount === 1 ? "" : "s"} asociado{caseCount === 1 ? "" : "s"}
        </span>
      </div>

      {client.notas ? <p className="mt-4 rounded-xl bg-[#f8f6f0] p-3 text-sm leading-5 text-[#667176]">{client.notas}</p> : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={onViewCases} className="lf-button lf-button-secondary">
          <BriefcaseBusiness size={16} />
          Ver casos
        </button>
        <button type="button" onClick={onNewCase} className="lf-button lf-button-primary">
          <Plus size={16} />
          Nuevo caso
        </button>
        <WhatsAppButton client={client} message={message} label="WhatsApp" />
        <EmailButton client={client} subject="Antecedentes caso laboral" body={message} label="Correo" />
        <button type="button" onClick={onDocuments} className="lf-button lf-button-secondary">
          <FileText size={16} />
          Docs
        </button>
      </div>
    </article>
  );
}
