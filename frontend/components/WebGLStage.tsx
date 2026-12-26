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
    try {
      scene = new PortfolioScene(canvas, { reducedMotion, onReady });
      scene.start();
    } catch {
      onFail();
    }

    return () => {
      scene?.dispose();
    };
  }, [reducedMotion, onReady, onFail]);

  return <canvas ref={canvasRef} className="webgl-canvas" aria-hidden="true" />;
}
