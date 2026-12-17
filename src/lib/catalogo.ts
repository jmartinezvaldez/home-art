// Catálogo de Home Art: tamaños, acabados, precios, obras y composiciones.
// Fuente: documento "Home Art: catálogo, tamaños, precios y composiciones" (paso 1).
// Todas las medidas están en centímetros y los precios en MXN con IVA incluido.

export type CodigoTamano =
  | "XS" | "C30" | "S" | "M" | "C50" | "L" | "XL" | "C80" | "XXL" | "G";

export type Acabado = "lienzo" | "papel" | "flotante";
export type Orientacion = "vertical" | "horizontal";
export type ColorMarco = "negro" | "blanco" | "natural";

export interface Tamano {
  codigo: CodigoTamano;
  /** lado corto en cm */
  corto: number;
  /** lado largo en cm */
  largo: number;
  /** precio por acabado; null = no se ofrece */
  precios: Record<Acabado, number | null>;
}

export const TAMANOS: Tamano[] = [
  { codigo: "XS", corto: 20, largo: 30, precios: { lienzo: 690, papel: 790, flotante: null } },
  { codigo: "C30", corto: 30, largo: 30, precios: { lienzo: 790, papel: 890, flotante: null } },
  { codigo: "S", corto: 30, largo: 40, precios: { lienzo: 990, papel: 1090, flotante: null } },
  { codigo: "M", corto: 40, largo: 60, precios: { lienzo: 1490, papel: 1690, flotante: 2290 } },
  { codigo: "C50", corto: 50, largo: 50, precios: { lienzo: 1590, papel: 1790, flotante: 2390 } },
  { codigo: "L", corto: 50, largo: 70, precios: { lienzo: 1890, papel: 2190, flotante: 2890 } },
  { codigo: "XL", corto: 60, largo: 90, precios: { lienzo: 2590, papel: 2990, flotante: 3790 } },
  { codigo: "C80", corto: 80, largo: 80, precios: { lienzo: 2990, papel: null, flotante: 4290 } },
  { codigo: "XXL", corto: 70, largo: 100, precios: { lienzo: 3290, papel: 3690, flotante: 4690 } },
  { codigo: "G", corto: 100, largo: 150, precios: { lienzo: 5990, papel: null, flotante: 8990 } },
];

export const ACABADOS: Record<Acabado, { nombre: string; descripcion: string }> = {
  lienzo: {
    nombre: "Lienzo en bastidor",
    descripcion: "Impresión giclée en canvas, bastidor de madera de 3 cm, listo para colgar.",
  },
  papel: {
    nombre: "Papel con marco",
    descripcion: "Papel fotográfico mate de 230 g, marco de madera de 2 cm y acrílico frontal.",
  },
  flotante: {
    nombre: "Marco flotante premium",
    descripcion: "Lienzo en bastidor dentro de un marco flotante de madera.",
  },
};

export const COLORES_MARCO: Record<ColorMarco, string> = {
  negro: "#1f1f1f",
  blanco: "#f4f2ee",
  natural: "#b88a5a",
};

export const DESCUENTO_COMPOSICION = 0.1;
export const ENVIO_GRATIS_DESDE = 1500;

export function tamano(codigo: CodigoTamano): Tamano {
  const t = TAMANOS.find((t) => t.codigo === codigo);
  if (!t) throw new Error(`Tamaño desconocido: ${codigo}`);
  return t;
}

export function esCuadrado(codigo: CodigoTamano) {
  const t = tamano(codigo);
  return t.corto === t.largo;
}

/** Ancho y alto en cm según la orientación */
export function medidas(codigo: CodigoTamano, orientacion: Orientacion) {
  const t = tamano(codigo);
  return orientacion === "vertical"
    ? { ancho: t.corto, alto: t.largo }
    : { ancho: t.largo, alto: t.corto };
}

export function precio(codigo: CodigoTamano, acabado: Acabado): number | null {
  return tamano(codigo).precios[acabado];
}

export function costoEnvio(subtotal: number, tamanos: CodigoTamano[]): number {
  if (subtotal === 0 || subtotal >= ENVIO_GRATIS_DESDE) return 0;
  return tamanos.some((c) => c === "XXL" || c === "G") ? 399 : 199;
}

export const pesos = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);

// ---------- Obras ----------

export interface Obra {
  id: string;
  titulo: string;
  artista: string;
  imagen: string;
  estilo: string;
}

const titulos = [
  "Atardecer en Mazatlán", "Bosque de niebla", "Marea azul", "Desierto dorado",
  "Fuego lento", "Lavanda", "Terracota", "Raíces", "Horizonte", "Bruma",
  "Cantera", "Noche índigo",
];
const estilos = ["Abstracto", "Geométrico", "Orgánico"];

export const OBRAS: Obra[] = titulos.map((titulo, i) => ({
  id: `obra-${String(i + 1).padStart(2, "0")}`,
  titulo,
  artista: "Colección Home Art",
  imagen: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/obras/obra-${String(i + 1).padStart(2, "0")}.svg`,
  estilo: estilos[(i + 1) % 3],
}));

export function obra(id: string): Obra {
  const o = OBRAS.find((o) => o.id === id);
  if (!o) throw new Error(`Obra desconocida: ${id}`);
  return o;
}

// ---------- Composiciones ----------

export interface PiezaComposicion {
  tamano: CodigoTamano;
  orientacion: Orientacion;
  /** posición de la esquina superior izquierda, en cm, relativa a la composición */
  x: number;
  y: number;
}

export interface Composicion {
  id: string;
  nombre: string;
  ideal: string;
  piezas: PiezaComposicion[];
}

function fila(codigos: CodigoTamano[], sep: number, orientacion: Orientacion = "vertical"): PiezaComposicion[] {
  let x = 0;
  const altos = codigos.map((c) => medidas(c, orientacion).alto);
  const maxAlto = Math.max(...altos);
  return codigos.map((c) => {
    const m = medidas(c, orientacion);
    const p = { tamano: c, orientacion, x, y: (maxAlto - m.alto) / 2 };
    x += m.ancho + sep;
    return p;
  });
}

function cuadricula(c: CodigoTamano, cols: number, filas: number, sep: number, orientacion: Orientacion = "vertical"): PiezaComposicion[] {
  const m = medidas(c, orientacion);
  const piezas: PiezaComposicion[] = [];
  for (let f = 0; f < filas; f++)
    for (let k = 0; k < cols; k++)
      piezas.push({ tamano: c, orientacion, x: k * (m.ancho + sep), y: f * (m.alto + sep) });
  return piezas;
}

export const COMPOSICIONES: Composicion[] = [
  { id: "duo-vertical", nombre: "Dúo vertical", ideal: "Cabecera individual, buró, escritorio", piezas: fila(["M", "M"], 6) },
  { id: "triptico-clasico", nombre: "Tríptico clásico", ideal: "Sofá de 2 a 3 plazas", piezas: fila(["M", "M", "M"], 6) },
  { id: "triptico-grande", nombre: "Tríptico grande", ideal: "Sofá de 3 plazas o cama king", piezas: fila(["XL", "XL", "XL"], 8) },
  { id: "cuadricula-4", nombre: "Cuadrícula 4", ideal: "Comedor, pared libre", piezas: cuadricula("C50", 2, 2, 6) },
  { id: "cuadricula-6", nombre: "Cuadrícula 6", ideal: "Pasillo, recibidor", piezas: cuadricula("S", 3, 2, 5) },
  {
    id: "pieza-central-alas",
    nombre: "Pieza central con alas",
    ideal: "Sofá o cabecera matrimonial",
    piezas: [
      { tamano: "S", orientacion: "vertical", x: 0, y: 2 },
      { tamano: "S", orientacion: "vertical", x: 0, y: 48 },
      { tamano: "XL", orientacion: "vertical", x: 36, y: 0 },
      { tamano: "S", orientacion: "vertical", x: 102, y: 2 },
      { tamano: "S", orientacion: "vertical", x: 102, y: 48 },
    ],
  },
  {
    id: "pieza-y-par",
    nombre: "Pieza y par",
    ideal: "Pared junto a ventana, esquina de sala",
    piezas: [
      { tamano: "XXL", orientacion: "vertical", x: 0, y: 0 },
      { tamano: "S", orientacion: "vertical", x: 76, y: 7 },
      { tamano: "S", orientacion: "vertical", x: 76, y: 53 },
    ],
  },
  {
    id: "galeria-mixta-7",
    nombre: "Galería mixta 7",
    ideal: "Escalera, pared grande sin muebles",
    piezas: [
      { tamano: "S", orientacion: "vertical", x: 0, y: 10 },
      { tamano: "C30", orientacion: "vertical", x: 0, y: 56 },
      { tamano: "L", orientacion: "vertical", x: 36, y: 0 },
      { tamano: "XS", orientacion: "vertical", x: 36, y: 76 },
      { tamano: "XS", orientacion: "vertical", x: 62, y: 76 },
      { tamano: "S", orientacion: "horizontal", x: 92, y: 12 },
      { tamano: "C30", orientacion: "vertical", x: 92, y: 48 },
    ],
  },
];

export function medidaComposicion(c: Composicion) {
  let ancho = 0, alto = 0;
  for (const p of c.piezas) {
    const m = medidas(p.tamano, p.orientacion);
    ancho = Math.max(ancho, p.x + m.ancho);
    alto = Math.max(alto, p.y + m.alto);
  }
  return { ancho, alto };
}

export function precioComposicion(c: Composicion, acabado: Acabado = "lienzo"): number | null {
  let suma = 0;
  for (const p of c.piezas) {
    const pr = precio(p.tamano, acabado);
    if (pr === null) return null;
    suma += pr;
  }
  return precioConDescuento(suma);
}

/** Precio de un set: 10% de descuento, redondeado a un precio terminado en 90 */
export function precioConDescuento(suma: number): number {
  if (suma <= 0) return 0;
  return Math.max(Math.round((suma * (1 - DESCUENTO_COMPOSICION)) / 100) * 100 - 10, 0);
}

/** Descuento total de varias piezas agrupadas por set (las que no tienen grupo no llevan descuento) */
export function descuentoPorGrupos(piezas: { grupo?: string; precio: number }[]): number {
  const sumas = new Map<string, number>();
  for (const p of piezas) if (p.grupo) sumas.set(p.grupo, (sumas.get(p.grupo) ?? 0) + p.precio);
  let d = 0;
  for (const s of sumas.values()) d += s - precioConDescuento(s);
  return d;
}
