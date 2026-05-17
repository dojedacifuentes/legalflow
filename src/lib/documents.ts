import { DISCLAIMER_LEGAL, PILOT_DISCLAIMER, caseTypeLabels, dismissalCauseLabels, documentTypeLabels } from "@/data/options";
import type { Client, DocumentType, GeneratedDocument, LaborCase, LawyerConfig } from "@/types";
import { calculatePreliminaryAmounts } from "@/lib/calculations";
import { calculateCaseScore } from "@/lib/scoring";
import { createId, formatCLP, formatDate, nowISO } from "@/lib/utils";

function upper(value: string) {
  return value.trim().toUpperCase();
}

function boolText(value: boolean) {
  return value ? "Sí" : "No";
}

function clientRole(client: Client, caseData: LaborCase) {
  if (caseData.parteRepresentada === "empleador") return "empleador";
  return client.tipo === "empleador" ? "empleador" : "trabajador";
}

function caseDigest(client: Client, caseData: LaborCase) {
  return [
    `Cliente: ${client.nombre}, RUT ${client.rut}.`,
    `Materia: ${caseTypeLabels[caseData.tipoCaso]}. Parte representada: ${caseData.parteRepresentada}.`,
    `Ciudad y tribunal referencial: ${caseData.ciudad}, ${caseData.tribunal}.`,
    `Relación laboral: ingreso ${formatDate(caseData.fechaIngreso)}; término ${formatDate(caseData.fechaTermino)}.`,
    `Causal informada: ${dismissalCauseLabels[caseData.causalDespido]}. Carta de despido: ${boolText(caseData.existeCartaDespido)}. Finiquito: ${boolText(caseData.existeFiniquito)}.`,
    `Remuneración base informada: ${formatCLP(caseData.montoRemuneracion)}. Años de servicio informados: ${caseData.aniosServicio}.`
  ].join("\n");
}

function missingDocuments(caseData: LaborCase) {
  const missing: string[] = [];
  if (!caseData.existeCartaDespido) missing.push("Carta de despido o comprobante de inexistencia/recepción.");
  if (!caseData.existeFiniquito) missing.push("Finiquito, constancia de no firma o propuesta entregada por el empleador.");
  if (!caseData.cotizacionesPagadas) missing.push("Certificados actualizados de AFP, AFC y salud para acreditar lagunas previsionales.");
  if (!caseData.pruebaDocumental) missing.push("Contrato, anexos, liquidaciones, registro de asistencia y comunicaciones internas.");
  if (!caseData.testigos) missing.push("Identificación de testigos con cargo, datos de contacto y hechos que conocen.");
  if (!caseData.mensajesCorreos) missing.push("Correos, WhatsApp, Teams, cartas, memorandos y respaldos digitales con fecha.");
  if (caseData.fuero || caseData.embarazo || caseData.sindicato || caseData.licenciaMedica) {
    missing.push("Antecedentes de fuero, embarazo, licencia médica o actividad sindical, con fechas exactas.");
  }
  if (caseData.vulneracionDerechos || caseData.acosoLaboral || caseData.acosoSexual || caseData.discriminacion) {
    missing.push("Matriz de indicios: conducta, fecha, autor, contexto, testigo y documento asociado.");
  }
  return missing;
}

function legalBasisForCase(caseData: LaborCase) {
  const basis: string[] = [
    "Art. 7, 8, 9 y 10 del Código del Trabajo, sobre existencia, escrituración y contenido de la relación laboral.",
    "Art. 41 y 54 y siguientes del Código del Trabajo, sobre remuneraciones y su protección.",
    "Art. 63 del Código del Trabajo, sobre reajustes e intereses cuando corresponda.",
    "Art. 420 del Código del Trabajo, sobre competencia de los Juzgados de Letras del Trabajo.",
    "Art. 446 del Código del Trabajo, sobre requisitos de la demanda.",
    "Art. 454 del Código del Trabajo, sobre reglas probatorias del procedimiento laboral."
  ];

  if (caseData.tipoCaso === "nulidad-despido" || !caseData.cotizacionesPagadas) {
    basis.push("Art. 162 del Código del Trabajo, especialmente en lo relativo a formalidades del despido y efectos de cotizaciones impagas.");
  }
  if (caseData.tipoCaso === "despido-injustificado" || caseData.causalDespido === "art-161" || caseData.causalDespido === "necesidades-empresa") {
    basis.push("Arts. 161, 163, 168, 172 y 173 del Código del Trabajo, sobre necesidades de la empresa, indemnizaciones, base de cálculo y recargos.");
  }
  if (caseData.causalDespido === "art-160" || caseData.causalDespido === "incumplimiento-grave") {
    basis.push("Art. 160 del Código del Trabajo, cuya aplicación exige hechos precisos, graves y debidamente acreditados.");
  }
  if (caseData.tipoCaso === "autodespido") {
    basis.push("Art. 171 del Código del Trabajo, sobre despido indirecto por incumplimiento grave del empleador.");
  }
  if (caseData.tipoCaso === "tutela-laboral" || caseData.vulneracionDerechos || caseData.discriminacion || caseData.acosoLaboral || caseData.acosoSexual) {
    basis.push("Arts. 485 y 489 del Código del Trabajo, sobre tutela de derechos fundamentales y tutela con ocasión del despido.");
  }
  if (caseData.tipoCaso === "procedimiento-monitorio") {
    basis.push("Arts. 496 y siguientes del Código del Trabajo, sobre procedimiento monitorio.");
  }
  if (caseData.feriadoPendiente) {
    basis.push("Art. 67 y siguientes del Código del Trabajo, sobre feriado anual y feriado proporcional.");
  }

  return basis;
}

function actionName(type: DocumentType, caseData: LaborCase) {
  const map: Partial<Record<DocumentType, string>> = {
    "demanda-despido-injustificado": "despido injustificado, indebido o improcedente y cobro de prestaciones",
    "demanda-nulidad-despido": "nulidad del despido, despido injustificado y cobro de prestaciones",
    "demanda-cobro-prestaciones": "cobro de prestaciones laborales",
    "demanda-autodespido": "despido indirecto, indemnizaciones y cobro de prestaciones",
    "demanda-tutela-laboral": "tutela laboral con ocasión del despido, indemnizaciones y cobro de prestaciones",
    "demanda-monitoria": "procedimiento monitorio laboral"
  };
  return map[type] ?? caseTypeLabels[caseData.tipoCaso].toLowerCase();
}

function buildDemand(type: DocumentType, client: Client, caseData: LaborCase, lawyer: LawyerConfig) {
  const amounts = calculatePreliminaryAmounts(caseData);
  const score = calculateCaseScore(caseData);
  const action = actionName(type, caseData);
  const role = clientRole(client, caseData);
  const opposite = role === "trabajador" ? "ex empleador" : "ex trabajador";
  const facts: string[] = [
    `Con fecha ${formatDate(caseData.fechaIngreso)}, ${client.nombre} inició una relación laboral bajo vínculo de subordinación y dependencia, con una remuneración mensual base informada de ${formatCLP(caseData.montoRemuneracion)}.`,
    `El término de la relación se produjo con fecha ${formatDate(caseData.fechaTermino)}, invocándose o discutiéndose la causal ${dismissalCauseLabels[caseData.causalDespido]}.`,
    `Según los antecedentes disponibles, carta de despido: ${boolText(caseData.existeCartaDespido)}; suficiencia de carta: ${boolText(caseData.cartaDespidoSuficiente)}; finiquito: ${boolText(caseData.existeFiniquito)}; reserva de derechos: ${boolText(caseData.reservaDerechos)}.`,
    `El caso registra como puntos relevantes: cotizaciones pagadas: ${boolText(caseData.cotizacionesPagadas)}, remuneraciones adeudadas: ${boolText(caseData.remuneracionesAdeudadas)}, feriado pendiente: ${boolText(caseData.feriadoPendiente)}, horas extra: ${boolText(caseData.horasExtra)}.`
  ];

  if (caseData.tipoCaso === "nulidad-despido" || !caseData.cotizacionesPagadas) {
    facts.push("La existencia de cotizaciones previsionales impagas obliga a revisar la sanción de nulidad del despido y sus efectos remuneracionales conforme al art. 162 del Código del Trabajo.");
  }
  if (caseData.tipoCaso === "tutela-laboral" || caseData.vulneracionDerechos) {
    facts.push("Los antecedentes seleccionados describen hechos compatibles con afectación de garantías fundamentales, por lo que se invoca un estándar de indicios y explicación suficiente de la conducta lesiva.");
  }
  if (caseData.tipoCaso === "autodespido") {
    facts.push("La salida del trabajador se funda preliminarmente en incumplimientos graves atribuidos al empleador, cuya entidad debe probarse con antecedentes coetáneos y coherentes.");
  }
  if (caseData.parteRepresentada === "empleador") {
    facts.push("La estrategia de defensa debe centrarse en la coherencia entre carta, hechos, proporcionalidad de la causal y prueba documental o testimonial disponible.");
  }
  if (caseData.notas) facts.push(`Observación estratégica: ${caseData.notas}`);

  const petitions = [
    `Que se acoja la demanda de ${action}, con costas.`,
    `Que se ordene el pago de indemnización sustitutiva de aviso previo por ${formatCLP(amounts.indemnizacionSustitutiva)}, si procediere.`,
    `Que se ordene el pago de indemnización por años de servicio por ${formatCLP(amounts.indemnizacionAniosServicio)}, si procediere.`,
    `Que se aplique el recargo legal del art. 168 del Código del Trabajo, estimado preliminarmente en ${formatCLP(amounts.recargoArt168)}, según causal y calificación judicial.`,
    `Que se condene al pago de feriado, remuneraciones, horas extra y demás prestaciones adeudadas, estimadas preliminarmente en ${formatCLP(amounts.feriadoProporcional + amounts.remuneracionesAdeudadas)}.`,
    "Que las sumas sean pagadas con reajustes, intereses y costas, en lo que corresponda."
  ];

  if (type === "demanda-nulidad-despido" || !caseData.cotizacionesPagadas) {
    petitions.splice(1, 0, "Que se declare la nulidad del despido por incumplimiento previsional, con las remuneraciones y demás prestaciones derivadas del art. 162 del Código del Trabajo.");
  }
  if (type === "demanda-tutela-laboral") {
    petitions.splice(1, 0, "Que se declare vulneración de derechos fundamentales y se ordenen las indemnizaciones y medidas reparatorias que correspondan conforme a los arts. 485 y 489 del Código del Trabajo.");
  }

  return `S.J.L. DEL TRABAJO DE ${upper(caseData.ciudad)}

EN LO PRINCIPAL:
Demanda de ${action}.

PRIMER OTROSÍ:
Acompaña documentos.

SEGUNDO OTROSÍ:
Forma de notificación.

TERCER OTROSÍ:
Patrocinio y poder.

${lawyer.nombre}, abogado, en representación de ${client.nombre}, RUT ${client.rut}, domiciliado para estos efectos en ${client.domicilio || lawyer.domicilio}, a US. respetuosamente digo:

I. INDIVIDUALIZACIÓN DE LAS PARTES

La parte representada es ${client.nombre}, RUT ${client.rut}, correo ${client.correo}, teléfono ${client.telefono}, con domicilio en ${client.domicilio || "el que se indicará"}.

La contraparte corresponde al ${opposite}, cuya individualización completa deberá precisarse con los antecedentes contractuales, liquidaciones de remuneraciones, finiquito, carta de despido y demás documentos disponibles.

II. HECHOS

${facts.map((fact, index) => `${index + 1}. ${fact}`).join("\n\n")}

III. FUNDAMENTOS DE DERECHO

${legalBasisForCase(caseData)
  .map((item, index) => `${index + 1}. ${item}`)
  .join("\n")}

IV. PRESTACIONES E INDEMNIZACIONES

Base remuneracional preliminar: ${formatCLP(caseData.montoRemuneracion)}.
Años de servicio informados: ${caseData.aniosServicio}.
Total preliminar referencial: ${formatCLP(amounts.totalPreliminar)}.

Este monto es una estimación inicial sujeta a liquidación final, revisión documental, límites legales, base de cálculo del art. 172 CT y prueba rendida.

V. PETICIONES

${petitions.map((item, index) => `${index + 1}. ${item}`).join("\n")}

POR TANTO,

En mérito de lo expuesto, normas citadas y demás pertinentes, RUEGO A US. tener por interpuesta demanda de ${action}, darle tramitación legal y acogerla en todas sus partes, con expresa condena en costas.

PRIMER OTROSÍ: Sírvase US. tener por acompañados, con citación o bajo el apercibimiento legal que corresponda, los documentos que serán singularizados en presentación separada.

SEGUNDO OTROSÍ: Solicito que las notificaciones se practiquen al correo ${lawyer.correo}, sin perjuicio de las demás formas legales.

TERCER OTROSÍ: Sírvase US. tener presente patrocinio y poder conferido a ${lawyer.nombre}, abogado, domiciliado en ${lawyer.domicilio}.

Resumen estratégico interno: viabilidad ${score.viabilityScore}/100, prueba ${score.evidenceScore}/100, urgencia ${score.urgencyScore}/100, riesgo ${score.riskLevel.toUpperCase()}.

${DISCLAIMER_LEGAL}
${PILOT_DISCLAIMER}`;
}

function buildAdvisoryLetter(client: Client, caseData: LaborCase, lawyer: LawyerConfig) {
  const score = calculateCaseScore(caseData);
  const missing = missingDocuments(caseData);
  return `${caseData.ciudad}, ${formatDate(new Date().toISOString().slice(0, 10))}

Estimada/o ${client.nombre}:

Junto con saludar, confirmo recepción de los antecedentes iniciales vinculados a su caso laboral. Esta comunicación resume una primera lectura profesional para ordenar la estrategia, identificar riesgos y definir próximos pasos.

RESUMEN DEL CASO

${caseDigest(client, caseData)}

DIAGNÓSTICO PRELIMINAR

La evaluación inicial arroja una viabilidad de ${score.viabilityScore}/100, solidez probatoria de ${score.evidenceScore}/100 y urgencia de ${score.urgencyScore}/100. El nivel de riesgo se clasifica preliminarmente como ${score.riskLevel.toUpperCase()}.

FORTALEZAS IDENTIFICADAS

${score.strengths.length ? score.strengths.map((item) => `- ${item}`).join("\n") : "- No se registran fortalezas concluyentes sin revisión documental adicional."}

RIESGOS Y PUNTOS A REVISAR

${score.weaknesses.length ? score.weaknesses.map((item) => `- ${item}`).join("\n") : "- No se observan riesgos críticos adicionales a la revisión normal del caso."}

DOCUMENTOS FALTANTES O PRIORITARIOS

${missing.length ? missing.map((item) => `- ${item}`).join("\n") : "- La carpeta inicial aparece razonablemente completa para una primera evaluación."}

PRÓXIMOS PASOS

${score.recommendedActions.map((item) => `- ${item}`).join("\n")}

ADVERTENCIA DE PLAZOS

En materias laborales los plazos pueden ser breves y dependen de la acción concreta, fecha de separación, existencia de reclamo administrativo, tutela, fuero y demás antecedentes. Antes de cualquier presentación se debe confirmar calendario procesal y eventuales suspensiones o interrupciones aplicables.

Atentamente,

${lawyer.firma}

${DISCLAIMER_LEGAL}
${PILOT_DISCLAIMER}`;
}

function buildChecklist(client: Client, caseData: LaborCase) {
  const missing = missingDocuments(caseData);
  const score = calculateCaseScore(caseData);
  const general = [
    "Contrato de trabajo y anexos.",
    "Liquidaciones de remuneraciones de los últimos 12 meses.",
    "Carta de despido, comprobante de envío y recepción.",
    "Finiquito, reserva de derechos o constancia de no firma.",
    "Certificados de cotizaciones AFP, AFC y salud.",
    "Registro de asistencia, turnos, feriados, licencias y permisos.",
    "Correos, WhatsApp, Teams, cartas, memorandos y comprobantes de entrega.",
    "Identificación de testigos con datos de contacto y hechos concretos.",
    "Reclamo ante Inspección del Trabajo, citación y acta de comparendo si existen."
  ];
  const special = [
    caseData.fuero || caseData.embarazo || caseData.sindicato ? "Antecedentes de fuero, embarazo, sindicato o protección especial." : "",
    caseData.vulneracionDerechos || caseData.acosoLaboral || caseData.acosoSexual || caseData.discriminacion
      ? "Matriz de indicios de tutela: derecho afectado, conducta, fecha, autor, documento y testigo."
      : "",
    !caseData.cotizacionesPagadas ? "Cartola histórica de cotizaciones impagas y certificado de deuda previsional." : "",
    caseData.horasExtra ? "Planilla de horas extra, turnos, correos de instrucción y prueba de jornada efectiva." : ""
  ].filter(Boolean);

  return `CHECKLIST PROBATORIO

Cliente: ${client.nombre}
Caso: ${caseTypeLabels[caseData.tipoCaso]}
Riesgo preliminar: ${score.riskLevel.toUpperCase()}

DOCUMENTOS BASE

${general.map((item) => `[ ] ${item}`).join("\n")}

DOCUMENTOS ESPECÍFICOS DEL CASO

${special.length ? special.map((item) => `[ ] ${item}`).join("\n") : "[ ] No se seleccionaron alertas especiales. Mantener revisión estándar."}

BRECHAS PRIORITARIAS

${missing.length ? missing.map((item) => `- ${item}`).join("\n") : "- Sin brechas críticas detectadas en esta etapa."}

CRITERIO DE ORDEN

1. Separar hechos de documentos.
2. Ordenar todo por fecha.
3. Vincular cada hecho relevante con al menos un respaldo.
4. Identificar testigo por hecho, no por cargo.
5. Guardar respaldos digitales con metadatos cuando sea posible.

${DISCLAIMER_LEGAL}
${PILOT_DISCLAIMER}`;
}

function buildInternalReport(client: Client, caseData: LaborCase) {
  const score = calculateCaseScore(caseData);
  const amounts = calculatePreliminaryAmounts(caseData);
  return `INFORME INTERNO DE EVALUACIÓN

I. FICHA EJECUTIVA

${caseDigest(client, caseData)}

II. MATRIZ DE SCORE

- Viabilidad: ${score.viabilityScore}/100.
- Prueba: ${score.evidenceScore}/100.
- Urgencia: ${score.urgencyScore}/100.
- Impacto económico: ${score.economicScore}/100.
- Nivel de riesgo: ${score.riskLevel.toUpperCase()}.

III. ALERTAS

${score.alerts.length ? score.alerts.map((item) => `- ${item}`).join("\n") : "- Sin alertas críticas seleccionadas."}

IV. FORTALEZAS

${score.strengths.map((item) => `- ${item}`).join("\n")}

V. DEBILIDADES

${score.weaknesses.length ? score.weaknesses.map((item) => `- ${item}`).join("\n") : "- No se registran debilidades adicionales."}

VI. CUANTÍA PRELIMINAR

- Sustitutiva aviso previo: ${formatCLP(amounts.indemnizacionSustitutiva)}.
- Años de servicio: ${formatCLP(amounts.indemnizacionAniosServicio)}.
- Recargo art. 168 CT: ${formatCLP(amounts.recargoArt168)}.
- Feriado proporcional: ${formatCLP(amounts.feriadoProporcional)}.
- Remuneraciones / horas extra adeudadas: ${formatCLP(amounts.remuneracionesAdeudadas)}.
- Total preliminar: ${formatCLP(amounts.totalPreliminar)}.

VII. RECOMENDACIÓN ESTRATÉGICA

${score.recommendedActions.map((item) => `- ${item}`).join("\n")}

VIII. BASE JURÍDICA DE REFERENCIA

${legalBasisForCase(caseData).map((item) => `- ${item}`).join("\n")}

${DISCLAIMER_LEGAL}
${PILOT_DISCLAIMER}`;
}

function buildAcompana(client: Client, caseData: LaborCase, lawyer: LawyerConfig) {
  const docs = [
    "Contrato de trabajo y anexos.",
    "Liquidaciones de remuneraciones.",
    "Carta de despido y comprobantes de comunicación.",
    "Finiquito o antecedentes de reserva de derechos.",
    "Certificados previsionales.",
    "Correos, mensajes y demás comunicaciones relevantes.",
    "Acta de comparendo o reclamo administrativo, si corresponde."
  ];
  return `S.J.L. DEL TRABAJO DE ${upper(caseData.ciudad)}

${lawyer.nombre}, abogado, por la parte de ${client.nombre}, en causa sobre ${caseTypeLabels[caseData.tipoCaso]}, a US. respetuosamente digo:

Que vengo en acompañar los siguientes documentos, solicitando se tengan por incorporados con citación, bajo el apercibimiento legal que corresponda:

${docs.map((item, index) => `${index + 1}. ${item}`).join("\n")}

Los documentos se acompañan para acreditar existencia de la relación laboral, remuneración, causal invocada, cumplimiento o incumplimiento de formalidades, prestaciones adeudadas y demás hechos pertinentes.

POR TANTO,

RUEGO A US. tenerlos por acompañados en la forma solicitada.

${lawyer.firma}`;
}

function buildTengasePresente(client: Client, caseData: LaborCase, lawyer: LawyerConfig) {
  const score = calculateCaseScore(caseData);
  return `S.J.L. DEL TRABAJO DE ${upper(caseData.ciudad)}

${lawyer.nombre}, abogado, por ${client.nombre}, a US. respetuosamente digo:

Que vengo en hacer presente, para efectos de orden procesal y adecuada resolución, los siguientes puntos:

1. La controversia exige contrastar la causal invocada con hechos específicos, carta de despido, prueba documental y prueba testimonial.
2. El análisis preliminar registra riesgo ${score.riskLevel.toUpperCase()}, con especial atención a: ${score.alerts.length ? score.alerts.join(" ") : "plazos, suficiencia documental y cuantía."}
3. La parte mantiene reserva de ampliar, precisar o complementar antecedentes según el avance de la discusión y la prueba rendida.

POR TANTO,

RUEGO A US. tenerlo presente para todos los efectos legales.

${lawyer.firma}`;
}

function buildEmployerClaimLetter(client: Client, caseData: LaborCase, lawyer: LawyerConfig) {
  return `Señores
Ex empleador / área de personas
Presente

De mi consideración:

En representación de ${client.nombre}, RUT ${client.rut}, y en relación con el término o conflicto laboral vinculado al caso de ${caseTypeLabels[caseData.tipoCaso]}, solicito remitir y/o regularizar a la brevedad los antecedentes laborales, previsionales y remuneracionales pertinentes.

En particular, se requiere:

${missingDocuments(caseData).map((item) => `- ${item}`).join("\n")}

Asimismo, se solicita informar estado de pago de remuneraciones, feriado, cotizaciones previsionales, finiquito y demás prestaciones que correspondan, reservándose mi representado/a el ejercicio de las acciones laborales pertinentes.

Esta comunicación busca ordenar antecedentes y explorar una solución seria, documentada y conforme al Código del Trabajo.

Atentamente,

${lawyer.firma}`;
}

function buildInspectionMemo(client: Client, caseData: LaborCase) {
  return `MINUTA PARA INSPECCIÓN DEL TRABAJO

Solicitante: ${client.nombre}, RUT ${client.rut}
Materia: ${caseTypeLabels[caseData.tipoCaso]}
Ciudad: ${caseData.ciudad}

HECHOS A EXPONER

${caseDigest(client, caseData)}

PUNTOS A SOLICITAR EN COMPARENDO

- Exhibición de contrato, anexos y liquidaciones.
- Aclaración de causal de término y entrega de carta de despido.
- Revisión de cotizaciones previsionales y remuneraciones pendientes.
- Pago o reconocimiento de feriado, horas extra y prestaciones adeudadas.
- Constancia expresa de reserva de acciones si no existe acuerdo total.

DOCUMENTOS A LLEVAR

${buildChecklist(client, caseData)
  .split("\n")
  .filter((line) => line.startsWith("[ ]"))
  .slice(0, 10)
  .join("\n")}

${DISCLAIMER_LEGAL}`;
}

function buildNegotiationProposal(client: Client, caseData: LaborCase) {
  const amounts = calculatePreliminaryAmounts(caseData);
  const floor = Math.round(amounts.totalPreliminar * 0.72);
  const target = Math.round(amounts.totalPreliminar * 0.88);
  return `PROPUESTA DE NEGOCIACIÓN

Cliente: ${client.nombre}
Materia: ${caseTypeLabels[caseData.tipoCaso]}

RANGO ECONÓMICO PRELIMINAR

- Piso táctico sugerido: ${formatCLP(floor)}.
- Objetivo razonable de cierre: ${formatCLP(target)}.
- Total preliminar de referencia: ${formatCLP(amounts.totalPreliminar)}.

CONDICIONES NO ECONÓMICAS

- Pago documentado y con fechas concretas.
- Regularización previsional si corresponde.
- Entrega de certificados y documentos pendientes.
- Redacción cuidada de finiquito, reserva o transacción según proceda.
- Confidencialidad solo si no sacrifica derechos indisponibles.

MENSAJE DE APERTURA

Existe disposición a explorar un cierre eficiente, siempre que la propuesta reconozca adecuadamente la exposición jurídica, la prueba disponible, los conceptos adeudados y los riesgos procesales para ambas partes.

Cálculo preliminar sujeto a revisión profesional.
${DISCLAIMER_LEGAL}`;
}

function buildClientEmail(client: Client, caseData: LaborCase, lawyer: LawyerConfig) {
  const score = calculateCaseScore(caseData);
  return `Asunto: Próximos pasos caso laboral - ${caseTypeLabels[caseData.tipoCaso]}

Estimada/o ${client.nombre}:

Revisé los antecedentes iniciales del caso. La evaluación preliminar muestra viabilidad ${score.viabilityScore}/100, prueba ${score.evidenceScore}/100 y urgencia ${score.urgencyScore}/100.

Para avanzar con seguridad, necesito que me envíe:

${missingDocuments(caseData).map((item) => `- ${item}`).join("\n")}

Luego prepararemos la estrategia, cuantía y documento que corresponda según plazo y prueba disponible.

Saludos cordiales,

${lawyer.firma}

${DISCLAIMER_LEGAL}`;
}

function buildWhatsAppMessage(client: Client, caseData: LaborCase) {
  const score = calculateCaseScore(caseData);
  const missing = missingDocuments(caseData).slice(0, 4);
  return `Hola ${client.nombre}, revisé preliminarmente tu caso de ${caseTypeLabels[caseData.tipoCaso]}.

Resultado inicial:
- Viabilidad: ${score.viabilityScore}/100
- Prueba: ${score.evidenceScore}/100
- Urgencia: ${score.urgencyScore}/100

Para avanzar necesito:
${missing.map((item) => `- ${item}`).join("\n")}

Esta es una evaluación preliminar y no garantiza resultados judiciales.`;
}

export function generateDocument(type: DocumentType, client: Client, caseData: LaborCase, lawyerConfig: LawyerConfig): GeneratedDocument {
  const demandTypes: DocumentType[] = [
    "demanda-despido-injustificado",
    "demanda-nulidad-despido",
    "demanda-cobro-prestaciones",
    "demanda-autodespido",
    "demanda-tutela-laboral",
    "demanda-monitoria"
  ];

  let content = "";
  if (type === "carta-asesoria") content = buildAdvisoryLetter(client, caseData, lawyerConfig);
  else if (type === "checklist-probatorio") content = buildChecklist(client, caseData);
  else if (type === "informe-interno") content = buildInternalReport(client, caseData);
  else if (demandTypes.includes(type)) content = buildDemand(type, client, caseData, lawyerConfig);
  else if (type === "acompanamiento-documentos") content = buildAcompana(client, caseData, lawyerConfig);
  else if (type === "tengase-presente") content = buildTengasePresente(client, caseData, lawyerConfig);
  else if (type === "carta-reclamo-empleador") content = buildEmployerClaimLetter(client, caseData, lawyerConfig);
  else if (type === "minuta-inspeccion") content = buildInspectionMemo(client, caseData);
  else if (type === "propuesta-negociacion") content = buildNegotiationProposal(client, caseData);
  else if (type === "correo-cliente") content = buildClientEmail(client, caseData, lawyerConfig);
  else if (type === "mensaje-whatsapp") content = buildWhatsAppMessage(client, caseData);

  return {
    id: createId("doc"),
    caseId: caseData.id,
    clientId: client.id,
    type,
    title: documentTypeLabels[type],
    content,
    createdAt: nowISO()
  };
}

export function getWhatsAppTemplates(client: Client, caseData: LaborCase) {
  const score = calculateCaseScore(caseData);
  return {
    antecedentes: `Hola ${client.nombre}, para avanzar necesito que me envíes carta de despido, finiquito, liquidaciones, contrato y certificados de cotizaciones. Con eso cierro la evaluación inicial.`,
    resumen: `Hola ${client.nombre}, tu evaluación preliminar muestra viabilidad ${score.viabilityScore}/100, prueba ${score.evidenceScore}/100 y urgencia ${score.urgencyScore}/100. El siguiente paso es ordenar documentos y revisar plazos.`,
    pasos: `Hola ${client.nombre}, próximos pasos: 1) completar antecedentes, 2) revisar plazos, 3) calcular prestaciones, 4) definir negociación o demanda.`,
    carta: `Hola ${client.nombre}, ya preparé la carta inicial de asesoría con fortalezas, riesgos y documentos faltantes. Revísala y coordinamos ajustes.`,
    reunion: `Hola ${client.nombre}, coordinemos una reunión breve para revisar documentos, plazos y estrategia laboral. ¿Tienes disponibilidad hoy o mañana?`
  };
}
