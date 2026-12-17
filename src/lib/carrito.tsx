"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  costoEnvio, precio, descuentoPorGrupos,
  type Acabado, type CodigoTamano, type ColorMarco, type Orientacion,
} from "./catalogo";

export interface LineaCarrito {
  id: string;
  obraId: string;
  tamano: CodigoTamano;
  orientacion: Orientacion;
  acabado: Acabado;
  colorMarco: ColorMarco;
  cantidad: number;
  /** si viene de una composición, recibe el descuento */
  composicionId?: string;
  /** piezas del mismo set comparten grupo */
  grupo?: string;
}

interface Carrito {
  lineas: LineaCarrito[];
  agregar: (l: Omit<LineaCarrito, "id" | "cantidad"> & { cantidad?: number }) => void;
  agregarVarias: (ls: (Omit<LineaCarrito, "id" | "cantidad">)[]) => void;
  quitar: (id: string) => void;
  cambiarCantidad: (id: string, cantidad: number) => void;
  vaciar: () => void;
  subtotal: number;
  descuento: number;
  envio: number;
  total: number;
  piezas: number;
}

const Ctx = createContext<Carrito | null>(null);
const CLAVE = "homeart-carrito-v1";

export function precioLinea(l: LineaCarrito) {
  return (precio(l.tamano, l.acabado) ?? 0) * l.cantidad;
}

function nuevoId() {
  return Math.random().toString(36).slice(2, 10);
}

export function ProveedorCarrito({ children }: { children: ReactNode }) {
  const [lineas, setLineas] = useState<LineaCarrito[]>([]);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    try {
      const g = localStorage.getItem(CLAVE);
      if (g) setLineas(JSON.parse(g));
    } catch {}
    setCargado(true);
  }, []);

  useEffect(() => {
    if (cargado) localStorage.setItem(CLAVE, JSON.stringify(lineas));
  }, [lineas, cargado]);

  const valor = useMemo<Carrito>(() => {
    const subtotal = lineas.reduce((s, l) => s + precioLinea(l), 0);
    const descuento = descuentoPorGrupos(lineas.map((l) => ({ grupo: l.grupo, precio: precioLinea(l) })));
    const neto = subtotal - descuento;
    const envio = costoEnvio(neto, lineas.map((l) => l.tamano));
    return {
      lineas,
      subtotal,
      descuento,
      envio,
      total: neto + envio,
      piezas: lineas.reduce((s, l) => s + l.cantidad, 0),
      agregar: (l) =>
        setLineas((prev) => {
          const igual = prev.find(
            (p) => !p.composicionId && !l.composicionId && p.obraId === l.obraId && p.tamano === l.tamano &&
              p.orientacion === l.orientacion && p.acabado === l.acabado && p.colorMarco === l.colorMarco,
          );
          if (igual) return prev.map((p) => (p === igual ? { ...p, cantidad: p.cantidad + (l.cantidad ?? 1) } : p));
          return [...prev, { ...l, id: nuevoId(), cantidad: l.cantidad ?? 1 }];
        }),
      agregarVarias: (ls) => setLineas((prev) => [...prev, ...ls.map((l) => ({ ...l, id: nuevoId(), cantidad: 1 }))]),
      quitar: (id) => setLineas((prev) => prev.filter((p) => p.id !== id)),
      cambiarCantidad: (id, cantidad) =>
        setLineas((prev) => prev.map((p) => (p.id === id ? { ...p, cantidad: Math.max(1, cantidad) } : p))),
      vaciar: () => setLineas([]),
    };
  }, [lineas]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useCarrito() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCarrito fuera de ProveedorCarrito");
  return c;
}
