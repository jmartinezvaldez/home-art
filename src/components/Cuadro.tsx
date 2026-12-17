import { COLORES_MARCO, type Acabado, type ColorMarco } from "@/lib/catalogo";

/** Dibuja un cuadro con su marco. `ancho` y `alto` en la unidad que se le dé (px o cm escalados). */
export function Cuadro({
  imagen, acabado, colorMarco, ancho, alto, escala = 1,
}: {
  imagen: string; acabado: Acabado; colorMarco: ColorMarco; ancho: number; alto: number; escala?: number;
}) {
  // grosor del marco en cm: lienzo 0 (borde de bastidor), papel 2, flotante 1.5 + 0.8 de aire
  const marco = acabado === "papel" ? 2 : acabado === "flotante" ? 1.5 : 0;
  const aire = acabado === "flotante" ? 0.8 : 0;
  const paspartu = acabado === "papel" ? Math.min(ancho, alto) * 0.08 : 0;
  return (
    <div
      className="cuadro"
      style={{
        width: ancho * escala,
        height: alto * escala,
        padding: (marco + aire + paspartu) * escala,
        background: acabado === "papel" ? "#fbfaf7" : COLORES_MARCO[colorMarco],
        border: acabado === "papel" ? `${2 * escala}px solid ${COLORES_MARCO[colorMarco]}` : undefined,
        boxSizing: "border-box",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imagen} alt="" draggable={false} />
    </div>
  );
}
