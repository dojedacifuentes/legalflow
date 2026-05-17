"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BriefcaseBusiness,
  CalendarClock,
  FileText,
  Gauge,
  Plus,
  Siren,
  UsersRound
} from "lucide-react";
import type { AppView, Client, GeneratedDocument, LaborCase, LawyerConfig } from "@/types";
import { DISCLAIMER_LEGAL, PILOT_DISCLAIMER, caseTypeLabels } from "@/data/options";
import { defaultLawyerConfig } from "@/data/demo";
import {
  addCase as storeAddCase,
  addClient as storeAddClient,
  bootstrapStorage,
  deleteCase as storeDeleteCase,
  deleteClient as storeDeleteClient,
  getCases,
  getClients,
  getDocuments,
  getLawyerConfig,
  resetDemoData,
  saveGeneratedDocument,
  saveLawyerConfig,
  updateCase as storeUpdateCase,
  updateClient as storeUpdateClient
} from "@/lib/storage";
import { calculatePreliminaryAmounts } from "@/lib/calculations";
import { getWhatsAppTemplates } from "@/lib/documents";
import { calculateCaseScore } from "@/lib/scoring";
import { formatCLP, formatDate } from "@/lib/utils";
import AlertBox from "@/components/AlertBox";
import CalculationPanel from "@/components/CalculationPanel";
import CaseCard from "@/components/CaseCard";
import CaseWizard from "@/components/CaseWizard";
import ChecklistPanel from "@/components/ChecklistPanel";
import ClientCard from "@/components/ClientCard";
import ClientForm from "@/components/ClientForm";
import ConfigPanel from "@/components/ConfigPanel";
import DashboardCard from "@/components/DashboardCard";
import DocumentGenerator from "@/components/DocumentGenerator";
import DocumentPreview from "@/components/DocumentPreview";
import EmailButton from "@/components/EmailButton";
import RiskBadge from "@/components/RiskBadge";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ViabilityMeter from "@/components/ViabilityMeter";
import WhatsAppButton from "@/components/WhatsAppButton";

type ClientDraft = Omit<Client, "id" | "createdAt" | "updatedAt">;
type CaseDraft = Omit<LaborCase, "id" | "createdAt" | "updatedAt" | "documentosGenerados">;

export default function LegalFlowApp() {
  const [view, setView] = useState<AppView>("dashboard");
  const [clients, setClients] = useState<Client[]>([]);
  const [cases, setCases] = useState<LaborCase[]>([]);
  const [documents, setDocuments] = useState<GeneratedDocument[]>([]);
  const [lawyerConfig, setLawyerConfig] = useState<LawyerConfig>(defaultLawyerConfig);
  const [selectedCaseId, setSelectedCaseId] = useState<string>("");
  const [selectedDocument, setSelectedDocument] = useState<GeneratedDocument | undefined>();
  const [clientForm, setClientForm] = useState<Client | "new" | null>(null);
  const [caseForm, setCaseForm] = useState<LaborCase | "new" | null>(null);
  const [preferredClientId, setPreferredClientId] = useState<string>("");
  const [clientFilter, setClientFilter] = useState<string>("all");
  const [toast, setToast] = useState("");

  const loadState = useCallback(() => {
    const nextClients = getClients();
    const nextCases = getCases();
    const nextDocuments = getDocuments();
    setClients(nextClients);
    setCases(nextCases);
    setDocuments(nextDocuments);
    setLawyerConfig(getLawyerConfig());
    setSelectedCaseId((current) => current || nextCases[0]?.id || "");
    setSelectedDocument((current) => current || nextDocuments[0]);
  }, []);

  useEffect(() => {
    bootstrapStorage();
    loadState();
  }, [loadState]);

  const selectedCase = useMemo(() => cases.find((item) => item.id === selectedCaseId) ?? cases[0], [cases, selectedCaseId]);
  const selectedClient = useMemo(() => clients.find((client) => client.id === selectedCase?.clienteId), [clients, selectedCase]);

  const casesByClient = useMemo(() => {
    return clients.reduce<Record<string, LaborCase[]>>((acc, client) => {
      acc[client.id] = cases.filter((caseData) => caseData.clienteId === client.id);
      return acc;
    }, {});
  }, [clients, cases]);

  const filteredCases = useMemo(() => {
    if (clientFilter === "all") return cases;
    return cases.filter((caseData) => caseData.clienteId === clientFilter);
  }, [cases, clientFilter]);

  const dashboard = useMemo(() => {
    const scores = cases.map((caseData) => calculateCaseScore(caseData));
    const avg = scores.length ? Math.round(scores.reduce((sum, score) => sum + score.viabilityScore, 0) / scores.length) : 0;
    const urgent = cases.filter((caseData) => caseData.urgencia === "alta" || caseData.urgencia === "critica").length;
    const criticalAlerts = scores.filter((score) => score.riskLevel === "critico").length;
    const alerts = scores.flatMap((score) => score.alerts).slice(0, 5);
    return { avg, urgent, criticalAlerts, alerts };
  }, [cases]);

  const recentCases = useMemo(
    () => [...cases].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4),
    [cases]
  );

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  };

  const handleClientSave = (draft: ClientDraft) => {
    if (clientForm && clientForm !== "new") {
      storeUpdateClient(clientForm.id, draft);
      flash("Cliente actualizado");
    } else {
      const created = storeAddClient(draft);
      setPreferredClientId(created.id);
      flash("Cliente creado");
    }
    setClientForm(null);
    loadState();
  };

  const handleCaseSave = (draft: CaseDraft) => {
    if (caseForm && caseForm !== "new") {
      storeUpdateCase(caseForm.id, draft);
      setSelectedCaseId(caseForm.id);
      flash("Caso actualizado");
    } else {
      const created = storeAddCase(draft);
      setSelectedCaseId(created.id);
      flash("Caso creado");
    }
    setCaseForm(null);
    setPreferredClientId("");
    loadState();
  };

  const handleGenerated = (document: GeneratedDocument) => {
    saveGeneratedDocument(document);
    setSelectedDocument(document);
    loadState();
    setView("documentos");
    flash("Documento generado");
  };

  const selectCase = (caseData: LaborCase, nextView: AppView) => {
    setSelectedCaseId(caseData.id);
    setSelectedDocument(documents.find((doc) => doc.caseId === caseData.id));
    setView(nextView);
  };

  const deleteClient = (client: Client) => {
    if (!window.confirm(`Eliminar cliente ${client.nombre} y sus casos asociados?`)) return;
    storeDeleteClient(client.id);
    if (selectedClient?.id === client.id) setSelectedCaseId("");
    loadState();
    flash("Cliente eliminado");
  };

  const deleteCase = (caseData: LaborCase) => {
    if (!window.confirm(`Eliminar caso ${caseTypeLabels[caseData.tipoCaso]}?`)) return;
    storeDeleteCase(caseData.id);
    if (selectedCase?.id === caseData.id) setSelectedCaseId("");
    loadState();
    flash("Caso eliminado");
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <DashboardCard label="Clientes" value={clients.length} detail="Cartera activa" icon={UsersRound} tone="petrol" />
        <DashboardCard label="Casos" value={cases.length} detail="Expedientes locales" icon={BriefcaseBusiness} tone="graphite" />
        <DashboardCard label="Urgentes" value={dashboard.urgent} detail="Alta o crítica" icon={Siren} tone={dashboard.urgent ? "red" : "green"} />
        <DashboardCard label="Documentos" value={documents.length} detail="Generados" icon={FileText} tone="amber" />
        <DashboardCard label="Score promedio" value={`${dashboard.avg}/100`} detail="Viabilidad" icon={Gauge} tone="green" />
        <DashboardCard label="Alertas críticas" value={dashboard.criticalAlerts} detail="Riesgo estratégico" icon={AlertTriangle} tone={dashboard.criticalAlerts ? "red" : "green"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="lf-panel rounded-xl p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Casos recientes</p>
              <h2 className="mt-1 text-2xl font-bold text-[#1f252b]">Bandeja estratégica</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="lf-button lf-button-primary" onClick={() => setClientForm("new")}>
                <Plus size={16} />
                Cliente
              </button>
              <button type="button" className="lf-button lf-button-secondary" onClick={() => setCaseForm("new")}>
                <Plus size={16} />
                Caso
              </button>
            </div>
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {recentCases.map((caseData) => (
              <CaseCard
                key={caseData.id}
                caseData={caseData}
                client={clients.find((client) => client.id === caseData.clienteId)}
                onSelect={() => selectCase(caseData, "evaluacion")}
                onEvaluate={() => selectCase(caseData, "evaluacion")}
                onDocuments={() => selectCase(caseData, "documentos")}
                onEdit={() => setCaseForm(caseData)}
                onDelete={() => deleteCase(caseData)}
              />
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <AlertBox title="Alertas críticas" items={dashboard.alerts} tone="red" />
          <section className="lf-panel rounded-xl p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e4eeee] text-[#183d43]">
                <CalendarClock size={19} />
              </span>
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Timeline</p>
                <h3 className="text-lg font-bold text-[#1f252b]">Actividad reciente</h3>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {[...recentCases, ...documents.slice(0, 2)].slice(0, 6).map((item) => (
                <div key={item.id} className="border-l-2 border-[#b98648] pl-3">
                  <p className="text-sm font-bold text-[#1f252b]">{"tipoCaso" in item ? caseTypeLabels[item.tipoCaso] : item.title}</p>
                  <p className="text-xs font-semibold text-[#667176]">
                    {"tipoCaso" in item ? formatDate(item.updatedAt.slice(0, 10)) : formatDate(item.createdAt.slice(0, 10))}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  const renderClients = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Cartera</p>
          <h2 className="text-2xl font-bold text-[#1f252b]">Clientes laborales</h2>
        </div>
        <button type="button" className="lf-button lf-button-primary" onClick={() => setClientForm("new")}>
          <Plus size={16} />
          Nuevo cliente
        </button>
      </div>
      {clientForm ? <ClientForm initial={clientForm === "new" ? undefined : clientForm} onSave={handleClientSave} onCancel={() => setClientForm(null)} /> : null}
      <div className="grid gap-4 xl:grid-cols-2">
        {clients.map((client) => (
          <ClientCard
            key={client.id}
            client={client}
            caseCount={casesByClient[client.id]?.length ?? 0}
            onViewCases={() => {
              setClientFilter(client.id);
              setView("casos");
            }}
            onNewCase={() => {
              setPreferredClientId(client.id);
              setCaseForm("new");
              setView("casos");
            }}
            onDocuments={() => {
              const firstCase = casesByClient[client.id]?.[0];
              if (firstCase) setSelectedCaseId(firstCase.id);
              setView("documentos");
            }}
            onEdit={() => setClientForm(client)}
            onDelete={() => deleteClient(client)}
          />
        ))}
      </div>
    </div>
  );

  const renderCases = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Expedientes</p>
          <h2 className="text-2xl font-bold text-[#1f252b]">Casos laborales</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className="lf-input w-full md:w-64" value={clientFilter} onChange={(event) => setClientFilter(event.target.value)}>
            <option value="all">Todos los clientes</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.nombre}
              </option>
            ))}
          </select>
          <button type="button" className="lf-button lf-button-primary" onClick={() => setCaseForm("new")}>
            <Plus size={16} />
            Nuevo caso
          </button>
        </div>
      </div>
      {caseForm ? (
        <CaseWizard
          clients={clients}
          preferredClientId={preferredClientId || (clientFilter !== "all" ? clientFilter : "")}
          initial={caseForm === "new" ? undefined : caseForm}
          onSave={handleCaseSave}
          onCancel={() => {
            setCaseForm(null);
            setPreferredClientId("");
          }}
        />
      ) : null}
      <div className="grid gap-4 xl:grid-cols-2">
        {filteredCases.map((caseData) => (
          <CaseCard
            key={caseData.id}
            caseData={caseData}
            client={clients.find((client) => client.id === caseData.clienteId)}
            onSelect={() => selectCase(caseData, "evaluacion")}
            onEvaluate={() => selectCase(caseData, "evaluacion")}
            onDocuments={() => selectCase(caseData, "documentos")}
            onEdit={() => setCaseForm(caseData)}
            onDelete={() => deleteCase(caseData)}
          />
        ))}
      </div>
    </div>
  );

  const renderEvaluation = () => {
    if (!selectedCase || !selectedClient) {
      return <AlertBox title="Sin caso seleccionado" items={["Crea o selecciona un caso para abrir la evaluación estratégica."]} tone="petrol" />;
    }

    const score = calculateCaseScore(selectedCase);
    const whatsapp = getWhatsAppTemplates(selectedClient, selectedCase);
    const amounts = calculatePreliminaryAmounts(selectedCase);

    return (
      <div className="space-y-6">
        <section className="lf-panel rounded-xl p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-[#1f252b]">{caseTypeLabels[selectedCase.tipoCaso]}</h2>
                <RiskBadge level={score.riskLevel} />
              </div>
              <p className="mt-2 text-sm font-semibold text-[#667176]">
                {selectedClient.nombre} · {selectedCase.tribunal}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <WhatsAppButton client={selectedClient} message={whatsapp.resumen} label="Resumen" />
              <EmailButton client={selectedClient} subject="Evaluación preliminar caso laboral" body={whatsapp.resumen} label="Correo" />
              <button type="button" className="lf-button lf-button-primary" onClick={() => setView("documentos")}>
                <FileText size={16} />
                Documentos
              </button>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <ViabilityMeter label="Viabilidad" value={score.viabilityScore} tone="green" />
            <ViabilityMeter label="Prueba" value={score.evidenceScore} tone="petrol" />
            <ViabilityMeter label="Urgencia" value={score.urgencyScore} tone={score.urgencyScore >= 75 ? "red" : "amber"} />
            <ViabilityMeter label="Económico" value={score.economicScore} tone="amber" />
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <div className="space-y-6">
            <AlertBox title="Alertas jurídicas" items={score.alerts} tone={score.riskLevel === "critico" ? "red" : "amber"} />
            <AlertBox title="Fortalezas" items={score.strengths} tone="green" />
            <AlertBox title="Debilidades" items={score.weaknesses} tone="petrol" />
            <AlertBox title="Acciones recomendadas" items={score.recommendedActions} tone="amber" />
          </div>
          <div className="space-y-6">
            <CalculationPanel caseData={selectedCase} />
            <ChecklistPanel caseData={selectedCase} />
            <section className="lf-panel rounded-xl p-5">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Valor preliminar</p>
              <p className="mt-2 text-3xl font-bold text-[#1f252b]">{formatCLP(amounts.totalPreliminar)}</p>
              <p className="mt-2 text-sm leading-6 text-[#667176]">Base: {formatCLP(selectedCase.montoRemuneracion)} · Servicio: {selectedCase.aniosServicio} años.</p>
            </section>
          </div>
        </div>
      </div>
    );
  };

  const renderDocuments = () => (
    <div className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
      <div className="space-y-6">
        <DocumentGenerator client={selectedClient} caseData={selectedCase} lawyer={lawyerConfig} onGenerated={handleGenerated} />
        <section className="lf-panel rounded-xl p-5">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Carpeta documental</p>
          <div className="mt-4 space-y-2">
            {documents.length ? (
              documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => {
                    const linkedCase = cases.find((item) => item.id === doc.caseId);
                    if (linkedCase) setSelectedCaseId(linkedCase.id);
                    setSelectedDocument(doc);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#ddd7cb] bg-white/65 px-3 py-3 text-left transition hover:bg-white"
                >
                  <span>
                    <span className="block text-sm font-bold text-[#1f252b]">{doc.title}</span>
                    <span className="block text-xs font-semibold text-[#667176]">{formatDate(doc.createdAt.slice(0, 10))}</span>
                  </span>
                  <FileText size={16} className="text-[#183d43]" />
                </button>
              ))
            ) : (
              <p className="rounded-xl border border-[#ddd7cb] bg-white/65 p-4 text-sm font-semibold text-[#667176]">Sin documentos generados.</p>
            )}
          </div>
        </section>
      </div>
      <DocumentPreview document={selectedDocument} client={selectedClient} caseData={selectedCase} lawyer={lawyerConfig} />
    </div>
  );

  const renderConfig = () => (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.72fr]">
      <ConfigPanel
        config={lawyerConfig}
        onSave={(config) => {
          saveLawyerConfig(config);
          setLawyerConfig(config);
          flash("Configuración guardada");
        }}
      />
      <section className="lf-panel rounded-xl p-5">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Vista de firma</p>
        <div className="mt-5 rounded-xl border border-[#ddd7cb] bg-white p-5">
          <p className="whitespace-pre-line font-serif text-lg leading-8 text-[#1f252b]">{lawyerConfig.firma}</p>
          <p className="mt-4 text-sm font-semibold text-[#667176]">{lawyerConfig.correo}</p>
          <p className="text-sm font-semibold text-[#667176]">{lawyerConfig.telefono}</p>
        </div>
      </section>
    </div>
  );

  return (
    <div className="lf-shell flex">
      <Sidebar view={view} onChange={setView} />
      <div className="min-w-0 flex-1">
        <Topbar
          view={view}
          selectedCase={selectedCase}
          onViewChange={setView}
          onResetDemo={() => {
            resetDemoData();
            setSelectedCaseId("");
            setSelectedDocument(undefined);
            loadState();
            flash("Datos demo restaurados");
          }}
        />
        <main className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 md:px-7">
          <section className="rounded-xl border border-[#ddd7cb] bg-[#fffefa]/76 p-4 text-xs font-semibold leading-5 text-[#667176]">
            <p>{DISCLAIMER_LEGAL}</p>
            <p className="mt-1">{PILOT_DISCLAIMER}</p>
          </section>

          {view === "dashboard" ? renderDashboard() : null}
          {view === "clientes" ? renderClients() : null}
          {view === "casos" ? renderCases() : null}
          {view === "evaluacion" ? renderEvaluation() : null}
          {view === "documentos" ? renderDocuments() : null}
          {view === "configuracion" ? renderConfig() : null}
        </main>
      </div>

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#ddd7cb] bg-[#1f252b] px-4 py-2 text-sm font-bold text-white shadow-2xl">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
