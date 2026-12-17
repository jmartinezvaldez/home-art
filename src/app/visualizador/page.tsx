import { Suspense } from "react";
import { Visualizador } from "./Visualizador";

export const metadata = { title: "Diseña tu pared | Home Art" };

export default function Pagina() {
  return (
    <Suspense>
      <Visualizador />
    </Suspense>
  );
}
