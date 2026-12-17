"use client";
import Link from "next/link";
import { useCarrito } from "@/lib/carrito";

export function Encabezado() {
  const { piezas } = useCarrito();
  return (
    <header className="encabezado">
      <div className="contenedor">
        <Link href="/" className="logo">Home<span>Art</span></Link>
        <nav className="menu">
          <Link href="/catalogo">Catálogo</Link>
          <Link href="/composiciones">Composiciones</Link>
          <Link href="/visualizador">Diseña tu pared</Link>
        </nav>
        <Link href="/carrito" className="carrito-link">Carrito ({piezas})</Link>
      </div>
    </header>
  );
}
