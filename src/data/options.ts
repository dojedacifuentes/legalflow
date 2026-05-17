import type { CaseStage, CaseStatus, CaseType, DismissalCause, DocumentType, Urgency } from "@/types";

export const DISCLAIMER_LEGAL =
  "Esta herramienta entrega una evaluación preliminar y documentos de apoyo. No garantiza resultados judiciales y no reemplaza la revisión profesional del abogado.";

export const PILOT_DISCLAIMER =
  "Versión piloto. No ingresar datos sensibles reales sin medidas adicionales de seguridad. La información se almacena localmente en el navegador.";

export const caseTypeLabels: Record<CaseType, string> = {
  "despido-injustificado": "Despido injustificado",
  "nulidad-despido": "Nulidad del despido",
  "cobro-prestaciones": "Cobro de prestaciones",
  autodespido: "Autodespido",
  "tutela-laboral": "Tutela laboral",
  "despido-fuero": "Despido con fuero",
  "procedimiento-monitorio": "Procedimiento monitorio",
  "reclamo-administrativo": "Reclamo administrativo",
  "negociacion-previa": "Negociación previa",
  "defensa-empleador": "Defensa empleador"
};

export const caseTypeOptions = Object.entries(caseTypeLabels).map(([value, label]) => ({
  value: value as CaseType,
  label
}));

export const documentTypeLabels: Record<DocumentType, string> = {
  "carta-asesoria": "Carta inicial de asesoría",
  "checklist-probatorio": "Checklist probatorio",
  "informe-interno": "Informe interno",
  "demanda-despido-injustificado": "Demanda despido injustificado",
  "demanda-nulidad-despido": "Demanda nulidad despido",
  "demanda-cobro-prestaciones": "Demanda cobro prestaciones",
  "demanda-autodespido": "Demanda autodespido",
  "demanda-tutela-laboral": "Demanda tutela laboral",
  "demanda-monitoria": "Demanda monitoria",
  "acompanamiento-documentos": "Acompaña documentos",
  "tengase-presente": "Téngase presente",
  "carta-reclamo-empleador": "Carta reclamo empleador",
  "minuta-inspeccion": "Minuta Inspección del Trabajo",
  "propuesta-negociacion": "Propuesta negociación",
  "correo-cliente": "Correo cliente",
  "mensaje-whatsapp": "Mensaje WhatsApp"
};

export const documentTypeOptions = Object.entries(documentTypeLabels).map(([value, label]) => ({
  value: value as DocumentType,
  label
}));

export const caseStatusLabels: Record<CaseStatus, string> = {
  nuevo: "Nuevo",
  evaluacion: "Evaluación",
  preparacion: "Preparación",
  negociacion: "Negociación",
  judicial: "Judicial",
  cerrado: "Cerrado"
};

export const caseStageLabels: Record<CaseStage, string> = {
  consulta: "Consulta",
  antecedentes: "Antecedentes",
  carta: "Carta / finiquito",
  "reclamo-dt": "Reclamo DT",
  demanda: "Demanda",
  audiencia: "Audiencia",
  cumplimiento: "Cumplimiento"
};

export const urgencyLabels: Record<Urgency, string> = {
  baja: "Baja",
  media: "Media",
  alta: "Alta",
  critica: "Crítica"
};

export const dismissalCauseLabels: Record<DismissalCause, string> = {
  "sin-causal": "Sin causal informada",
  "art-159": "Art. 159 CT",
  "art-160": "Art. 160 CT",
  "art-161": "Art. 161 CT",
  "mutuo-acuerdo": "Mutuo acuerdo",
  renuncia: "Renuncia",
  "vencimiento-plazo": "Vencimiento de plazo",
  "necesidades-empresa": "Necesidades de la empresa",
  "incumplimiento-grave": "Incumplimiento grave"
};

export const legalArticles = [
  "Art. 7 CT: contrato individual de trabajo.",
  "Art. 8 CT: presunción de laboralidad.",
  "Art. 9 CT: escrituración del contrato.",
  "Art. 10 CT: estipulaciones mínimas.",
  "Art. 41 CT: remuneración.",
  "Art. 54 y siguientes CT: pago y protección de remuneraciones.",
  "Art. 63 CT: reajustes e intereses.",
  "Art. 67 y siguientes CT: feriado anual.",
  "Art. 159 CT: causales objetivas de término.",
  "Art. 160 CT: causales imputables al trabajador.",
  "Art. 161 CT: necesidades de la empresa y desahucio.",
  "Art. 162 CT: formalidades del despido y nulidad por cotizaciones impagas.",
  "Art. 163 CT: indemnización por años de servicio.",
  "Art. 168 CT: acción por despido injustificado y recargos.",
  "Art. 171 CT: despido indirecto o autodespido.",
  "Art. 172 CT: base de cálculo.",
  "Art. 173 CT: límites y reglas de indemnización.",
  "Art. 420 CT: competencia laboral.",
  "Art. 446 CT: requisitos de la demanda.",
  "Art. 454 CT: reglas de prueba.",
  "Art. 485 CT: tutela de derechos fundamentales.",
  "Art. 489 CT: acción de tutela con ocasión del despido.",
  "Art. 496 y siguientes CT: procedimiento monitorio."
];
