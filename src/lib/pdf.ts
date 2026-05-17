import { DISCLAIMER_LEGAL, PILOT_DISCLAIMER, caseTypeLabels } from "@/data/options";
import type { Client, GeneratedDocument, LaborCase, LawyerConfig } from "@/types";
import { formatDate } from "@/lib/utils";

type JsPDFDocument = import("jspdf").jsPDF;

function addHeader(doc: JsPDFDocument, lawyer: LawyerConfig, page: number) {
  doc.setFillColor(24, 37, 45);
  doc.rect(0, 0, 210, 20, "F");
  doc.setFillColor(185, 134, 72);
  doc.rect(0, 20, 210, 1.2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(244, 241, 234);
  doc.text(lawyer.estudio || "LegalFlow Laboral Chile", 16, 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(185, 196, 199);
  doc.text(`Página ${page}`, 194, 11, { align: "right" });
}

function addFooter(doc: JsPDFDocument, lawyer: LawyerConfig) {
  doc.setFillColor(248, 247, 243);
  doc.rect(0, 282, 210, 15, "F");
  doc.setDrawColor(223, 218, 209);
  doc.line(16, 282, 194, 282);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(93, 103, 109);
  doc.text(`${lawyer.nombre} · ${lawyer.correo} · ${lawyer.telefono}`, 16, 289);
  doc.text("Documento generado localmente en navegador", 194, 289, { align: "right" });
}

function ensurePage(doc: JsPDFDocument, y: number, lawyer: LawyerConfig, pageRef: { value: number }) {
  if (y < 268) return y;
  addFooter(doc, lawyer);
  doc.addPage();
  pageRef.value += 1;
  addHeader(doc, lawyer, pageRef.value);
  return 32;
}

function addParagraph(doc: JsPDFDocument, text: string, x: number, y: number, width: number, lawyer: LawyerConfig, pageRef: { value: number }) {
  const clean = text.trim();
  if (!clean) return y + 3;

  const isTitle = clean.length < 70 && clean === clean.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(clean);
  if (isTitle) {
    y = ensurePage(doc, y + 3, lawyer, pageRef);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(24, 37, 45);
    doc.text(clean, x, y);
    doc.setDrawColor(185, 134, 72);
    doc.line(x, y + 2.5, x + 36, y + 2.5);
    return y + 8;
  }

  doc.setFont("helvetica", clean.startsWith("-") || /^\d+\./.test(clean) ? "normal" : "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(42, 50, 55);
  const lines = doc.splitTextToSize(clean, width);
  for (const line of lines) {
    y = ensurePage(doc, y, lawyer, pageRef);
    doc.text(line, x, y);
    y += 5;
  }
  return y + 1.5;
}

export async function generateLegalPDF(document: GeneratedDocument, client: Client, caseData: LaborCase, lawyer: LawyerConfig) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageRef = { value: 1 };

  doc.setProperties({
    title: document.title,
    subject: caseTypeLabels[caseData.tipoCaso],
    author: lawyer.nombre,
    creator: "LegalFlow Laboral Chile"
  });

  doc.setFillColor(248, 247, 243);
  doc.rect(0, 0, 210, 297, "F");
  doc.setFillColor(24, 37, 45);
  doc.rect(0, 0, 210, 74, "F");
  doc.setFillColor(185, 134, 72);
  doc.rect(0, 74, 210, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(244, 241, 234);
  doc.text("LEGALFLOW LABORAL CHILE", 16, 24);

  doc.setFontSize(26);
  const titleLines = doc.splitTextToSize(document.title.toUpperCase(), 150);
  doc.text(titleLines, 16, 42);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(190, 201, 202);
  doc.text(`Cliente: ${client.nombre}`, 16, 91);
  doc.text(`Materia: ${caseTypeLabels[caseData.tipoCaso]}`, 16, 98);
  doc.text(`Tribunal referencial: ${caseData.tribunal}`, 16, 105);
  doc.text(`Generado: ${formatDate(document.createdAt.slice(0, 10))}`, 16, 112);

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(16, 126, 178, 32, 2, 2, "F");
  doc.setDrawColor(223, 218, 209);
  doc.roundedRect(16, 126, 178, 32, 2, 2, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(24, 37, 45);
  doc.text("Uso profesional", 22, 137);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(93, 103, 109);
  const coverDisclaimer = doc.splitTextToSize(`${DISCLAIMER_LEGAL} ${PILOT_DISCLAIMER}`, 160);
  doc.text(coverDisclaimer, 22, 145);

  addFooter(doc, lawyer);
  doc.addPage();
  pageRef.value = 2;
  addHeader(doc, lawyer, pageRef.value);

  let y = 34;
  const paragraphs = document.content.split(/\n{2,}/g);
  for (const paragraph of paragraphs) {
    y = addParagraph(doc, paragraph, 16, y, 178, lawyer, pageRef);
  }
  addFooter(doc, lawyer);

  const safeName = document.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  doc.save(`${safeName}_${client.nombre.replace(/[^a-zA-Z0-9]+/g, "_")}.pdf`);
}
