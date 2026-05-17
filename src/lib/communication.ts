import type { Client, GeneratedDocument } from "@/types";
import { normalizePhone } from "@/lib/utils";

export function buildWhatsAppUrl(client: Client, message: string) {
  const phone = normalizePhone(client.telefono);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(client: Client, subject: string, body: string) {
  const params = new URLSearchParams({
    subject,
    body
  });
  return `mailto:${client.correo}?${params.toString()}`;
}

export function documentEmailSubject(document: GeneratedDocument) {
  return `${document.title} - LegalFlow Laboral Chile`;
}
