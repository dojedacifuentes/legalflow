"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { Client, GeneratedDocument, LaborCase, LawyerConfig } from "@/types";
import { generateLegalPDF } from "@/lib/pdf";

interface PDFButtonProps {
  document: GeneratedDocument;
  client: Client;
  caseData: LaborCase;
  lawyer: LawyerConfig;
}

export default function PDFButton({ document, client, caseData, lawyer }: PDFButtonProps) {
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      className="lf-button lf-button-primary"
      disabled={pending}
      title="Descargar PDF"
      onClick={async () => {
        setPending(true);
        try {
          await generateLegalPDF(document, client, caseData, lawyer);
        } finally {
          setPending(false);
        }
      }}
    >
      <Download size={16} />
      {pending ? "Generando" : "PDF"}
    </button>
  );
}
