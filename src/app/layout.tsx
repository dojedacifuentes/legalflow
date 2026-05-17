import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LegalFlow Laboral Chile",
  description: "Piloto LegalTech laboral chileno para gestión estratégica de clientes, casos y documentos."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CL">
      <body>{children}</body>
    </html>
  );
}
