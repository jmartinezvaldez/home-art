import Link from "next/link";
import { OBRAS, pesos, TAMANOS } from "@/lib/catalogo";

export default function Catalogo() {
  const desde = Math.min(...TAMANOS.map((t) => t.precios.lienzo ?? Infinity));
  return (
    <section className="contenedor seccion">
      <h1>Catálogo</h1>
      <div className="rejilla">
        {OBRAS.map((o) => (
          <Link key={o.id} href={`/obra/${o.id}`} className="tarjeta">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.imagen} alt={o.titulo} />
            <div className="info">
              <h3>{o.titulo}</h3>
              <small>{o.estilo} · {o.artista}</small>
              <div style={{ fontWeight: 700, marginTop: 6 }}>desde {pesos(desde)}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
