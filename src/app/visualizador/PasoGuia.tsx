"use client";
import { useEffect, useRef, useState } from "react";
import type { Foto } from "./Visualizador";

type DOEConPermiso = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

/** Lee la inclinación del celular para que la foto quede de frente a la pared */
function useNivel(activo: boolean) {
  const [inc, setInc] = useState<{ cabeceo: number; giro: number } | null>(null);
  useEffect(() => {
    if (!activo) return;
    const h = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      const ang = (screen.orientation?.angle ?? 0) % 180;
      // vertical (retrato): beta≈90 de frente; horizontal (paisaje): |gamma|≈90 de frente
      const cabeceo = ang === 0 ? e.beta - 90 : Math.abs(e.gamma) - 90;
      const giro = ang === 0 ? e.gamma : e.beta;
      setInc({ cabeceo, giro });
    };
    window.addEventListener("deviceorientation", h);
    return () => window.removeEventListener("deviceorientation", h);
  }, [activo]);
  return inc;
}

export function PasoGuia({ onFoto }: { onFoto: (f: Foto) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [camara, setCamara] = useState(false);
  const [error, setError] = useState("");
  const nivel = useNivel(camara);
  const derecho = nivel && Math.abs(nivel.cabeceo) < 4 && Math.abs(nivel.giro) < 3;

  async function abrirCamara() {
    setError("");
    try {
      const DOE = DeviceOrientationEvent as DOEConPermiso;
      if (typeof DOE?.requestPermission === "function") await DOE.requestPermission().catch(() => {});
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 3840 }, height: { ideal: 2160 } },
        audio: false,
      });
      setCamara(true);
      requestAnimationFrame(() => {
        if (video.current) { video.current.srcObject = s; video.current.play(); }
      });
    } catch {
      setError("No pudimos abrir la cámara. Puedes subir una foto que ya hayas tomado.");
    }
  }

  function detener() {
    const s = video.current?.srcObject as MediaStream | null;
    s?.getTracks().forEach((t) => t.stop());
  }
  useEffect(() => detener, []);

  function capturar() {
    const v = video.current;
    if (!v) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    const url = c.toDataURL("image/jpeg", 0.9);
    detener();
    onFoto({ url, ancho: c.width, alto: c.height });
  }

  function subir(file: File) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => onFoto({ url, ancho: img.naturalWidth, alto: img.naturalHeight });
    img.src = url;
  }

  return (
    <div className="guia">
      <div>
        <h1>Toma la foto de tu pared</h1>
        <p>Para que los cuadros se vean en su tamaño real, sigue estos pasos:</p>
        <ol>
          <li><strong>Pega una hoja tamaño carta</strong> (21.6 × 27.9 cm) en la pared, cerca de donde irán los cuadros. Nos sirve de regla.</li>
          <li><strong>Párate de frente a 2.5 m</strong> de la pared (de 2 a 3 m según su tamaño), en el centro del área.</li>
          <li><strong>Celular en horizontal</strong>, a la altura del pecho (unos 1.40 m) y sin inclinarlo. Espera a que el nivel se ponga verde.</li>
          <li><strong>Lente normal (1×)</strong>: sin zoom, sin gran angular (0.5×) y sin flash.</li>
          <li><strong>Buena luz</strong> y que se vean los muebles cercanos.</li>
        </ol>
        <p className="aviso">¿No tienes hoja? En el siguiente paso también puedes marcar algo que hayas medido, como el ancho de la pared o de un mueble.</p>
      </div>
      <div>
        {camara ? (
          <>
            <div className="camara">
              <video ref={video} playsInline muted />
              <div className="cuadricula-guia" />
              <div className="nivel" style={{
                background: derecho ? "#3ecf6e" : "#ffb020",
                transform: `rotate(${nivel?.giro ?? 0}deg) translateY(${(nivel?.cabeceo ?? 0) * 3}px)`,
              }} />
              <div className="nivel-texto">
                {nivel ? (derecho ? "Derecho: toma la foto" : "Endereza el celular") : "Mantén el celular de frente a la pared"}
              </div>
            </div>
            <button className="boton" style={{ width: "100%", marginTop: 12 }} onClick={capturar}>Tomar foto</button>
          </>
        ) : (
          <div className="resumen" style={{ display: "grid", gap: 12 }}>
            <button className="boton" onClick={abrirCamara}>Abrir cámara con nivel</button>
            <label className="boton sec" style={{ cursor: "pointer" }}>
              Subir una foto
              <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && subir(e.target.files[0])} />
            </label>
            {error && <p className="aviso">{error}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
