"use client";
import { useEffect, useState } from "react";
export default function LoadingOverlay() {
  const [gone, setGone] = useState(false);
  const [fade, setFade] = useState(false);
  useEffect(() => {
    const onMsg = (e) => { if (e.data === "loading-done") { setFade(true); setTimeout(() => setGone(true), 700); } };
    window.addEventListener("message", onMsg);
    const safety = setTimeout(() => { setFade(true); setTimeout(() => setGone(true), 700); }, 8000);
    return () => { window.removeEventListener("message", onMsg); clearTimeout(safety); };
  }, []);
  if (gone) return null;
  return (
    <iframe src="/loading.html" title="Loading" style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, zIndex: 9999, background: "#000", opacity: fade ? 0 : 1, transition: "opacity 0.7s ease", pointerEvents: fade ? "none" : "auto" }} />
  );
}
