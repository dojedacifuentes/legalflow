"use client";

import { ArrowLeft, ArrowRight, Save, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { CaseStage, CaseStatus, Client, DismissalCause, LaborCase, Urgency } from "@/types";
import { caseStageLabels, caseStatusLabels, caseTypeOptions, dismissalCauseLabels, urgencyLabels } from "@/data/options";
import { calculatePreliminaryAmounts } from "@/lib/calculations";
import { formatCLP, todayISO } from "@/lib/utils";

type CaseDraft = Omit<LaborCase, "id" | "createdAt" | "updatedAt" | "documentosGenerados">;

interface CaseWizardProps {
  clients: Client[];
  initial?: LaborCase;
  preferredClientId?: string;
  onSave: (caseData: CaseDraft) => void;
  onCancel: () => void;
}

function makeDraft(clientId: string): CaseDraft {
  return {
    clienteId: clientId,
    tipoCaso: "despido-injustificado",
    estado: "nuevo",
    etapa: "consulta",
    ciudad: "Santiago",
    tribunal: "Juzgado de Letras del Trabajo de Santiago",
    parteRepresentada: "trabajador",
    fechaIngreso: todayISO(),
    fechaTermino: todayISO(),
    causalDespido: "art-161",
    existeCartaDespido: true,
    cartaDespidoSuficiente: false,
    existeFiniquito: false,
    reservaDerechos: false,
    cotizacionesPagadas: true,
    remuneracionesAdeudadas: false,
    feriadoPendiente: false,
    horasExtra: false,
    fuero: false,
    licenciaMedica: false,
    embarazo: false,
    sindicato: false,
    acosoLaboral: false,
    acosoSexual: false,
    discriminacion: false,
    accidenteLaboral: false,
    vulneracionDerechos: false,
    reclamoInspeccion: false,
    comparendo: false,
    pruebaDocumental: true,
    testigos: true,
    mensajesCorreos: true,
    montoRemuneracion: 900000,
    aniosServicio: 2,
    montoEstimado: 0,
    urgencia: "media",
    notas: ""
  };
}

function draftFromCase(caseData: LaborCase): CaseDraft {
  const { id, createdAt, updatedAt, documentosGenerados, ...draft } = caseData;
  void id;
  void createdAt;
  void updatedAt;
  void documentosGenerados;
  return draft;
}

function Toggle({
  label,
  active,
  onClick
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={`lf-chip ${active ? "lf-chip-active" : ""}`}>
      {label}
    </button>
  );
}

export default function CaseWizard({ clients, initial, preferredClientId, onSave, onCancel }: CaseWizardProps) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<CaseDraft>(() => (initial ? draftFromCase(initial) : makeDraft(preferredClientId || clients[0]?.id || "")));
  const amounts = useMemo(() => calculatePreliminaryAmounts({ ...draft, id: "preview", createdAt: "", updatedAt: "", documentosGenerados: [] }), [draft]);

  const setField = <K extends keyof CaseDraft>(key: K, value: CaseDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const steps = ["Base", "Término", "Riesgos", "Prueba", "Cierre"];

  if (!clients.length) {
    return (
      <section className="lf-panel rounded-xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Caso laboral</p>
            <h3 className="mt-1 text-xl font-bold text-[#1f252b]">Crear cliente primero</h3>
          </div>
          <button type="button" onClick={onCancel} className="rounded-lg p-2 text-[#667176] transition hover:bg-[#ebe7dd]" title="Cerrar">
            <X size={18} />
          </button>
        </div>
      </section>
    );
  }

  return (
    <form
      className="lf-panel rounded-xl p-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({ ...draft, montoEstimado: amounts.totalPreliminar });
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">{initial ? "Editar caso" : "Nuevo caso"}</p>
          <h3 className="mt-1 text-xl font-bold text-[#1f252b]">Asistente laboral guiado</h3>
        </div>
        <button type="button" onClick={onCancel} className="rounded-lg p-2 text-[#667176] transition hover:bg-[#ebe7dd]" title="Cerrar">
          <X size={18} />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-5 gap-2">
        {steps.map((label, index) => (
          <button
            type="button"
            key={label}
            onClick={() => setStep(index)}
            className={`rounded-xl px-2 py-2 text-xs font-bold transition ${step === index ? "bg-[#183d43] text-white" : "bg-white/60 text-[#667176]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {step === 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label>
            <span className="lf-label">Cliente</span>
            <select className="lf-input" value={draft.clienteId} onChange={(event) => setField("clienteId", event.target.value)}>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="lf-label">Parte representada</span>
            <select className="lf-input" value={draft.parteRepresentada} onChange={(event) => setField("parteRepresentada", event.target.value as "trabajador" | "empleador")}>
              <option value="trabajador">Trabajador</option>
              <option value="empleador">Empleador</option>
            </select>
          </label>
          <div className="md:col-span-2">
            <span className="lf-label">Tipo de caso</span>
            <div className="flex flex-wrap gap-2">
              {caseTypeOptions.map((option) => (
                <Toggle key={option.value} label={option.label} active={draft.tipoCaso === option.value} onClick={() => setField("tipoCaso", option.value)} />
              ))}
            </div>
          </div>
          <label>
            <span className="lf-label">Estado</span>
            <select className="lf-input" value={draft.estado} onChange={(event) => setField("estado", event.target.value as CaseStatus)}>
              {Object.entries(caseStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="lf-label">Etapa</span>
            <select className="lf-input" value={draft.etapa} onChange={(event) => setField("etapa", event.target.value as CaseStage)}>
              {Object.entries(caseStageLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="lf-label">Ciudad</span>
            <input className="lf-input" value={draft.ciudad} onChange={(event) => setField("ciudad", event.target.value)} />
          </label>
          <label>
            <span className="lf-label">Tribunal</span>
            <input className="lf-input" value={draft.tribunal} onChange={(event) => setField("tribunal", event.target.value)} />
          </label>
          <label>
            <span className="lf-label">Fecha ingreso</span>
            <input type="date" className="lf-input" value={draft.fechaIngreso} onChange={(event) => setField("fechaIngreso", event.target.value)} />
          </label>
          <label>
            <span className="lf-label">Fecha término</span>
            <input type="date" className="lf-input" value={draft.fechaTermino} onChange={(event) => setField("fechaTermino", event.target.value)} />
          </label>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="mt-6 grid gap-5">
          <label>
            <span className="lf-label">Causal de despido</span>
            <select className="lf-input" value={draft.causalDespido} onChange={(event) => setField("causalDespido", event.target.value as DismissalCause)}>
              {Object.entries(dismissalCauseLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <div>
            <span className="lf-label">Carta y finiquito</span>
            <div className="flex flex-wrap gap-2">
              <Toggle label="Existe carta" active={draft.existeCartaDespido} onClick={() => setField("existeCartaDespido", !draft.existeCartaDespido)} />
              <Toggle label="Carta suficiente" active={draft.cartaDespidoSuficiente} onClick={() => setField("cartaDespidoSuficiente", !draft.cartaDespidoSuficiente)} />
              <Toggle label="Existe finiquito" active={draft.existeFiniquito} onClick={() => setField("existeFiniquito", !draft.existeFiniquito)} />
              <Toggle label="Reserva derechos" active={draft.reservaDerechos} onClick={() => setField("reservaDerechos", !draft.reservaDerechos)} />
            </div>
          </div>
          <div>
            <span className="lf-label">Prestaciones</span>
            <div className="flex flex-wrap gap-2">
              <Toggle label="Cotizaciones pagadas" active={draft.cotizacionesPagadas} onClick={() => setField("cotizacionesPagadas", !draft.cotizacionesPagadas)} />
              <Toggle label="Remuneraciones adeudadas" active={draft.remuneracionesAdeudadas} onClick={() => setField("remuneracionesAdeudadas", !draft.remuneracionesAdeudadas)} />
              <Toggle label="Feriado pendiente" active={draft.feriadoPendiente} onClick={() => setField("feriadoPendiente", !draft.feriadoPendiente)} />
              <Toggle label="Horas extra" active={draft.horasExtra} onClick={() => setField("horasExtra", !draft.horasExtra)} />
            </div>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="mt-6 grid gap-5">
          <div>
            <span className="lf-label">Protección especial</span>
            <div className="flex flex-wrap gap-2">
              <Toggle label="Fuero" active={draft.fuero} onClick={() => setField("fuero", !draft.fuero)} />
              <Toggle label="Licencia médica" active={draft.licenciaMedica} onClick={() => setField("licenciaMedica", !draft.licenciaMedica)} />
              <Toggle label="Embarazo" active={draft.embarazo} onClick={() => setField("embarazo", !draft.embarazo)} />
              <Toggle label="Sindicato" active={draft.sindicato} onClick={() => setField("sindicato", !draft.sindicato)} />
            </div>
          </div>
          <div>
            <span className="lf-label">Hechos sensibles</span>
            <div className="flex flex-wrap gap-2">
              <Toggle label="Acoso laboral" active={draft.acosoLaboral} onClick={() => setField("acosoLaboral", !draft.acosoLaboral)} />
              <Toggle label="Acoso sexual" active={draft.acosoSexual} onClick={() => setField("acosoSexual", !draft.acosoSexual)} />
              <Toggle label="Discriminación" active={draft.discriminacion} onClick={() => setField("discriminacion", !draft.discriminacion)} />
              <Toggle label="Accidente laboral" active={draft.accidenteLaboral} onClick={() => setField("accidenteLaboral", !draft.accidenteLaboral)} />
              <Toggle label="Vulneración derechos" active={draft.vulneracionDerechos} onClick={() => setField("vulneracionDerechos", !draft.vulneracionDerechos)} />
            </div>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="mt-6 grid gap-5">
          <div>
            <span className="lf-label">Prueba disponible</span>
            <div className="flex flex-wrap gap-2">
              <Toggle label="Prueba documental" active={draft.pruebaDocumental} onClick={() => setField("pruebaDocumental", !draft.pruebaDocumental)} />
              <Toggle label="Testigos" active={draft.testigos} onClick={() => setField("testigos", !draft.testigos)} />
              <Toggle label="Mensajes / correos" active={draft.mensajesCorreos} onClick={() => setField("mensajesCorreos", !draft.mensajesCorreos)} />
              <Toggle label="Reclamo Inspección" active={draft.reclamoInspeccion} onClick={() => setField("reclamoInspeccion", !draft.reclamoInspeccion)} />
              <Toggle label="Comparendo" active={draft.comparendo} onClick={() => setField("comparendo", !draft.comparendo)} />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <label>
              <span className="lf-label">Remuneración</span>
              <input type="number" className="lf-input" value={draft.montoRemuneracion} onChange={(event) => setField("montoRemuneracion", Number(event.target.value))} />
            </label>
            <label>
              <span className="lf-label">Años servicio</span>
              <input type="number" className="lf-input" value={draft.aniosServicio} onChange={(event) => setField("aniosServicio", Number(event.target.value))} />
            </label>
            <label>
              <span className="lf-label">Urgencia</span>
              <select className="lf-input" value={draft.urgencia} onChange={(event) => setField("urgencia", event.target.value as Urgency)}>
                {Object.entries(urgencyLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="mt-6 grid gap-5">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-[#ddd7cb] bg-white/70 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#667176]">Base</p>
              <p className="mt-1 text-lg font-bold text-[#1f252b]">{formatCLP(draft.montoRemuneracion)}</p>
            </div>
            <div className="rounded-xl border border-[#ddd7cb] bg-white/70 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#667176]">Servicio</p>
              <p className="mt-1 text-lg font-bold text-[#1f252b]">{draft.aniosServicio} años</p>
            </div>
            <div className="rounded-xl border border-[#ddd7cb] bg-white/70 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#667176]">Total preliminar</p>
              <p className="mt-1 text-lg font-bold text-[#1f252b]">{formatCLP(amounts.totalPreliminar)}</p>
            </div>
          </div>
          <label>
            <span className="lf-label">Observaciones breves</span>
            <textarea className="lf-input min-h-28 resize-y" value={draft.notas} onChange={(event) => setField("notas", event.target.value)} />
          </label>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ddd7cb] pt-5">
        <button type="button" className="lf-button lf-button-secondary" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>
          <ArrowLeft size={16} />
          Atrás
        </button>
        <div className="flex gap-2">
          {step < steps.length - 1 ? (
            <button type="button" className="lf-button lf-button-primary" onClick={() => setStep((current) => Math.min(steps.length - 1, current + 1))}>
              Siguiente
              <ArrowRight size={16} />
            </button>
          ) : (
            <button type="submit" className="lf-button lf-button-primary">
              <Save size={16} />
              Guardar caso
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
