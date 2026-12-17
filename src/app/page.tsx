import Link from "next/link";
import { OBRAS, COMPOSICIONES, medidaComposicion, precioComposicion, pesos } from "@/lib/catalogo";

export default function Inicio() {
  return (
    <>
      <section className="contenedor hero">
        <div>
          <h1>Ve tus cuadros en tu pared antes de comprarlos</h1>
          <p>
            Toma una foto de tu pared, colócale cuadros a escala real y elige la composición que más te guste.
            Impresión de galería y envío a todo México.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
            <Link href="/visualizador" className="boton">Diseña tu pared</Link>
            <Link href="/catalogo" className="boton sec">Ver catálogo</Link>
          </div>
        </div>
        <div className="hero-arte">
          {OBRAS.slice(0, 3).map((o) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={o.id} src={o.imagen} alt={o.titulo} />
          ))}
        </div>
      </section>

      <section className="contenedor seccion">
        <h2>Cómo funciona</h2>
        <div className="rejilla">
          {[
            ["1. Toma la foto", "Te guiamos: pega una hoja carta en la pared y párate a 2.5 m, de frente."],
            ["2. Marca la escala", "Señala las esquinas de la hoja y calculamos la medida real de tu pared."],
            ["3. Coloca cuadros", "Arrastra obras o composiciones completas, en su tamaño real."],
            ["4. Compra", "Recibe tus cuadros listos para colgar en 5 a 8 días hábiles."],
          ].map(([t, d]) => (
            <div key={t} className="resumen"><h3 style={{ marginTop: 0 }}>{t}</h3><p style={{ margin: 0 }}>{d}</p></div>
          ))}
        </div>
      </section>

      <section className="contenedor seccion">
        <h2>Composiciones listas</h2>
        <div className="rejilla">
          {COMPOSICIONES.slice(0, 4).map((c) => {
            const m = medidaComposicion(c);
            return (
              <Link key={c.id} href={`/visualizador?composicion=${c.id}`} className="tarjeta">
                <div className="info">
                  <h3>{c.nombre}</h3>
                  <small>{c.piezas.length} cuadros · {m.ancho} × {m.alto} cm</small>
                  <div style={{ fontWeight: 700, marginTop: 6 }}>desde {pesos(precioComposicion(c) ?? 0)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
