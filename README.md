# Home Art

Tienda de cuadros con visualizador de pared a escala real. Hecha con Next.js 16, React 19 y TypeScript.

## Cómo correrlo

Necesitas [Node.js 20 o más nuevo](https://nodejs.org).

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Para probar la cámara desde tu celular, publícalo (por ejemplo en Vercel), porque los navegadores solo abren la cámara en sitios con https.

## Qué incluye (paso 2 del plan)

| Página | Qué hace |
| --- | --- |
| `/` | Inicio con cómo funciona y composiciones destacadas |
| `/catalogo` | Las obras del catálogo |
| `/obra/[id]` | Configurador: tamaño, orientación, acabado, color de marco y precio |
| `/composiciones` | Los 8 sets prediseñados con medidas y precio |
| `/visualizador` | Guía de foto con nivel, calibración de escala y editor de pared |
| `/carrito` | Carrito con descuento de set y envío |
| `/pago` | Pendiente: aquí se conecta Mercado Pago / Stripe (paso 3) |

## Cómo funciona la escala real

1. **Guía de foto** (`src/app/visualizador/PasoGuia.tsx`): pide pegar una hoja carta en la pared, pararse a 2.5 m, celular horizontal y lente 1×. Abre la cámara con un nivel que se pone verde cuando el celular está derecho.
2. **Calibración** (`PasoCalibrar.tsx`): el cliente arrastra 4 puntos a las esquinas de la hoja (con lupa). Con eso se calcula una homografía foto → pared en centímetros, que además corrige la perspectiva. Alternativa: trazar una línea sobre algo medido y escribir los cm. Se muestra una regla de 1 m para confirmar.
3. **Editor** (`PasoDisenar.tsx`): cada cuadro vive en coordenadas de la pared (cm) y se dibuja con un `matrix3d` de CSS, así que respeta tamaño y perspectiva. Las composiciones se mueven en bloque.

La matemática está en `src/lib/escala.ts` y el catálogo (tamaños, precios, composiciones) en `src/lib/catalogo.ts`.

## Cambiar las obras

Las 12 obras actuales son abstractas de ejemplo (`npm run obras` las regenera). Reemplaza los archivos de `public/obras/` y edita la lista `OBRAS` en `src/lib/catalogo.ts`.

## Siguientes pasos

- Paso 3: pagos (tarjeta, OXXO, Mercado Pago), registro de pedidos y panel de administración con base de datos.
- Paso 4: dominio, publicación y páginas legales.
