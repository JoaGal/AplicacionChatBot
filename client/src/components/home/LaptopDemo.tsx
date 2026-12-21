"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

const VIDEO_SRC = "/demo/demo.mp4";
const POSTER_SRC = "/demo/poster.jpg";
const DEFAULT_CAPTION = "Así funciona: de un repositorio a issues clasificados en segundos.";

// Subtítulos sincronizados con el video (segundo en que empieza cada uno).
// Si se vuelve a grabar el video, hay que ajustar estos tiempos.
const CAPTIONS = [
  { start: 0, text: "Entrás a GitHub Assistance y elegís un repositorio público." },
  { start: 2.9, text: "Escribís el repositorio, por ejemplo facebook/react." },
  { start: 4.9, text: "Tocás Analizar." },
  { start: 6.5, text: "El asistente consulta la API de GitHub y muestra el estado del repositorio." },
  { start: 8.8, text: "Trae los issues abiertos, los clasifica con IA y valida el resultado." },
  { start: 10.8, text: "Cada issue queda con su tipo, prioridad, área y enlace a GitHub." },
  { start: 13.2, text: "También explica por qué un issue es de prioridad alta." },
  { start: 16.2, text: "El panel de debug muestra qué tools usó la IA y cuántos tokens consumió." },
  { start: 18.9, text: "Podés seguir preguntando en lenguaje natural." },
  { start: 22.4, text: "Y cambiar entre tema claro y oscuro cuando quieras." },
];

const captionAt = (seconds: number) => CAPTIONS.findLast((c) => c.start <= seconds)?.text ?? DEFAULT_CAPTION;

// Notebook dibujada con CSS: la pantalla mantiene 16:10 y todo escala con el ancho
export function LaptopDemo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrubbingRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [caption, setCaption] = useState(DEFAULT_CAPTION);

  // Al arrastrar la barra de progreso, el navegador pausa el video y enseguida empieza a buscar (seeking).
  // Esa pausa no es del usuario: no se muestra el botón de play y al soltar se sigue reproduciendo.
  function handleSeeking() {
    const video = videoRef.current;
    if (!video || !playing || !video.paused || scrubbingRef.current) return;
    scrubbingRef.current = true;
    window.addEventListener(
      "pointerup",
      () => {
        scrubbingRef.current = false;
        video.play();
      },
      { once: true },
    );
  }

  function handlePause() {
    // Se espera un instante para saber si la pausa vino de arrastrar la barra
    setTimeout(() => {
      if (videoRef.current?.paused && !scrubbingRef.current) setPlaying(false);
    }, 100);
  }

  return (
    <figure className="mx-auto w-full max-w-3xl px-[4%]">
      <div className="rounded-t-[4%_6%] border border-line bg-[#141416] p-[2.2%] pb-[3%] shadow-2xl shadow-black/20 ring-1 ring-black/5">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-bg">
          <video
            ref={videoRef}
            src={VIDEO_SRC}
            poster={POSTER_SRC}
            controls={playing}
            playsInline
            muted
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={handlePause}
            onSeeking={handleSeeking}
            onTimeUpdate={(e) => setCaption(captionAt(e.currentTarget.currentTime))}
            onEnded={() => {
              setPlaying(false);
              setCaption(DEFAULT_CAPTION);
            }}
            aria-label="Demostración: se ingresa un repositorio y el asistente clasifica sus issues"
            className="size-full object-cover object-top"
          />

          {/* Hasta que el usuario lo elija, el video no se descarga ni se reproduce */}
          {!playing && (
            <button
              type="button"
              onClick={() => videoRef.current?.play()}
              aria-label="Reproducir video de demostración"
              className="group absolute inset-0 flex cursor-pointer items-center justify-center bg-black/20 backdrop-blur-[3px] transition-colors hover:bg-black/10"
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-lg transition-transform group-hover:scale-105 md:size-16">
                <Play className="ml-1 size-6 fill-current md:size-7" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>
      </div>
      {/* Base de la notebook: recta, un poco más ancha que la pantalla, con la muesca al centro */}
      <div className="relative -mx-[6%] h-[clamp(9px,1.6vw,14px)] rounded-t-[2px] rounded-b-[clamp(6px,1.2vw,12px)] bg-gradient-to-b from-[#e7e7ea] to-[#c9c9ce] shadow-[0_10px_18px_-10px_rgba(0,0,0,0.45)]">
        <div className="absolute left-1/2 top-0 h-[45%] w-[15%] -translate-x-1/2 rounded-b-[6px] bg-gradient-to-b from-[#b9b9bf] to-[#cfcfd4]" />
      </div>
      {/* min-h reserva dos líneas para que el contenido de abajo no salte al cambiar el texto */}
      <figcaption aria-live="polite" className="mx-auto mt-4 min-h-10 max-w-xl text-balance text-center text-[13px] text-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
