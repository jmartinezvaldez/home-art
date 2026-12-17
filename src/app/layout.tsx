import type { Metadata } from "next";
import "./globals.css";
import { ProveedorCarrito } from "@/lib/carrito";
import { Encabezado } from "@/components/Encabezado";

export const metadata: Metadata = {
  title: "Home Art | Cuadros para tu hogar",
  description: "Diseña tu pared con una foto y cuadros a escala real. Envío a todo México.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>
        <ProveedorCarrito>
          <Encabezado />
          <main>{children}</main>
          <footer className="pie">
            <div className="contenedor">© {new Date().getFullYear()} Home Art · Envío a todo México · Precios en MXN con IVA incluido</div>
          </footer>
        </ProveedorCarrito>
      </body>
    </html>
  );
}
