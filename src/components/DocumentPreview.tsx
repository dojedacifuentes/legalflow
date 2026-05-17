"use client";

import { Check, Copy, FileText } from "lucide-react";
import { useState } from "react";
import type { Client, GeneratedDocument, LaborCase, LawyerConfig } from "@/types";
import { documentEmailSubject } from "@/lib/communication";
import { copyText } from "@/lib/utils";
import EmailButton from "@/components/EmailButton";
import PDFButton from "@/components/PDFButton";
import WhatsAppButton from "@/components/WhatsAppButton";

interface DocumentPreviewProps {
  document?: GeneratedDocument;
  client?: Client;
  caseData?: LaborCase;
  lawyer: LawyerConfig;
}

export default function DocumentPreview({ document, client, caseData, lawyer }: DocumentPreviewProps) {
  const [copied, setCopied] = useState(false);

  if (!document || !client || !caseData) {
    return (
      <section className="lf-panel flex min-h-[460px] items-center justify-center rounded-xl p-6">
        <div className="max-w-sm text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#e4eeee] text-[#183d43]">
            <FileText size={22} />
          </span>
          <h3 className="mt-4 text-lg font-bold text-[#1f252b]">Vista previa documental</h3>
          <p className="mt-2 text-sm leading-6 text-[#667176]">Los documentos generados aparecerán aquí con acciones de PDF, copia, correo y WhatsApp.</p>
        </div>
      </section>
    );
  }

  const whatsappMessage =
    document.type === "mensaje-whatsapp"
      ? document.content
      : `Hola ${client.nombre}, preparé el documento "${document.title}". Te envío el resumen y coordinamos revisión.`;

  return (
    <section className="lf-panel rounded-xl">
      <div className="flex flex-col gap-4 border-b border-[#ddd7cb] p-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Vista previa</p>
          <h3 className="mt-1 text-xl font-bold text-[#1f252b]">{document.title}</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="lf-button lf-button-secondary"
            onClick={async () => {
              await copyText(document.content);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1400);
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copiado" : "Copiar"}
          </button>
          <PDFButton document={document} client={client} caseData={caseData} lawyer={lawyer} />
          <EmailButton client={client} subject={documentEmailSubject(document)} body={document.content} label="Correo" />
          <WhatsAppButton client={client} message={whatsappMessage} label="WhatsApp" />
        </div>
      </div>
      <div className="max-h-[68vh] overflow-auto p-5">
        <div className="rounded-xl border border-[#ddd7cb] bg-white px-6 py-7 shadow-inner">
          <div className="document-prose">{document.content}</div>
        </div>
      </div>
    </section>
  );
}
