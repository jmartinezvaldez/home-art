// Genera obras abstractas de ejemplo (SVG) para el catálogo inicial.
// Reemplázalas por las obras reales en public/obras/ con el mismo nombre.
import { writeFileSync, mkdirSync } from "node:fs";

const paletas = [
  ["#C46A4A", "#E8C9A9", "#2B2B2B", "#F7F4EF"],
  ["#3E5C50", "#A7C4B5", "#E9E2D0", "#1F2A26"],
  ["#1D3557", "#457B9D", "#A8DADC", "#F1FAEE"],
  ["#D4A373", "#FAEDCD", "#CCD5AE", "#6B705C"],
  ["#9B2226", "#EE9B00", "#E9D8A6", "#005F73"],
  ["#5E548E", "#9F86C0", "#E0B1CB", "#231942"],
];

function rnd(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function obra(i) {
  const r = rnd(i * 7919 + 13);
  const p = paletas[i % paletas.length];
  const W = 600, H = 900;
  let shapes = "";
  const tipo = i % 3;
  for (let k = 0; k < 7; k++) {
    const c = p[Math.floor(r() * p.length)];
    if (tipo === 0) {
      shapes += `<circle cx="${r() * W}" cy="${r() * H}" r="${60 + r() * 220}" fill="${c}" opacity="${0.55 + r() * 0.4}"/>`;
    } else if (tipo === 1) {
      shapes += `<rect x="${r() * W - 100}" y="${r() * H - 100}" width="${120 + r() * 300}" height="${120 + r() * 400}" fill="${c}" opacity="${0.6 + r() * 0.35}"/>`;
    } else {
      const y = r() * H;
      shapes += `<path d="M0 ${y} C ${W * 0.3} ${y - 200 * r()}, ${W * 0.6} ${y + 250 * r()}, ${W} ${y - 80}" stroke="${c}" stroke-width="${30 + r() * 90}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${p[3]}"/>${shapes}</svg>`;
}

mkdirSync("public/obras", { recursive: true });
for (let i = 1; i <= 12; i++) {
  writeFileSync(`public/obras/obra-${String(i).padStart(2, "0")}.svg`, obra(i));
}
console.log("12 obras generadas en public/obras/");
