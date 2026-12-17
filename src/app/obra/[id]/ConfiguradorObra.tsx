"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ACABADOS, TAMANOS, medidas, obra, pesos, precio, esCuadrado,
  type Acabado, type CodigoTamano, type ColorMarco, type Orientacion,
} from "@/lib/catalogo";
import { useCarrito } from "@/lib/carrito";
import { Cuadro } from "@/components/Cuadro";

export function ConfiguradorObra({ obraId }: { obraId: string }) {
  const o = obra(obraId);
  const { agregar } = useCarrito();
  const [tam, setTam] = useState<CodigoTamano>("M");
  const [ori, setOri] = useState<Orientacion>("vertical");
  const [acabado, setAcabado] = useState<Acabado>("lienzo");
  const [color, setColor] = useState<ColorMarco>("negro");
  const [agregado, setAgregado] = useState(false);

  const p = precio(tam, acabado);
  const m = medidas(tam, esCuadrado(tam) ? "vertical" : ori);
  const escala = 380 / Math.max(m.ancho, m.alto, 100);

  return (
    <section className="contenedor producto">
      <div className="producto-img">
        <Cuadro imagen={o.imagen} acabado={acabado} colorMarco={color} ancho={m.ancho} alto={m.alto} escala={escala} />
      </div>
      <div>
        <h1 style={{ marginBottom: 4 }}>{o.titulo}</h1>
        <div style={{ color: "var(--gris)" }}>{o.estilo} · {o.artista}</div>
        <div className="precio">{p ? pesos(p) : "No disponible"}</div>

        <div className="etiqueta">Acabado</div>
        <div className="opciones">
          {(Object.keys(ACABADOS) as Acabado[]).map((a) => (
            <button key={a} className={`opcion ${a === acabado ? "activa" : ""}`} onClick={() => setAcabado(a)}>
              {ACABADOS[a].nombre}
            </button>
          ))}
        </div>
        <small>{ACABADOS[acabado].descripcion}</small>

        <div className="etiqueta">Tamaño (cm)</div>
        <div className="opciones">
          {TAMANOS.map((t) => (
            <button key={t.codigo} disabled={t.precios[acabado] === null}
              className={`opcion ${t.codigo === tam ? "activa" : ""}`} onClick={() => setTam(t.codigo)}>
              {t.corto} × {t.largo}
            </button>
          ))}
        </div>

        {!esCuadrado(tam) && (
          <>
            <div className="etiqueta">Orientación</div>
            <div className="opciones">
              {(["vertical", "horizontal"] as Orientacion[]).map((x) => (
                <button key={x} className={`opcion ${x === ori ? "activa" : ""}`} onClick={() => setOri(x)}>{x}</button>
              ))}
            </div>
          </>
        )}

        <div className="etiqueta">Color de marco</div>
        <div className="opciones">
          {(["negro", "blanco", "natural"] as ColorMarco[]).map((c) => (
            <button key={c} className={`opcion ${c === color ? "activa" : ""}`} onClick={() => setColor(c)}>{c}</button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
          <button className="boton" disabled={!p} onClick={() => {
            agregar({ obraId: o.id, tamano: tam, orientacion: esCuadrado(tam) ? "vertical" : ori, acabado, colorMarco: color });
            setAgregado(true);
          }}>Agregar al carrito</button>
          <Link className="boton sec" href={`/visualizador?obra=${o.id}&tamano=${tam}`}>Verlo en mi pared</Link>
        </div>
        {agregado && <p className="aviso" style={{ marginTop: 14 }}>Agregado. <Link href="/carrito">Ir al carrito</Link></p>}
      </div>
    </section>
  );
}
