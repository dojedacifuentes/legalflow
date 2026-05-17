"use client";

import { MessageCircle } from "lucide-react";
import type { Client } from "@/types";
import { buildWhatsAppUrl } from "@/lib/communication";

interface WhatsAppButtonProps {
  client: Client;
  message: string;
  label?: string;
}

export default function WhatsAppButton({ client, message, label = "WhatsApp" }: WhatsAppButtonProps) {
  return (
    <a
      href={buildWhatsAppUrl(client, message)}
      target="_blank"
      rel="noopener noreferrer"
      className="lf-button lf-button-secondary"
      title="Abrir WhatsApp"
    >
      <MessageCircle size={16} />
      {label}
    </a>
  );
}
