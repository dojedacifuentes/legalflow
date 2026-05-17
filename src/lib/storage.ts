import { demoCases, demoClients, defaultLawyerConfig } from "@/data/demo";
import type { Client, GeneratedDocument, LaborCase, LawyerConfig } from "@/types";
import { createId, nowISO } from "@/lib/utils";

const CLIENTS_KEY = "legalflow_clients";
const CASES_KEY = "legalflow_cases";
const LAWYER_KEY = "legalflow_lawyer_config";
const DOCUMENTS_KEY = "legalflow_documents";
const SEEDED_KEY = "legalflow_seeded";

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function readJSON<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function bootstrapStorage() {
  if (!canUseStorage()) return;
  const seeded = window.localStorage.getItem(SEEDED_KEY);
  if (seeded) return;
  saveClients(demoClients);
  saveCases(demoCases);
  saveLawyerConfig(defaultLawyerConfig);
  saveDocuments([]);
  window.localStorage.setItem(SEEDED_KEY, "true");
}

export function getClients(): Client[] {
  return readJSON<Client[]>(CLIENTS_KEY, []);
}

export function saveClients(clients: Client[]) {
  writeJSON(CLIENTS_KEY, clients);
}

export function getCases(): LaborCase[] {
  return readJSON<LaborCase[]>(CASES_KEY, []);
}

export function saveCases(cases: LaborCase[]) {
  writeJSON(CASES_KEY, cases);
}

export function getLawyerConfig(): LawyerConfig {
  return readJSON<LawyerConfig>(LAWYER_KEY, defaultLawyerConfig);
}

export function saveLawyerConfig(config: LawyerConfig) {
  writeJSON(LAWYER_KEY, config);
}

export function getDocuments(): GeneratedDocument[] {
  return readJSON<GeneratedDocument[]>(DOCUMENTS_KEY, []);
}

export function saveDocuments(documents: GeneratedDocument[]) {
  writeJSON(DOCUMENTS_KEY, documents);
}

export function addClient(input: Omit<Client, "id" | "createdAt" | "updatedAt">): Client {
  const clients = getClients();
  const timestamp = nowISO();
  const client: Client = {
    ...input,
    id: createId("cli"),
    createdAt: timestamp,
    updatedAt: timestamp
  };
  saveClients([client, ...clients]);
  return client;
}

export function updateClient(clientId: string, patch: Partial<Client>): Client[] {
  const timestamp = nowISO();
  const clients = getClients().map((client) =>
    client.id === clientId ? { ...client, ...patch, id: client.id, updatedAt: timestamp } : client
  );
  saveClients(clients);
  return clients;
}

export function deleteClient(clientId: string) {
  saveClients(getClients().filter((client) => client.id !== clientId));
  saveCases(getCases().filter((item) => item.clienteId !== clientId));
  saveDocuments(getDocuments().filter((doc) => doc.clientId !== clientId));
}

export function addCase(input: Omit<LaborCase, "id" | "createdAt" | "updatedAt" | "documentosGenerados">): LaborCase {
  const cases = getCases();
  const timestamp = nowISO();
  const nextCase: LaborCase = {
    ...input,
    id: createId("case"),
    documentosGenerados: [],
    createdAt: timestamp,
    updatedAt: timestamp
  };
  saveCases([nextCase, ...cases]);
  return nextCase;
}

export function updateCase(caseId: string, patch: Partial<LaborCase>): LaborCase[] {
  const timestamp = nowISO();
  const cases = getCases().map((item) =>
    item.id === caseId ? { ...item, ...patch, id: item.id, updatedAt: timestamp } : item
  );
  saveCases(cases);
  return cases;
}

export function deleteCase(caseId: string) {
  saveCases(getCases().filter((item) => item.id !== caseId));
  saveDocuments(getDocuments().filter((doc) => doc.caseId !== caseId));
}

export function saveGeneratedDocument(document: GeneratedDocument): GeneratedDocument[] {
  const documents = [document, ...getDocuments()];
  saveDocuments(documents);

  const cases = getCases().map((item) =>
    item.id === document.caseId
      ? {
          ...item,
          documentosGenerados: [document, ...item.documentosGenerados.filter((doc) => doc.id !== document.id)],
          updatedAt: nowISO()
        }
      : item
  );
  saveCases(cases);
  return documents;
}

export function resetDemoData() {
  saveClients(demoClients);
  saveCases(demoCases);
  saveLawyerConfig(defaultLawyerConfig);
  saveDocuments([]);
}
