"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Matriz } from "@/lib/escala";
import { PasoGuia } from "./PasoGuia";
import { PasoCalibrar } from "./PasoCalibrar";
import { PasoDisenar } from "./PasoDisenar";

export interface Foto { url: string; ancho: number; alto: number }

const PASOS = ["Guía de foto", "Marcar escala", "Diseñar"];

export function Visualizador() {
  const params = useSearchParams();
  const [paso, setPaso] = useState(0);
  const [foto, setFoto] = useState<Foto | null>(null);
  const [H, setH] = useState<Matriz | null>(null);

  return (
    <div className="contenedor">
      <div className="pasos">
        {PASOS.map((p, i) => (
          <span key={p} className={`paso ${i === paso ? "activo" : ""}`}>{i + 1}. {p}</span>
        ))}
      </div>
      {paso === 0 && <PasoGuia onFoto={(f) => { setFoto(f); setPaso(1); }} />}
      {paso === 1 && foto && (
        <PasoCalibrar foto={foto} onListo={(h) => { setH(h); setPaso(2); }} onAtras={() => setPaso(0)} />
      )}
      {paso === 2 && foto && H && (
        <PasoDisenar
          foto={foto}
          H={H}
          inicial={{
            obra: params.get("obra") ?? undefined,
            tamano: params.get("tamano") ?? undefined,
            composicion: params.get("composicion") ?? undefined,
          }}
          onRecalibrar={() => setPaso(1)}
        />
      )}
    </div>
  );
}
