"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import type { LawyerConfig } from "@/types";

interface ConfigPanelProps {
  config: LawyerConfig;
  onSave: (config: LawyerConfig) => void;
}

export default function ConfigPanel({ config, onSave }: ConfigPanelProps) {
  const [draft, setDraft] = useState(config);

  const setField = <K extends keyof LawyerConfig>(key: K, value: LawyerConfig[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  return (
    <form
      className="lf-panel rounded-xl p-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
    >
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#667176]">Abogado</p>
        <h3 className="mt-1 text-xl font-bold text-[#1f252b]">Identidad documental</h3>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label>
          <span className="lf-label">Nombre</span>
          <input className="lf-input" value={draft.nombre} onChange={(event) => setField("nombre", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">Estudio</span>
          <input className="lf-input" value={draft.estudio} onChange={(event) => setField("estudio", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">RUT</span>
          <input className="lf-input" value={draft.rut} onChange={(event) => setField("rut", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">Correo</span>
          <input className="lf-input" value={draft.correo} onChange={(event) => setField("correo", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">Teléfono</span>
          <input className="lf-input" value={draft.telefono} onChange={(event) => setField("telefono", event.target.value)} />
        </label>
        <label>
          <span className="lf-label">Ciudad</span>
          <input className="lf-input" value={draft.ciudad} onChange={(event) => setField("ciudad", event.target.value)} />
        </label>
        <label className="md:col-span-2">
          <span className="lf-label">Domicilio</span>
          <input className="lf-input" value={draft.domicilio} onChange={(event) => setField("domicilio", event.target.value)} />
        </label>
        <label className="md:col-span-2">
          <span className="lf-label">Firma</span>
          <textarea className="lf-input min-h-28 resize-y" value={draft.firma} onChange={(event) => setField("firma", event.target.value)} />
        </label>
      </div>
      <div className="mt-5 flex justify-end">
        <button type="submit" className="lf-button lf-button-primary">
          <Save size={16} />
          Guardar configuración
        </button>
      </div>
    </form>
  );
}
