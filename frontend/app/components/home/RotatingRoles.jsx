"use client";

import { useEffect, useState } from "react";

// Rotating headline roles — replaces the old jQuery text-type script.
export default function RotatingRoles({ roles }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (roles.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % roles.length),
      2500
    );
    return () => clearInterval(id);
  }, [roles.length]);

  return (
    <span className="cd-words-wrapper text-2xl tracking-tighter sm:tracking-normal sm:text-5xl md:text-6xl">
      {roles.map((role, i) => (
        <b
          key={i}
          aria-hidden={i !== index}
          className={i === index ? "is-visible" : "is-hidden"}
        >
          {role.endsWith(".") ? role : `${role}.`}
        </b>
      ))}
    </span>
  );
}
