import type { CaseScore, LaborCase, RiskLevel } from "@/types";
import { calculatePreliminaryAmounts } from "@/lib/calculations";

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function unique(items: string[]) {
  return Array.from(new Set(items));
}

export function calculateCaseScore(caseData: LaborCase): CaseScore {
  let viabilityScore = caseData.parteRepresentada === "trabajador" ? 58 : 54;
  let evidenceScore = 45;
  let urgencyScore = caseData.urgencia === "critica" ? 90 : caseData.urgencia === "alta" ? 76 : caseData.urgencia === "media" ? 54 : 34;

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const alerts: string[] = [];
  const recommendedActions: string[] = [];

  if (!caseData.existeCartaDespido) {
    viabilityScore += caseData.parteRepresentada === "trabajador" ? 14 : -10;
    alerts.push("Alerta formal: no existe carta de despido. Revisar cumplimiento del art. 162 CT y estrategia probatoria.");
    strengths.push("Ausencia de carta puede favorecer la tesis del trabajador respecto de formalidades del despido.");
    recommendedActions.push("Solicitar de inmediato comunicaciones de término, comprobantes de envío y respaldo de recepción.");
  }

  if (caseData.existeCartaDespido && !caseData.cartaDespidoSuficiente) {
    viabilityScore += caseData.parteRepresentada === "trabajador" ? 9 : -8;
    weaknesses.push("Carta de despido aparentemente insuficiente: puede existir debate sobre precisión, hechos y causal invocada.");
    recommendedActions.push("Contrastar carta con hechos, fecha, causal legal y prueba disponible antes de redactar demanda o defensa.");
  }

  if (!caseData.cotizacionesPagadas) {
    viabilityScore += caseData.parteRepresentada === "trabajador" ? 16 : -14;
    urgencyScore += 8;
    alerts.push("Cotizaciones impagas: evaluar nulidad del despido conforme al art. 162 CT.");
    strengths.push("Posible activación de nulidad del despido por incumplimiento previsional.");
    recommendedActions.push("Obtener certificados AFP, AFC, Fonasa/Isapre y Previred antes de cerrar cuantía.");
  }

  if (caseData.existeFiniquito && !caseData.reservaDerechos) {
    viabilityScore -= caseData.parteRepresentada === "trabajador" ? 12 : -8;
    alerts.push("Finiquito sin reserva: riesgo relevante de poder liberatorio y discusión sobre acciones subsistentes.");
    weaknesses.push("Debe revisarse contenido, formalidades, ratificación y alcance de renuncias.");
    recommendedActions.push("Analizar si existen conceptos no comprendidos, vicios de consentimiento o materias no transadas.");
  }

  if (caseData.reservaDerechos) {
    viabilityScore += caseData.parteRepresentada === "trabajador" ? 8 : -4;
    strengths.push("Reserva de derechos preserva espacio de discusión judicial sobre prestaciones y causal.");
  }

  if (caseData.causalDespido === "art-160" || caseData.causalDespido === "incumplimiento-grave") {
    alerts.push("Causal art. 160 CT: el eje será la prueba del incumplimiento grave y su proporcionalidad.");
    recommendedActions.push("Revisar prueba del empleador: registros internos, comunicaciones, amonestaciones, testigos y trazabilidad.");
    if (!caseData.pruebaDocumental || !caseData.testigos) {
      viabilityScore += caseData.parteRepresentada === "trabajador" ? 10 : -12;
      weaknesses.push("La defensa del art. 160 pierde fuerza si no hay prueba consistente y contemporánea.");
    }
  }

  if (caseData.causalDespido === "art-161" || caseData.causalDespido === "necesidades-empresa") {
    alerts.push("Causal art. 161 CT: revisar realidad de la necesidad empresarial, carta y pago oportuno de indemnizaciones.");
    recommendedActions.push("Comparar carta con reorganización efectiva, supresión de cargo, reemplazos y documentos financieros.");
  }

  const hasTutelaFacts =
    caseData.tipoCaso === "tutela-laboral" ||
    caseData.vulneracionDerechos ||
    caseData.acosoLaboral ||
    caseData.acosoSexual ||
    caseData.discriminacion;

  if (hasTutelaFacts) {
    viabilityScore += caseData.parteRepresentada === "trabajador" ? 10 : -10;
    urgencyScore += 14;
    alerts.push("Posible tutela laboral: activar análisis de arts. 485 y 489 CT y cautelar plazos.");
    strengths.push("Hechos compatibles con vulneración de derechos fundamentales si se logra relato indicario coherente.");
    recommendedActions.push("Construir matriz de indicios: hecho, fecha, derecho afectado, soporte documental y testigo.");
  }

  if (caseData.fuero || caseData.embarazo || caseData.sindicato || caseData.licenciaMedica) {
    urgencyScore += 16;
    alerts.push("Alerta crítica: posible fuero o protección reforzada. Revisar autorización judicial, embarazo, licencia o actividad sindical.");
    recommendedActions.push("Priorizar antecedentes de fuero, certificados médicos, comunicaciones sindicales y fechas exactas.");
  }

  if (caseData.pruebaDocumental) {
    evidenceScore += 22;
    strengths.push("Existe prueba documental disponible para sostener el relato.");
  } else {
    weaknesses.push("Falta prueba documental central.");
  }

  if (caseData.testigos) {
    evidenceScore += 16;
    strengths.push("Hay testigos potenciales para audiencia preparatoria y juicio.");
  } else {
    weaknesses.push("No se registran testigos identificados.");
  }

  if (caseData.mensajesCorreos) {
    evidenceScore += 12;
    strengths.push("Mensajes o correos pueden ordenar cronología y reforzar indicios.");
  }

  if (!caseData.pruebaDocumental && !caseData.testigos) {
    evidenceScore -= 28;
    viabilityScore -= 14;
    alerts.push("Riesgo probatorio alto: no existen documentos ni testigos identificados.");
    recommendedActions.push("No presentar acción sin antes reconstruir prueba mínima y cronología de hechos.");
  }

  if (caseData.reclamoInspeccion) {
    evidenceScore += 6;
    strengths.push("Reclamo ante Inspección del Trabajo aporta trazabilidad administrativa.");
  }

  if (caseData.comparendo) {
    evidenceScore += 4;
    recommendedActions.push("Revisar acta de comparendo, oferta, reconocimiento de deuda y materias no conciliadas.");
  }

  if (caseData.remuneracionesAdeudadas || caseData.feriadoPendiente || caseData.horasExtra) {
    viabilityScore += caseData.parteRepresentada === "trabajador" ? 7 : -5;
    recommendedActions.push("Separar prestaciones ciertas de controversias indemnizatorias para una negociación más limpia.");
  }

  const amounts = calculatePreliminaryAmounts(caseData);
  const economicScore = clampScore(
    amounts.totalPreliminar > 15000000 ? 92 : amounts.totalPreliminar > 8000000 ? 78 : amounts.totalPreliminar > 3000000 ? 62 : 42
  );

  if (amounts.totalPreliminar > 0) {
    strengths.push("Existe cuantía preliminar identificable para negociación o demanda.");
  }

  const finalViability = clampScore(viabilityScore);
  const finalEvidence = clampScore(evidenceScore);
  const finalUrgency = clampScore(urgencyScore);
  const riskIndex = 100 - (finalViability * 0.45 + finalEvidence * 0.35) + finalUrgency * 0.2;

  let riskLevel: RiskLevel = "bajo";
  if (riskIndex >= 72 || alerts.some((alert) => alert.toLowerCase().includes("crítica"))) riskLevel = "critico";
  else if (riskIndex >= 58) riskLevel = "alto";
  else if (riskIndex >= 42) riskLevel = "medio";

  if (recommendedActions.length === 0) {
    recommendedActions.push("Validar antecedentes esenciales, cuantía y plazo antes de enviar comunicaciones o escritos.");
  }

  return {
    viabilityScore: finalViability,
    evidenceScore: finalEvidence,
    urgencyScore: finalUrgency,
    economicScore,
    riskLevel,
    strengths: unique(strengths),
    weaknesses: unique(weaknesses),
    alerts: unique(alerts),
    recommendedActions: unique(recommendedActions)
  };
}
