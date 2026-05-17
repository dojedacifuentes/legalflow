export type ClientType = "trabajador" | "empleador";

export type CaseType =
  | "despido-injustificado"
  | "nulidad-despido"
  | "cobro-prestaciones"
  | "autodespido"
  | "tutela-laboral"
  | "despido-fuero"
  | "procedimiento-monitorio"
  | "reclamo-administrativo"
  | "negociacion-previa"
  | "defensa-empleador";

export type CaseStatus = "nuevo" | "evaluacion" | "preparacion" | "negociacion" | "judicial" | "cerrado";
export type CaseStage = "consulta" | "antecedentes" | "carta" | "reclamo-dt" | "demanda" | "audiencia" | "cumplimiento";
export type Urgency = "baja" | "media" | "alta" | "critica";
export type RepresentedParty = "trabajador" | "empleador";
export type RiskLevel = "bajo" | "medio" | "alto" | "critico";

export type DismissalCause =
  | "sin-causal"
  | "art-159"
  | "art-160"
  | "art-161"
  | "mutuo-acuerdo"
  | "renuncia"
  | "vencimiento-plazo"
  | "necesidades-empresa"
  | "incumplimiento-grave";

export type DocumentType =
  | "carta-asesoria"
  | "checklist-probatorio"
  | "informe-interno"
  | "demanda-despido-injustificado"
  | "demanda-nulidad-despido"
  | "demanda-cobro-prestaciones"
  | "demanda-autodespido"
  | "demanda-tutela-laboral"
  | "demanda-monitoria"
  | "acompanamiento-documentos"
  | "tengase-presente"
  | "carta-reclamo-empleador"
  | "minuta-inspeccion"
  | "propuesta-negociacion"
  | "correo-cliente"
  | "mensaje-whatsapp";

export interface Client {
  id: string;
  nombre: string;
  rut: string;
  telefono: string;
  correo: string;
  ciudad: string;
  domicilio: string;
  tipo: ClientType;
  notas: string;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedDocument {
  id: string;
  caseId: string;
  clientId: string;
  type: DocumentType;
  title: string;
  content: string;
  createdAt: string;
}

export interface LaborCase {
  id: string;
  clienteId: string;
  tipoCaso: CaseType;
  estado: CaseStatus;
  etapa: CaseStage;
  ciudad: string;
  tribunal: string;
  parteRepresentada: RepresentedParty;
  fechaIngreso: string;
  fechaTermino: string;
  causalDespido: DismissalCause;
  existeCartaDespido: boolean;
  cartaDespidoSuficiente: boolean;
  existeFiniquito: boolean;
  reservaDerechos: boolean;
  cotizacionesPagadas: boolean;
  remuneracionesAdeudadas: boolean;
  feriadoPendiente: boolean;
  horasExtra: boolean;
  fuero: boolean;
  licenciaMedica: boolean;
  embarazo: boolean;
  sindicato: boolean;
  acosoLaboral: boolean;
  acosoSexual: boolean;
  discriminacion: boolean;
  accidenteLaboral: boolean;
  vulneracionDerechos: boolean;
  reclamoInspeccion: boolean;
  comparendo: boolean;
  pruebaDocumental: boolean;
  testigos: boolean;
  mensajesCorreos: boolean;
  montoRemuneracion: number;
  aniosServicio: number;
  montoEstimado: number;
  urgencia: Urgency;
  notas: string;
  documentosGenerados: GeneratedDocument[];
  createdAt: string;
  updatedAt: string;
}

export interface LawyerConfig {
  nombre: string;
  estudio: string;
  rut: string;
  correo: string;
  telefono: string;
  ciudad: string;
  domicilio: string;
  firma: string;
}

export interface CaseScore {
  viabilityScore: number;
  evidenceScore: number;
  urgencyScore: number;
  economicScore: number;
  riskLevel: RiskLevel;
  strengths: string[];
  weaknesses: string[];
  alerts: string[];
  recommendedActions: string[];
}

export interface PreliminaryCalculation {
  indemnizacionSustitutiva: number;
  indemnizacionAniosServicio: number;
  recargoArt168: number;
  feriadoProporcional: number;
  remuneracionesAdeudadas: number;
  totalPreliminar: number;
}

export interface AppState {
  clients: Client[];
  cases: LaborCase[];
  lawyerConfig: LawyerConfig;
}

export type AppView = "dashboard" | "clientes" | "casos" | "evaluacion" | "documentos" | "configuracion";
