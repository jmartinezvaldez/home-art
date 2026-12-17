"use client";
import { useMemo, useRef, useState } from "react";
import { aplicar, calibrarConHoja, calibrarConLinea, inversa, ordenarEsquinas, type Matriz, type Punto } from "@/lib/escala";
import type { Foto } from "./Visualizador";
import { iniciarArrastre, useEscalaVisual } from "./useEscalaVisual";

type Metodo = "hoja" | "linea";

export function PasoCalibrar({ foto, onListo, onAtras }: {
  foto: Foto; onListo: (H: Matriz) => void; onAtras: () => void;
}) {
  const escena = useRef<HTMLDivElement>(null);
  const k = useEscalaVisual(escena, foto.ancho);
  const cx = foto.ancho / 2, cy = foto.alto / 2, r = Math.min(foto.ancho, foto.alto) * 0.08;

  const [metodo, setMetodo] = useState<Metodo>("hoja");
  const [hojaHorizontal, setHojaHorizontal] = useState(false);
  const [esquinas, setEsquinas] = useState<Punto[]>([
    { x: cx - r * 0.77, y: cy - r }, { x: cx + r * 0.77, y: cy - r },
    { x: cx + r * 0.77, y: cy + r }, { x: cx - r * 0.77, y: cy + r },
  ]);
  const [linea, setLinea] = useState<Punto[]>([{ x: foto.ancho * 0.25, y: cy }, { x: foto.ancho * 0.75, y: cy }]);
  const [cm, setCm] = useState("");
  const [lupa, setLupa] = useState<Punto | null>(null);

  const puntos = metodo === "hoja" ? esquinas : linea;
  const setPuntos = metodo === "hoja" ? setEsquinas : setLinea;

  const H = useMemo<Matriz | null>(() => {
    try {
      return metodo === "hoja" ? calibrarConHoja(esquinas, hojaHorizontal) : calibrarConLinea(linea[0], linea[1], Number(cm));
    } catch { return null; }
  }, [metodo, esquinas, linea, cm, hojaHorizontal]);

  // Regla de 1 m sobre la foto para verificar la escala
  const regla = useMemo(() => {
    if (!H) return null;
    try {
      const Hi = inversa(H);
      const c = aplicar(H, { x: cx, y: cy * 1.4 });
      const a = aplicar(Hi, { x: c.x - 50, y: c.y });
      const b = aplicar(Hi, { x: c.x + 50, y: c.y });
      if (![a.x, a.y, b.x, b.y].every(Number.isFinite)) return null;
      return { a, b };
    } catch { return null; }
  }, [H, cx, cy]);

  function arrastrar(i: number, e: React.PointerEvent) {
    const rect = escena.current!.getBoundingClientRect();
    iniciarArrastre(e, (ev) => {
      const p = {
        x: Math.min(foto.ancho, Math.max(0, (ev.clientX - rect.left) / k)),
        y: Math.min(foto.alto, Math.max(0, (ev.clientY - rect.top) / k)),
      };
      setPuntos((prev) => prev.map((q, j) => (j === i ? p : q)));
      setLupa(p);
    }, () => setLupa(null));
  }

  return (
    <div className="viz">
      <div ref={escena} className="viz-escena">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="foto" src={foto.url} alt="Tu pared" />
        <svg className="viz-capa" width="100%" height="100%" style={{ pointerEvents: "none" }}>
          <polygon
            points={(metodo === "hoja" ? ordenarEsquinas(puntos) : puntos).map((p) => `${p.x * k},${p.y * k}`).join(" ")}
            fill={metodo === "hoja" ? "rgba(196,106,74,.18)" : "none"}
            stroke="#c46a4a" strokeWidth={3}
          />
          {regla && (
            <g>
              <line x1={regla.a.x * k} y1={regla.a.y * k} x2={regla.b.x * k} y2={regla.b.y * k} stroke="#fff" strokeWidth={4} />
              <line x1={regla.a.x * k} y1={regla.a.y * k} x2={regla.b.x * k} y2={regla.b.y * k} stroke="#2b2b2b" strokeWidth={2} strokeDasharray="6 6" />
              <text x={(regla.a.x + regla.b.x) / 2 * k} y={(regla.a.y + regla.b.y) / 2 * k - 10} fill="#fff" fontSize={14}
                fontWeight={700} textAnchor="middle" style={{ paintOrder: "stroke", stroke: "#000", strokeWidth: 3 }}>1 metro</text>
            </g>
          )}
        </svg>
        {puntos.map((p, i) => (
          <div key={i} className="punto" style={{ left: p.x * k, top: p.y * k }} onPointerDown={(e) => arrastrar(i, e)}>
            <span>{i + 1}</span>
          </div>
        ))}
        {lupa && (() => {
          const Z = 4; // aumento respecto a la vista
          const tam = 130;
          const izq = lupa.x * k - tam / 2;
          const arriba = lupa.y * k - tam - 40 < 0 ? lupa.y * k + 40 : lupa.y * k - tam - 40;
          return (
            <div className="lupa" style={{
              left: izq, top: arriba,
              backgroundImage: `url(${foto.url})`,
              backgroundSize: `${foto.ancho * k * Z}px ${foto.alto * k * Z}px`,
              backgroundPosition: `${-lupa.x * k * Z + tam / 2}px ${-lupa.y * k * Z + tam / 2}px`,
            }} />
          );
        })()}
      </div>

      <aside className="viz-panel">
        <h3>Marca la escala</h3>
        <div className="opciones">
          <button className={`opcion ${metodo === "hoja" ? "activa" : ""}`} onClick={() => setMetodo("hoja")}>Hoja carta</button>
          <button className={`opcion ${metodo === "linea" ? "activa" : ""}`} onClick={() => setMetodo("linea")}>Una medida</button>
        </div>

        {metodo === "hoja" ? (
          <>
            <p>Arrastra cada uno de los 4 puntos a una esquina de la hoja. Al arrastrar verás una lupa para atinarle exacto.</p>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
              <input type="checkbox" checked={hojaHorizontal} onChange={(e) => setHojaHorizontal(e.target.checked)} />
              La hoja está pegada en horizontal
            </label>
            <p><small>Con la hoja también corregimos la perspectiva si la foto quedó un poco chueca.</small></p>
          </>
        ) : (
          <>
            <p>Arrastra los 2 puntos a los extremos de algo que hayas medido (ancho de la pared, de un mueble o de una puerta).</p>
            <label className="etiqueta" htmlFor="cm">Medida real (cm)</label>
            <input id="cm" type="number" inputMode="decimal" min={1} value={cm} onChange={(e) => setCm(e.target.value)}
              placeholder="Ej. 180" style={{ width: "100%", padding: 10, marginTop: 6, fontSize: 16 }} />
            <p><small>Este método asume que la foto está de frente.</small></p>
          </>
        )}

        <p className="aviso">Revisa la regla de <strong>1 metro</strong> sobre la foto. Si se ve del tamaño correcto, continúa.</p>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="boton sec" onClick={onAtras}>Otra foto</button>
          <button className="boton" style={{ flex: 1 }} disabled={!H || !regla} onClick={() => H && onListo(H)}>Continuar</button>
        </div>
      </aside>
    </div>
  );
}
