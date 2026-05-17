import type { LaborCase, PreliminaryCalculation } from "@/types";

export function calculatePreliminaryAmounts(caseData: LaborCase): PreliminaryCalculation {
  const remuneration = Math.max(0, Number(caseData.montoRemuneracion) || 0);
  const years = Math.max(0, Math.min(11, Number(caseData.aniosServicio) || 0));
  const baseYears = remuneration * years;

  const hasDismissalAction =
    caseData.tipoCaso === "despido-injustificado" ||
    caseData.tipoCaso === "nulidad-despido" ||
    caseData.tipoCaso === "autodespido" ||
    caseData.tipoCaso === "tutela-laboral" ||
    caseData.tipoCaso === "despido-fuero";

  const indemnizacionSustitutiva = hasDismissalAction ? remuneration : 0;
  const indemnizacionAniosServicio = hasDismissalAction ? baseYears : 0;

  let recargoRate = 0;
  if (caseData.tipoCaso === "despido-injustificado" || caseData.tipoCaso === "nulidad-despido") {
    recargoRate = caseData.causalDespido === "art-160" ? 0.8 : caseData.causalDespido === "art-161" ? 0.3 : 0.5;
  }
  if (caseData.tipoCaso === "autodespido") recargoRate = 0.5;

  const recargoArt168 = Math.round(indemnizacionAniosServicio * recargoRate);
  const feriadoProporcional = caseData.feriadoPendiente ? Math.round(remuneration * 0.35) : 0;
  const remuneracionesAdeudadas = caseData.remuneracionesAdeudadas ? remuneration : 0;
  const horasExtra = caseData.horasExtra ? Math.round(remuneration * 0.2) : 0;

  return {
    indemnizacionSustitutiva,
    indemnizacionAniosServicio,
    recargoArt168,
    feriadoProporcional,
    remuneracionesAdeudadas: remuneracionesAdeudadas + horasExtra,
    totalPreliminar:
      indemnizacionSustitutiva +
      indemnizacionAniosServicio +
      recargoArt168 +
      feriadoProporcional +
      remuneracionesAdeudadas +
      horasExtra
  };
}
