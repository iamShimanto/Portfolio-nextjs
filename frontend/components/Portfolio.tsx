"use client";

import type Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { SoundEngine } from "@/lib/audio";

// Three.js scene loads in its own chunk after first paint; animation unchanged.
const WebGLStage = dynamic(
  () => import("@/components/WebGLStage").then((m) => m.WebGLStage),
  { ssr: false },
);
import {
  education,
  experience,
  owner,
  projects,
  sections,
  skills,
  type Project,
} from "@/lib/content";
import {
  defaultPalette,
  setEnergy,
  setMorph,
  setMorphOverride,
  setPalette,
  setPointer,
  setReduced,
  setScroll,
} from "@/lib/scene-bridge";

// GSAP + ScrollTrigger + Lenis load in their own chunk after first paint so
// parsing them does not block hydration; animation values are unchanged.
type MotionLibs = {
  gsap: typeof import("gsap").default;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  Lenis: typeof import("lenis").default;
};

let motionPromise: Promise<MotionLibs> | null = null;
function loadMotion(): Promise<MotionLibs> {
  motionPromise ??= Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("lenis"),
  ]).then(([gsapModule, scrollModule, lenisModule]) => {
    const gsap = gsapModule.default;
    gsap.registerPlugin(scrollModule.ScrollTrigger);
    return { gsap, ScrollTrigger: scrollModule.ScrollTrigger, Lenis: lenisModule.default };
  });
  return motionPromise;
}

const skillPalettes: Record<string, [string, string, string]> = {
  nodejs: ["#8fd18a", "#e8a45c", "#f4efe6"],
  typescript: ["#6ea8ff", "#7edcd4", "#f4efe6"],
  react: ["#7edcd4", "#8ec5ff", "#f4efe6"],
  nextjs: ["#f4efe6", "#7edcd4", "#e8a45c"],
  go: ["#6ad0e8", "#7edcd4", "#f4efe6"],
  python: ["#f0c27a", "#6ea8ff", "#f4efe6"],
  postgres: ["#7aa2ff", "#e8a45c", "#f4efe6"],
  express: ["#d7f28a", "#7edcd4", "#f4efe6"],
  mongodb: ["#8fd18a", "#7edcd4", "#f4efe6"],
  redis: ["#ff8a5b", "#f0c27a", "#f4efe6"],
  bullmq: ["#f0a3b5", "#e8a45c", "#f4efe6"],
  websocket: ["#c9a6ff", "#7edcd4", "#f4efe6"],
  elasticsearch: ["#f0c27a", "#7edcd4", "#f4efe6"],
  aws: ["#f0b35a", "#6ea8ff", "#f4efe6"],
  devops: ["#8ec5ff", "#e8a45c", "#f4efe6"],
  seo: ["#d7f28a", "#6ea8ff", "#f4efe6"],
  docker: ["#6ea8ff", "#8fd18a", "#f4efe6"],
  three: ["#e8a45c", "#f0a3b5", "#f4efe6"],
  gsap: ["#d7f28a", "#e8a45c", "#f4efe6"],
};

function morphForSection(id: string) {
  if (id === "about") return 1;
  if (id === "skills") return 2;
  if (id === "work") return 3;
  if (id === "contact") return 4;
  return 0;
}

export function Portfolio() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const lastSection = useRef("hero");
  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [soundsOn, setSoundsOn] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  // HUD progress updates the DOM node directly: a state update here would
  // re-render the whole tree on every scroll frame and make scrolling laggy.
  const setProgress = useCallback((value: number) => {
    if (progressRef.current) {
      progressRef.current.textContent = `${Math.round(value * 100)}%`;
    }
  }, []);

  const [section, setSection] = useState("Intro");
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [closing, setClosing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Keeps the drawer mounted until its slide-out animation ends.
  const closeProject = useCallback(() => {
    if (reducedMotion) setActiveProject(null);
    else setClosing(true);
  }, [reducedMotion]);

  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => {
    setWebglFailed(true);
    setReady(true);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(media.matches);
      setReduced(media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    const fallback = window.setTimeout(() => setReady(true), 2400);
    return () => {
      media.removeEventListener("change", sync);
      window.clearTimeout(fallback);
      soundRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1),
      );
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => window.removeEventListener("pointermove", onPointer);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const next = max > 0 ? window.scrollY / max : 0;
        setScroll(next, 0);
        setProgress(next);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;
    void loadMotion().then(({ gsap, ScrollTrigger, Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", (instance) => {
        ScrollTrigger.update();
        const max = instance.limit || 1;
        const next = max > 0 ? instance.scroll / max : 0;
        setScroll(next, instance.velocity / 40);
        setProgress(next);
      });

      const update = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(update);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        gsap.ticker.remove(update);
        lenis.destroy();
        lenisRef.current = null;
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reducedMotion, setProgress]);

  useEffect(() => {
    if (activeProject) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [activeProject]);

  useEffect(() => {
    if (!activeProject) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProject();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeProject, closeProject]);

  function enterSection(id: string, label: string) {
    setSection(label);
    setMorph(morphForSection(id));
    setMorphOverride(null);
    if (lastSection.current !== id) {
      lastSection.current = id;
      soundRef.current?.whoosh();
    }
  }

  useEffect(() => {
    let cancelled = false;
    let ctx: ReturnType<MotionLibs["gsap"]["context"]> | null = null;
    const batchTimers: number[] = [];
    void loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !rootRef.current) return;
      ctx = gsap.context(() => {
        const root = rootRef.current;
        if (!root) return;

        // Content slides in from the side its section sits on; narrow screens rise instead.
        const wide = window.matchMedia("(min-width: 1100px)").matches;
        const revealNode = (node: HTMLElement, delay = 0) => {
          const fromRight = node.closest("#about, #work") !== null;
          const isHeading = node.tagName === "H2";
          const distance = isHeading ? 110 : 70;
          gsap.fromTo(
            node,
            {
              x: reducedMotion || !wide ? 0 : fromRight ? distance : -distance,
              y: reducedMotion || wide ? 0 : 36,
              opacity: reducedMotion ? 1 : 0,
            },
            {
              x: 0,
              y: 0,
              opacity: 1,
              delay: reducedMotion ? 0 : delay,
              duration: reducedMotion ? 0 : isHeading ? 1.2 : 0.9,
              ease: "power3.out",
                    force3D: true,
              scrollTrigger: {
                trigger: node,
                start: "top 86%",
                toggleActions: "play none none reverse",
              },
            },
          );
        };

        // Create reveal triggers in small batches across frames: creating
        // ~50 ScrollTriggers in one task forced a long style/layout block.
        // Same tweens, same values — only creation is spread out, under the
        // preloader.
        const revealNodes = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        const skillNodes = gsap.utils.toArray<HTMLElement>(".skill-grid > li");
        const jobs: Array<() => void> = [
          ...revealNodes.map((node) => () => revealNode(node)),
          ...skillNodes.map(
            (node, index) => () => revealNode(node, wide ? (index % 3) * 0.1 : 0),
          ),
        ];
        const batchSize = 8;
        for (let i = 0; i < jobs.length; i += batchSize) {
          const batch = jobs.slice(i, i + batchSize);
          if (i === 0) batch.forEach((job) => job());
          else {
            const timer = window.setTimeout(() => {
              ctx?.add(() => batch.forEach((job) => job()));
            }, (i / batchSize) * 16);
            batchTimers.push(timer);
          }
        }

        sections.forEach((item) => {
          ScrollTrigger.create({
            trigger: `#${item.id}`,
            start: "top 55%",
            end: "bottom 45%",
            onEnter: () => enterSection(item.id, item.label),
            onEnterBack: () => enterSection(item.id, item.label),
          });
        });

        const hero = root.querySelector(".hero-copy");
        if (hero && !reducedMotion) {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: "#hero",
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            })
            .fromTo(".hero-kicker", { y: 10 }, { y: 0, force3D: true })
            .fromTo(".hero-name", { y: 18 }, { y: 0, force3D: true }, 0)
            .fromTo(".hero-place", { y: 16 }, { y: 0, force3D: true }, 0.12)
            .fromTo(".hero-bio", { y: 16 }, { y: 0, force3D: true }, 0.24);
        }
      }, rootRef);
    });
    return () => {
      cancelled = true;
      batchTimers.forEach((timer) => window.clearTimeout(timer));
      ctx?.revert();
    };
    // Animations are created once (not re-created when the preloader
    // finishes): re-creating every ScrollTrigger forced a full re-measure.
  }, [reducedMotion]);

  async function toggleSounds() {
    // Audio engine chunk loads only when the visitor enables sounds.
    if (!soundRef.current) {
      const { SoundEngine } = await import("@/lib/audio");
      soundRef.current = new SoundEngine();
    }
    const engine = soundRef.current;
    if (engine.isEnabled) {
      engine.disable();
      setSoundsOn(false);
      return;
    }
    await engine.enable();
    setSoundsOn(true);
  }

  function hoverSkill(id: string | null) {
    setActiveSkill(id);
    if (!id) {
      setPalette(defaultPalette);
      setEnergy(0.18);
      return;
    }
    setPalette(skillPalettes[id] ?? defaultPalette);
    setEnergy(0.72);
    soundRef.current?.tick();
  }

  function hoverProject(project: Project | null) {
    if (!project) {
      setPalette(defaultPalette);
      setEnergy(0.2);
      setMorphOverride(null);
      return;
    }
    setPalette(project.palette);
    setEnergy(0.85);
    setMorphOverride(3.2);
    soundRef.current?.tick();
  }

  function openProject(project: Project) {
    soundRef.current?.click();
    setClosing(false);
    setActiveProject(project);
    setPalette(project.palette);
    setEnergy(0.9);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(owner.email);
      setCopied(true);
      soundRef.current?.click();
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div ref={rootRef} className="site">
      <a className="skip" href="#about">
        Skip to content
      </a>

      <WebGLStage reducedMotion={reducedMotion} onReady={onReady} onFail={onFail} />
      {webglFailed ? <div className="webgl-fallback" aria-hidden="true" /> : null}

      <div className={`preloader ${ready ? "is-done" : ""}`} aria-hidden={ready}>
        <p className="preloader-mark">{owner.shortName}</p>
        <span className="preloader-line" />
      </div>

      <header className="topbar">
        <a className="brand" href="#hero" onMouseEnter={() => soundRef.current?.tick()}>
          <span className="brand-mark" aria-hidden="true" />
          {owner.shortName}
        </a>
        <div className="topbar-actions">
          <button
            className={`sound-toggle ${soundsOn ? "is-on" : ""}`}
            type="button"
            aria-pressed={soundsOn}
            onClick={() => void toggleSounds()}
          >
            <span className="eq" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="sound-label">{soundsOn ? "Sounds on" : "Enable sounds"}</span>
          </button>
          <a
            className="touch-link"
            href="#contact"
            onMouseEnter={() => soundRef.current?.tick()}
            onClick={(event) => {
              soundRef.current?.click();
              // Without Lenis (reduced motion) the plain anchor jump takes over.
              if (!lenisRef.current) return;
              event.preventDefault();
              lenisRef.current.scrollTo("#contact", { duration: 1.6 });
            }}
          >
            Get in touch
          </a>
        </div>
      </header>

      <div className="hud" aria-live="polite">
        <span ref={progressRef}>0%</span>
        <span>{section}</span>
      </div>

      <main>
        <section id="hero" className="hero">
          <div className="hero-pin">
            <div className="hero-copy">
              <p className="hero-kicker eyebrow">{owner.role}</p>
              <h1 className="hero-name">{owner.name}</h1>
              <p className="hero-place">{owner.location}</p>
              <p className="hero-bio">{owner.tagline}</p>
            </div>
            <p className="scroll-cue">Scroll to enter</p>
          </div>
        </section>

        <section id="about" className="panel">
          <p className="eyebrow" data-reveal>
            About
          </p>
          <h2 data-reveal>From Bangladesh, building for the open web.</h2>
          <div className="about-grid">
            <p data-reveal>{owner.about}</p>
            <p data-reveal>
              The personal site is{" "}
              <a href={owner.website} target="_blank" rel="noreferrer">
                {owner.websiteLabel}
              </a>
              .
            </p>
          </div>
        </section>

        <section id="skills" className="panel">
          <p className="eyebrow" data-reveal>
            Skills
          </p>
          <h2 data-reveal>A working stack, not a slogan.</h2>
          <p className="lede" data-reveal>
            Hover a skill to shift the field. Each one is part of the daily toolkit.
          </p>
          <ul className="skill-grid">
            {skills.map((skill) => (
              <li key={skill.id}>
                <button
                  type="button"
                  className={`skill ${activeSkill === skill.id ? "is-active" : ""}`}
                  onMouseEnter={() => hoverSkill(skill.id)}
                  onFocus={() => hoverSkill(skill.id)}
                  onMouseLeave={() => hoverSkill(null)}
                  onBlur={() => hoverSkill(null)}
                  onClick={() => hoverSkill(skill.id)}
                >
                  <span>{skill.label}</span>
                  <small>{skill.note}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="work" className="panel work">
          <p className="eyebrow" data-reveal>
            Selected work
          </p>
          <h2 data-reveal>Projects with a public trail.</h2>
          <div className="project-list">
            {projects.map((project) => (
              <button
                key={project.id}
                type="button"
                className="project-row"
                data-reveal
                onMouseEnter={() => hoverProject(project)}
                onFocus={() => hoverProject(project)}
                onMouseLeave={() => hoverProject(null)}
                onBlur={() => hoverProject(null)}
                onClick={() => openProject(project)}
              >
                <span className="project-index">{project.index}</span>
                <span className="project-main">
                  <strong>{project.name}</strong>
                  <em>{project.kicker}</em>
                </span>
                <span className="project-summary">{project.summary}</span>
                <span className="project-stack">{project.stack.join(" · ")}</span>
              </button>
            ))}
          </div>
        </section>

        <section id="contact" className="panel contact">
          <p className="eyebrow" data-reveal>
            Contact
          </p>
          <h2 data-reveal>Have a product that needs to feel inevitable?</h2>
          <p className="lede" data-reveal>
            Write to {owner.email}. The inbox is the fastest path.
          </p>
          <div className="contact-actions" data-reveal>
            <button type="button" className="primary-btn" onClick={() => void copyEmail()}>
              {copied ? "Email copied" : "Copy email"}
            </button>
            <a
              className="ghost-btn"
              href={`mailto:${owner.email}`}
              onClick={() => soundRef.current?.click()}
            >
              Send a note
            </a>
            <a
              className="ghost-btn"
              href={owner.github}
              target="_blank"
              rel="noreferrer"
              onClick={() => soundRef.current?.click()}
            >
              GitHub {owner.githubHandle}
            </a>
            <a
              className="ghost-btn"
              href={owner.linkedin}
              target="_blank"
              rel="noreferrer"
              onClick={() => soundRef.current?.click()}
            >
              LinkedIn
            </a>
            <a
              className="ghost-btn"
              href={owner.telegram}
              target="_blank"
              rel="noreferrer"
              onClick={() => soundRef.current?.click()}
            >
              Telegram {owner.telegramHandle}
            </a>
            <a
              className="ghost-btn"
              href={owner.phoneHref}
              onClick={() => soundRef.current?.click()}
            >
              Call {owner.phone}
            </a>
          </div>
          <div className="timeline">
            <h3 className="eyebrow" data-reveal>
              Experience &amp; education
            </h3>
            <ul className="timeline-list">
              {experience.map((job) => (
                <li key={job.id} className="timeline-row" data-reveal>
                  <span className="timeline-period">{job.period}</span>
                  <span className="timeline-main">
                    <strong>{job.role}</strong>
                    <span>{job.company}</span>
                  </span>
                  <span className="timeline-summary">{job.summary}</span>
                </li>
              ))}
              <li className="timeline-row" data-reveal>
                <span className="timeline-period">{education.period}</span>
                <span className="timeline-main">
                  <strong>{education.degree}</strong>
                  <span>{education.school}</span>
                </span>
                <span className="timeline-summary">{education.summary}</span>
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>© 2026 {owner.name}</span>
        <a href={owner.website} target="_blank" rel="noreferrer">
          {owner.websiteLabel}
        </a>
      </footer>

      {activeProject ? (
        <div className={`drawer-root ${closing ? "is-closing" : ""}`} data-lenis-prevent>
          <button
            className="drawer-backdrop"
            type="button"
            aria-label="Close case study"
            onClick={closeProject}
          />
          <aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-title"
            onAnimationEnd={(event) => {
              if (!closing || event.target !== event.currentTarget) return;
              setActiveProject(null);
              setClosing(false);
            }}
          >
            <div className="drawer-top">
              <p className="eyebrow">Case study {activeProject.index}</p>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  soundRef.current?.click();
                  closeProject();
                }}
              >
                Close
              </button>
            </div>
            <h2 id="case-title">{activeProject.name}</h2>
            <p className="drawer-kicker">{activeProject.kicker}</p>
            <p>{activeProject.summary}</p>
            <ul className="tag-row">
              {activeProject.stack.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
              <li>{activeProject.yearNote}</li>
            </ul>
            <div className="drawer-story">
              {activeProject.story.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <h3>Architectural notes</h3>
            <ul className="note-list">
              {activeProject.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="drawer-links">
              {activeProject.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              ))}
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
