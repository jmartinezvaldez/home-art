// Matemáticas de la escala real.
// Una homografía H (3x3) convierte coordenadas de la foto (px) a coordenadas
// del plano de la pared (cm). Con ella se corrige la perspectiva cuando la
// foto no quedó perfectamente de frente.

export type Punto = { x: number; y: number };
/** Matriz 3x3 en orden por filas */
export type Matriz = number[];

/** Resuelve A·x = b por eliminación gaussiana con pivoteo parcial */
function resolver(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((fila, i) => [...fila, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) < 1e-12) throw new Error("Puntos inválidos: no forman un cuadrilátero");
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((fila, i) => fila[n] / fila[i]);
}

/** Homografía que lleva los 4 puntos `de` a los 4 puntos `a` */
export function homografia(de: Punto[], a: Punto[]): Matriz {
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = de[i];
    const { x: u, y: v } = a[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const h = resolver(A, b);
  return [...h, 1];
}

export function aplicar(H: Matriz, p: Punto): Punto {
  const w = H[6] * p.x + H[7] * p.y + H[8];
  return { x: (H[0] * p.x + H[1] * p.y + H[2]) / w, y: (H[3] * p.x + H[4] * p.y + H[5]) / w };
}

export function multiplicar(A: Matriz, B: Matriz): Matriz {
  const R = new Array(9).fill(0);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) R[i * 3 + j] += A[i * 3 + k] * B[k * 3 + j];
  return R;
}

export function inversa(m: Matriz): Matriz {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-12) throw new Error("Matriz no invertible");
  return [
    A / det, -(b * i - c * h) / det, (b * f - c * e) / det,
    B / det, (a * i - c * g) / det, -(a * f - c * d) / det,
    C / det, -(a * h - b * g) / det, (a * e - b * d) / det,
  ];
}

export const escalar = (sx: number, sy = sx): Matriz => [sx, 0, 0, 0, sy, 0, 0, 0, 1];
export const trasladar = (tx: number, ty: number): Matriz => [1, 0, tx, 0, 1, ty, 0, 0, 1];

/** Convierte una homografía 2D en un `matrix3d` de CSS (con transform-origin 0 0) */
export function aMatrix3d(m: Matriz): string {
  const [a, b, c, d, e, f, g, h, i] = m;
  return `matrix3d(${[a, d, 0, g, b, e, 0, h, 0, 0, 1, 0, c, f, 0, i].join(",")})`;
}

export const HOJA_CARTA = { ancho: 21.6, alto: 27.9 };

/**
 * Calibración con hoja carta: el cliente marca las 4 esquinas en la foto
 * (sup-izq, sup-der, inf-der, inf-izq). Devuelve H foto(px) → pared(cm).
 * El origen de la pared queda en la esquina superior izquierda de la hoja.
 */
export function calibrarConHoja(puntos: Punto[], horizontal = false): Matriz {
  const esquinas = ordenarEsquinas(puntos);
  const w = horizontal ? HOJA_CARTA.alto : HOJA_CARTA.ancho;
  const h = horizontal ? HOJA_CARTA.ancho : HOJA_CARTA.alto;
  return homografia(esquinas, [
    { x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h },
  ]);
}

/** Ordena 4 puntos como sup-izq, sup-der, inf-der, inf-izq (sin importar cómo los marcó el cliente) */
export function ordenarEsquinas(p: Punto[]): Punto[] {
  const cx = p.reduce((s, q) => s + q.x, 0) / 4;
  const cy = p.reduce((s, q) => s + q.y, 0) / 4;
  const orden = [...p].sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  let ini = 0;
  orden.forEach((q, i) => { if (q.x + q.y < orden[ini].x + orden[ini].y) ini = i; });
  return [...orden.slice(ini), ...orden.slice(0, ini)];
}

/**
 * Calibración con una medida: el cliente traza una línea sobre algo que midió.
 * Sin corrección de perspectiva; asume foto de frente.
 */
export function calibrarConLinea(p1: Punto, p2: Punto, cm: number): Matriz {
  const px = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  if (px < 5 || cm <= 0) throw new Error("Medida inválida");
  return escalar(cm / px);
}

export const distancia = (a: Punto, b: Punto) => Math.hypot(b.x - a.x, b.y - a.y);
