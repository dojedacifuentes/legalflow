"use client";

import { Save, X } from "lucide-react";
import { useState } from "react";
import type { Client, ClientType } from "@/types";

type ClientDraft = Omit<Client, "id" | "createdAt" | "updatedAt">;

interface ClientFormProps {
  initial?: Client;
  onSave: (client: ClientDraft) => void;
  onCancel: () => void;
}

const emptyDraft: ClientDraft = {
  nombre: "",
  rut: "",
  telefono: "",
  correo: "",
  ciudad: "",
  domicilio: "",
  tipo: "trabajador",
  notas: ""
};

export default function ClientForm({ initial, onSave, onCancel }: ClientFormProps) {
  const [draft, setDraft] = useState<ClientDraft>(() =>
    initial
      ? {
          nombre: initial.nombre,
          rut: initial.rut,
          telefono: initial.telefono,
          correo: initial.correo,
          ciudad: initial.ciudad,
          domicilio: initial.domicilio,
          tipo: initial.tipo,
          notas: initial.notas
        }
      : emptyDraft
  );

  const setField = <K extends keyof ClientDraft>(key: K, value: ClientDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  return (
    <form
      className="lf-panel rounded-xl p-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.nombre.trim()) return;
        onSave(draft);
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">{initial ? "Editar cliente" : "Nuevo cliente"}</p>
          <h3 className="mt-1 text-xl font-bold text-[#1f252b]">Ficha de contacto</h3>
        </div>
        <button type="button" onClick={onCancel} className="rounded-lg p-2 text-[#667176] transition hover:bg-[#ebe7dd]" title="Cerrar">
          <X size={18} />
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label>
          <span className="lf-label">Nombre</span>
          <input className="lf-input" value={draft.nombre} onChange={(event) => setField("nombre", event.target.value)} required />
        </label>
        <label>
          <span className="lf-label">RUT</span>
          <input className="lf-input" value={draft.rut} onChange={(event) => setField("rut", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">Teléfono</span>
          <input className="lf-input" value={draft.telefono} onChange={(event) => setField("telefono", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">Correo</span>
          <input type="email" className="lf-input" value={draft.correo} onChange={(event) => setField("correo", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">Ciudad</span>
          <input className="lf-input" value={draft.ciudad} onChange={(event) => setField("ciudad", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">Domicilio</span>
          <input className="lf-input" value={draft.domicilio} onChange={(event) => setField("domicilio", event.target.value)} />
        </label>
      </div>

      <div className="mt-4">
        <span className="lf-label">Tipo</span>
        <div className="flex flex-wrap gap-2">
          {(["trabajador", "empleador"] as ClientType[]).map((type) => (
            <button
              type="button"
              key={type}
              onClick={() => setField("tipo", type)}
              className={`lf-chip ${draft.tipo === type ? "lf-chip-active" : ""}`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <label className="mt-4 block">
        <span className="lf-label">Notas breves</span>
        <textarea className="lf-input min-h-24 resize-y" value={draft.notas} onChange={(event) => setField("notas", event.target.value)} />
      </label>

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="lf-button lf-button-secondary">
          Cancelar
        </button>
        <button type="submit" className="lf-button lf-button-primary">
          <Save size={16} />
          Guardar
        </button>
      </div>
    </form>
  );
}
