"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ACABADOS, COMPOSICIONES, OBRAS, TAMANOS, esCuadrado, medidaComposicion, medidas, obra, pesos, precio,
  descuentoPorGrupos,
  type Acabado, type CodigoTamano, type ColorMarco, type Orientacion,
} from "@/lib/catalogo";
import { aMatrix3d, aplicar, escalar, inversa, multiplicar, trasladar, type Matriz, type Punto } from "@/lib/escala";
import { useCarrito } from "@/lib/carrito";
import { Cuadro } from "@/components/Cuadro";
import type { Foto } from "./Visualizador";
import { iniciarArrastre, useEscalaVisual } from "./useEscalaVisual";

interface Pieza {
  id: string;
  obraId: string;
  tamano: CodigoTamano;
  orientacion: Orientacion;
  acabado: Acabado;
  colorMarco: ColorMarco;
  /** esquina superior izquierda en cm sobre el plano de la pared */
  x: number;
  y: number;
  /** piezas de una composición se mueven juntas */
  grupo?: string;
  composicionId?: string;
  /** true = se mueve por separado aunque sea parte de un set */
  libre?: boolean;
}

const id = () => Math.random().toString(36).slice(2, 9);

export function PasoDisenar({ foto, H, inicial, onRecalibrar }: {
  foto: Foto;
  H: Matriz; // foto(px) → pared(cm)
  inicial: { obra?: string; tamano?: string; composicion?: string };
  onRecalibrar: () => void;
}) {
  const escena = useRef<HTMLDivElement>(null);
  const k = useEscalaVisual(escena, foto.ancho);
  const Hi = useMemo(() => inversa(H), [H]); // pared(cm) → foto(px)
  const carrito = useCarrito();

  const [piezas, setPiezas] = useState<Pieza[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const [pestana, setPestana] = useState<"obras" | "composiciones">("obras");
  const [agregado, setAgregado] = useState(false);
  const sel = piezas.find((p) => p.id === selId) ?? null;

  /** Centro de la foto, en cm de pared */
  const centro = useMemo(() => aplicar(H, { x: foto.ancho / 2, y: foto.alto * 0.4 }), [H, foto]);

  function agregarObra(obraId: string, tamano: CodigoTamano = "M") {
    const ori: Orientacion = "vertical";
    const m = medidas(tamano, ori);
    const p: Pieza = {
      id: id(), obraId, tamano, orientacion: ori, acabado: "lienzo", colorMarco: "negro",
      x: centro.x - m.ancho / 2, y: centro.y - m.alto / 2,
    };
    setPiezas((prev) => [...prev, p]);
    setSelId(p.id);
  }

  function agregarComposicion(cid: string) {
    const c = COMPOSICIONES.find((x) => x.id === cid);
    if (!c) return;
    const m = medidaComposicion(c);
    const g = id();
    const nuevas = c.piezas.map<Pieza>((p, i) => ({
      id: id(), obraId: OBRAS[(i + piezas.length) % OBRAS.length].id, tamano: p.tamano, orientacion: p.orientacion,
      acabado: "lienzo", colorMarco: "negro",
      x: centro.x - m.ancho / 2 + p.x, y: centro.y - m.alto / 2 + p.y, grupo: g, composicionId: c.id,
    }));
    setPiezas((prev) => [...prev, ...nuevas]);
    setSelId(nuevas[0].id);
  }

  // Lo que venga en la URL (desde una obra o una composición)
  const iniciado = useRef(false);
  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;
    if (inicial.composicion) agregarComposicion(inicial.composicion);
    else if (inicial.obra && OBRAS.some((o) => o.id === inicial.obra))
      agregarObra(inicial.obra, (TAMANOS.find((t) => t.codigo === inicial.tamano)?.codigo ?? "M"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function actualizar(cambio: Partial<Pieza>) {
    if (!sel) return;
    setPiezas((prev) => prev.map((p) => {
      if (p.id !== sel.id) return p;
      const n = { ...p, ...cambio };
      // si cambia la medida, conservar el centro y salir de la composición
      if (cambio.tamano || cambio.orientacion) {
        const a = medidas(p.tamano, p.orientacion), b = medidas(n.tamano, n.orientacion);
        n.x = p.x + (a.ancho - b.ancho) / 2;
        n.y = p.y + (a.alto - b.alto) / 2;
        n.grupo = undefined;
        n.composicionId = undefined;
      }
      if (precio(n.tamano, n.acabado) === null) n.acabado = "lienzo";
      return n;
    }));
  }

  function aPared(ev: { clientX: number; clientY: number }): Punto {
    const r = escena.current!.getBoundingClientRect();
    return aplicar(H, { x: (ev.clientX - r.left) / k, y: (ev.clientY - r.top) / k });
  }

  function arrastrar(p: Pieza, e: React.PointerEvent) {
    setSelId(p.id);
    const inicio = aPared(e);
    const grupo = p.libre ? undefined : p.grupo;
    const originales = new Map(piezas.map((q) => [q.id, { x: q.x, y: q.y }]));
    iniciarArrastre(e, (ev) => {
      const ahora = aPared(ev);
      const dx = ahora.x - inicio.x, dy = ahora.y - inicio.y;
      setPiezas((prev) => prev.map((q) => {
        if (q.id !== p.id && !(grupo && q.grupo === grupo && !q.libre)) return q;
        const o = originales.get(q.id)!;
        return { ...q, x: o.x + dx, y: o.y + dy };
      }));
    });
  }

  // Matriz de pantalla: pared(cm) → foto(px) → pantalla(px)
  const aPantalla = useMemo(() => multiplicar(escalar(k), Hi), [k, Hi]);

  const total = useMemo(() => {
    const lista = piezas.map((p) => ({ grupo: p.grupo, precio: precio(p.tamano, p.acabado) ?? 0 }));
    const subtotal = lista.reduce((s, p) => s + p.precio, 0);
    const descuento = descuentoPorGrupos(lista);
    return { subtotal, descuento, total: subtotal - descuento };
  }, [piezas]);

  function alCarrito() {
    carrito.agregarVarias(piezas.map((p) => ({
      obraId: p.obraId, tamano: p.tamano, orientacion: p.orientacion, acabado: p.acabado,
      colorMarco: p.colorMarco, composicionId: p.composicionId, grupo: p.grupo,
    })));
    setAgregado(true);
  }

  return (
    <div className="viz">
      <div ref={escena} className="viz-escena" onPointerDown={() => setSelId(null)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="foto" src={foto.url} alt="Tu pared" />
        <div className="viz-capa">
          {piezas.map((p) => {
            const m = medidas(p.tamano, p.orientacion);
            const T = multiplicar(aPantalla, trasladar(p.x, p.y));
            return (
              <div key={p.id} className={`viz-pieza ${p.id === selId ? "sel" : ""}`}
                style={{ width: m.ancho, height: m.alto, transform: aMatrix3d(T) }}
                onPointerDown={(e) => arrastrar(p, e)}>
                <Cuadro imagen={obra(p.obraId).imagen} acabado={p.acabado} colorMarco={p.colorMarco} ancho={m.ancho} alto={m.alto} />
              </div>
            );
          })}
        </div>
      </div>

      <aside className="viz-panel">
        {sel ? (
          <>
            <h3>{obra(sel.obraId).titulo}</h3>
            <small>{medidas(sel.tamano, sel.orientacion).ancho} × {medidas(sel.tamano, sel.orientacion).alto} cm ·{" "}
              {pesos(precio(sel.tamano, sel.acabado) ?? 0)}</small>
            <div className="etiqueta">Tamaño</div>
            <div className="opciones">
              {TAMANOS.map((t) => (
                <button key={t.codigo} className={`opcion ${t.codigo === sel.tamano ? "activa" : ""}`}
                  onClick={() => actualizar({ tamano: t.codigo, orientacion: esCuadrado(t.codigo) ? "vertical" : sel.orientacion })}>
                  {t.corto}×{t.largo}
                </button>
              ))}
            </div>
            {!esCuadrado(sel.tamano) && (
              <div className="opciones">
                {(["vertical", "horizontal"] as Orientacion[]).map((o) => (
                  <button key={o} className={`opcion ${o === sel.orientacion ? "activa" : ""}`} onClick={() => actualizar({ orientacion: o })}>{o}</button>
                ))}
              </div>
            )}
            <div className="etiqueta">Acabado y marco</div>
            <div className="opciones">
              {(Object.keys(ACABADOS) as Acabado[]).map((a) => (
                <button key={a} disabled={precio(sel.tamano, a) === null}
                  className={`opcion ${a === sel.acabado ? "activa" : ""}`} onClick={() => actualizar({ acabado: a })}>
                  {ACABADOS[a].nombre}
                </button>
              ))}
            </div>
            <div className="opciones">
              {(["negro", "blanco", "natural"] as ColorMarco[]).map((c) => (
                <button key={c} className={`opcion ${c === sel.colorMarco ? "activa" : ""}`} onClick={() => actualizar({ colorMarco: c })}>{c}</button>
              ))}
            </div>
            <div className="etiqueta">Cambiar obra</div>
            <div className="mini-rejilla" style={{ margin: "8px 0 12px" }}>
              {OBRAS.map((o) => (
                <button key={o.id} className={o.id === sel.obraId ? "activa" : ""} onClick={() => actualizar({ obraId: o.id })} title={o.titulo}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={o.imagen} alt={o.titulo} />
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {sel.grupo && (
                <button className="boton sec chico" onClick={() => actualizar({ libre: !sel.libre })}>
                  {sel.libre ? "Mover con su set" : "Mover por separado"}
                </button>
              )}
              <button className="boton sec chico" onClick={() => { setPiezas((p) => p.filter((q) => q.id !== sel.id)); setSelId(null); }}>Quitar</button>
              <button className="boton sec chico" onClick={() => setSelId(null)}>Listo</button>
            </div>
          </>
        ) : (
          <>
            <div className="opciones">
              <button className={`opcion ${pestana === "obras" ? "activa" : ""}`} onClick={() => setPestana("obras")}>Obras</button>
              <button className={`opcion ${pestana === "composiciones" ? "activa" : ""}`} onClick={() => setPestana("composiciones")}>Composiciones</button>
            </div>
            {pestana === "obras" ? (
              <>
                <p><small>Toca una obra para ponerla en tu pared. Luego arrástrala y elige su tamaño.</small></p>
                <div className="mini-rejilla">
                  {OBRAS.map((o) => (
                    <button key={o.id} onClick={() => agregarObra(o.id)} title={o.titulo}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={o.imagen} alt={o.titulo} />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {COMPOSICIONES.map((c) => {
                  const m = medidaComposicion(c);
                  return (
                    <button key={c.id} className="opcion" style={{ textAlign: "left" }} onClick={() => agregarComposicion(c.id)}>
                      <strong>{c.nombre}</strong><br />
                      <small>{c.piezas.length} cuadros · {m.ancho} × {m.alto} cm</small>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        <hr style={{ margin: "18px 0" }} />
        <div className="resumen" style={{ padding: 12 }}>
          <div className="fila"><span>{piezas.length} cuadros</span><span>{pesos(total.subtotal)}</span></div>
          {total.descuento > 0 && <div className="fila"><span>Descuento composición</span><span>−{pesos(total.descuento)}</span></div>}
          <div className="fila" style={{ fontWeight: 700 }}><span>Total</span><span>{pesos(total.total)}</span></div>
        </div>
        <button className="boton" style={{ width: "100%", marginTop: 10 }} disabled={!piezas.length || agregado} onClick={alCarrito}>
          {agregado ? "Agregado al carrito" : "Agregar todo al carrito"}
        </button>
        {agregado && <p style={{ textAlign: "center" }}><Link href="/carrito">Ir al carrito</Link></p>}
        <button className="boton sec chico" style={{ width: "100%", marginTop: 8 }} onClick={onRecalibrar}>Volver a marcar la escala</button>
      </aside>
    </div>
  );
}
