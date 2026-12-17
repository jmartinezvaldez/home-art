import Link from "next/link";
import { COMPOSICIONES, medidaComposicion, precioComposicion, pesos, medidas, OBRAS } from "@/lib/catalogo";

export default function Composiciones() {
  return (
    <section className="contenedor seccion">
      <h1>Composiciones</h1>
      <p>Sets diseñados con separaciones y proporciones probadas. 10% de descuento sobre la suma de sus cuadros.</p>
      <div className="rejilla" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
        {COMPOSICIONES.map((c) => {
          const m = medidaComposicion(c);
          const esc = 240 / Math.max(m.ancho, m.alto * 1.2);
          return (
            <div key={c.id} className="tarjeta">
              <div style={{ background: "#ebe6dd", height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ position: "relative", width: m.ancho * esc, height: m.alto * esc }}>
                  {c.piezas.map((p, i) => {
                    const d = medidas(p.tamano, p.orientacion);
                    return (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={OBRAS[i % OBRAS.length].imagen} alt=""
                        style={{ position: "absolute", left: p.x * esc, top: p.y * esc, width: d.ancho * esc, height: d.alto * esc,
                          objectFit: "cover", border: "2px solid #1f1f1f", boxShadow: "0 3px 8px rgba(0,0,0,.25)" }} />
                    );
                  })}
                </div>
              </div>
              <div className="info">
                <h3>{c.nombre}</h3>
                <small>{c.piezas.length} cuadros · {m.ancho} × {m.alto} cm · Ideal: {c.ideal}</small>
                <div style={{ fontWeight: 700, margin: "6px 0 10px" }}>{pesos(precioComposicion(c) ?? 0)} en lienzo</div>
                <Link className="boton chico" href={`/visualizador?composicion=${c.id}`}>Probar en mi pared</Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
