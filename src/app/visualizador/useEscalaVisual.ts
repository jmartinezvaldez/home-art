"use client";
import { useEffect, useState, type RefObject } from "react";

/** Relación entre píxeles mostrados en pantalla y píxeles reales de la foto */
export function useEscalaVisual(ref: RefObject<HTMLElement | null>, anchoReal: number) {
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(el.clientWidth / anchoReal));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, anchoReal]);
  return k;
}

/** Arrastre con Pointer Events (mouse y touch) */
export function iniciarArrastre(
  e: React.PointerEvent,
  mover: (ev: PointerEvent) => void,
  soltar?: () => void,
) {
  e.preventDefault();
  e.stopPropagation();
  const m = (ev: PointerEvent) => mover(ev);
  const s = () => {
    window.removeEventListener("pointermove", m);
    window.removeEventListener("pointerup", s);
    window.removeEventListener("pointercancel", s);
    soltar?.();
  };
  window.addEventListener("pointermove", m);
  window.addEventListener("pointerup", s);
  window.addEventListener("pointercancel", s);
}
