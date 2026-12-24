"use client";

import { useEffect } from "react";
import "aos/dist/aos.css";

export default function AOSWrapper({ children }) {
  useEffect(() => {
    let cancelled = false;
    // Load AOS after first paint so it doesn't block initial rendering.
    import("aos").then(({ default: AOS }) => {
      if (cancelled) return;
      AOS.init({
        duration: 1000,
        once: false,
        offset: 100,
        mirror: true,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return <>{children}</>;
}
