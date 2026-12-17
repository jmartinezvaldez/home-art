"use client";
import Link from "next/link";
import { useCarrito } from "@/lib/carrito";
import { pesos } from "@/lib/catalogo";

// Paso 3 del plan: aquí se conectará Mercado Pago / Stripe (tarjeta, OXXO) y el registro del pedido.
export default function Pago() {
  const { total, piezas } = useCarrito();
  return (
    <section className="contenedor seccion" style={{ maxWidth: 640 }}>
      <h1>Pago</h1>
      <p>{piezas} cuadros · Total {pesos(total)}</p>
      <div className="aviso">
        El cobro con tarjeta, OXXO y Mercado Pago se conecta en el siguiente paso del proyecto.
      </div>
      <p><Link href="/carrito">Volver al carrito</Link></p>
    </section>
  );
}
