"use client";

import { Mail } from "lucide-react";
import type { Client } from "@/types";
import { buildMailtoUrl } from "@/lib/communication";

interface EmailButtonProps {
  client: Client;
  subject: string;
  body: string;
  label?: string;
}

export default function EmailButton({ client, subject, body, label = "Correo" }: EmailButtonProps) {
  return (
    <a href={buildMailtoUrl(client, subject, body)} className="lf-button lf-button-secondary" title="Abrir correo">
      <Mail size={16} />
      {label}
    </a>
  );
}
