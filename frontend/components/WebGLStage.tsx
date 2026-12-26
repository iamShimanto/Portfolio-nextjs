"use client";

import { useEffect, useRef } from "react";
import { PortfolioScene } from "@/lib/scene";

type Props = {
  reducedMotion: boolean;
  onReady: () => void;
  onFail: () => void;
};

export function WebGLStage({ reducedMotion, onReady, onFail }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let scene: PortfolioScene | null = null;
    let cancelled = false;
    // Start the (unchanged) scene after first paint so parsing/init does not
    // block the initial render; the preloader covers this brief moment.
    const start = () => {
      if (cancelled) return;
      try {
        scene = new PortfolioScene(canvas, { reducedMotion, onReady });
        scene.start();
      } catch {
        onFail();
      }
    };
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idleId = hasIdle
      ? window.requestIdleCallback(start, { timeout: 1200 })
      : window.setTimeout(start, 50);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      scene?.dispose();
    };
  }, [reducedMotion, onReady, onFail]);

  return <canvas ref={canvasRef} className="webgl-canvas" aria-hidden="true" />;
}
