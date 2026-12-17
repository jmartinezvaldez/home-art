import { notFound } from "next/navigation";
import { OBRAS } from "@/lib/catalogo";
import { ConfiguradorObra } from "./ConfiguradorObra";

export function generateStaticParams() {
  return OBRAS.map((o) => ({ id: o.id }));
}

export default async function PaginaObra({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = OBRAS.find((x) => x.id === id);
  if (!o) notFound();
  return <ConfiguradorObra obraId={o.id} />;
}
