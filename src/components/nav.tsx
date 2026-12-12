"use client";

import { useEffect, useRef, useState } from "react";

const SECTIONS = ["Work", "About", "Experience", "Contact"] as const;

export function Nav() {
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const clockRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Mumbai clock, written straight to the DOM once a second
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => {
      if (clockRef.current) clockRef.current.textContent = "Mumbai " + f.format(new Date());
    };
    tick();
    const id = window.setInterval(tick, 1000);

    // active section
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id === "hero" ? "" : e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["hero", ...SECTIONS.map((s) => s.toLowerCase())].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(id);
      io.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
  }, [open]);

  return (
    <>
      <nav className="nav" aria-label="Primary">
        <div className="pills">
          {SECTIONS.map((s) => (
            <a key={s} className={`pill ${active === s.toLowerCase() ? "on" : ""}`} href={`#${s.toLowerCase()}`}>
              {s}
            </a>
          ))}
        </div>
        <a className="brand" href="#top" aria-label="Vipul Parmar, back to top">
          <i aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <b key={i} />
            ))}
          </i>
          <span>
            Vipul<small>Parmar</small>
          </span>
        </a>
        <div className="nav-r">
          <span className="clock mono" ref={clockRef} />
          <a className="cta" href="#contact">
            Let&apos;s talk
            <svg width="38" height="10" viewBox="0 0 38 10" aria-hidden="true">
              <path d="M0 5h36M32 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </a>
          <button className="pill menu-btn" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>
      <div id="menu" className={`menu ${open ? "open" : ""}`} hidden={!open}>
        {SECTIONS.map((s, i) => (
          <a key={s} href={`#${s.toLowerCase()}`} onClick={() => setOpen(false)} style={{ transitionDelay: `${i * 40}ms` }}>
            <span className="mono">{String(i + 1).padStart(2, "0")}</span>
            {s}
          </a>
        ))}
      </div>
    </>
  );
}
