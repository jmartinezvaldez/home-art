"use client";
import Link from "next/link";
import { useCarrito, precioLinea } from "@/lib/carrito";
import { ACABADOS, ENVIO_GRATIS_DESDE, medidas, obra, pesos, COMPOSICIONES } from "@/lib/catalogo";

export default function PaginaCarrito() {
  const c = useCarrito();
  if (c.lineas.length === 0)
    return (
      <section className="contenedor seccion">
        <h1>Tu carrito está vacío</h1>
        <Link href="/catalogo" className="boton">Ver catálogo</Link>
      </section>
    );

  return (
    <section className="contenedor seccion" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 320px", gap: 24 }}>
      <div style={{ overflowX: "auto" }}>
        <h1>Carrito</h1>
        <table className="tabla">
          <tbody>
            {c.lineas.map((l) => {
              const o = obra(l.obraId);
              const m = medidas(l.tamano, l.orientacion);
              const comp = COMPOSICIONES.find((x) => x.id === l.composicionId);
              return (
                <tr key={l.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td style={{ width: 70 }}><img src={o.imagen} alt="" style={{ width: 56, height: 72, objectFit: "cover" }} /></td>
                  <td>
                    <strong>{o.titulo}</strong><br />
                    <small>{m.ancho} × {m.alto} cm · {ACABADOS[l.acabado].nombre} · marco {l.colorMarco}</small>
                    {comp && <><br /><small style={{ color: "var(--terracota)" }}>Parte de: {comp.nombre} (−10%)</small></>}
                  </td>
                  <td>
                    <input type="number" min={1} value={l.cantidad} style={{ width: 56, padding: 6 }}
                      onChange={(e) => c.cambiarCantidad(l.id, Number(e.target.value))} />
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>{pesos(precioLinea(l))}</td>
                  <td><button className="boton sec chico" onClick={() => c.quitar(l.id)}>Quitar</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <aside className="resumen" style={{ alignSelf: "start", marginTop: 70 }}>
        <div className="fila"><span>Subtotal</span><span>{pesos(c.subtotal)}</span></div>
        {c.descuento > 0 && <div className="fila"><span>Descuento composición</span><span>−{pesos(c.descuento)}</span></div>}
        <div className="fila"><span>Envío</span><span>{c.envio === 0 ? "Gratis" : pesos(c.envio)}</span></div>
        <hr />
        <div className="fila" style={{ fontSize: 20, fontWeight: 700 }}><span>Total</span><span>{pesos(c.total)}</span></div>
        {c.envio > 0 && <small>Envío gratis desde {pesos(ENVIO_GRATIS_DESDE)}.</small>}
        <Link href="/pago" className="boton" style={{ display: "block", marginTop: 16 }}>Continuar al pago</Link>
      </aside>
    </section>
  );
}
