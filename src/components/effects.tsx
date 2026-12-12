"use client";

import { useEffect } from "react";
import { clamp, onVelocity, prefersReducedMotion, startScrollVelocity } from "@/lib/motion";

// Page wide behaviour, kept cheap:
//  - heading ghosts: two aria-hidden copies behind each heading trail the scroll velocity
//    (transform + opacity only, and only for headings on screen)
//  - about: words step in as the paragraph scrolls through the viewport
//  - reveal: elements with [data-reveal] get .in once, via IntersectionObserver
//  - project rows open and close on click or tap
export function Effects() {
  useEffect(() => {
    const reduced = prefersReducedMotion();
    startScrollVelocity();
    const cleanups: (() => void)[] = [];

    // ---------- heading ghosts ----------
    const visibleHeads = new Set<HTMLElement>();
    const headIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) visibleHeads.add(el);
        else visibleHeads.delete(el);
      });
    });
    document.querySelectorAll<HTMLElement>("[data-ghost]").forEach((el) => headIO.observe(el));
    let ghostsOn = false;
    if (!reduced) {
      cleanups.push(
        onVelocity((v) => {
          const s = clamp(v, -40, 40);
          const on = Math.abs(s) > 0.3;
          if (!on && !ghostsOn) return;
          ghostsOn = on;
          visibleHeads.forEach((h) => {
            const gs = h.querySelectorAll<HTMLElement>(".ghost");
            gs.forEach((g, i) => {
              const n = i + 1;
              g.style.transform = on ? `translate3d(0, ${-s * n * 1.6}px, 0)` : "";
              g.style.opacity = on ? String(clamp(Math.abs(s) / 8, 0, 1) * (0.5 - i * 0.18)) : "0";
            });
          });
        })
      );
    }
    cleanups.push(() => headIO.disconnect());

    // ---------- about words ----------
    const bio = document.querySelector<HTMLElement>("[data-steps]");
    if (bio) {
      const words = Array.from(bio.querySelectorAll<HTMLElement>(".w"));
      let shown = -1;
      let pending = false;
      const update = () => {
        pending = false;
        const r = bio.getBoundingClientRect();
        const vh = window.innerHeight;
        // from the top reaching 82% of the viewport to the bottom reaching 50%
        const start = vh * 0.82, end = vh * 0.5;
        const p = clamp((start - r.top) / (start - end + r.height), 0, 1);
        const n = reduced ? words.length : Math.round(p * words.length);
        if (n === shown) return;
        words.forEach((w, i) => w.classList.toggle("on", i < n));
        shown = n;
      };
      const onScroll = () => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(update);
      };
      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      cleanups.push(() => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      });
    }

    // ---------- one shot reveals ----------
    const revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            revealIO.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => revealIO.observe(el));
    cleanups.push(() => revealIO.disconnect());

    // ---------- project rows ----------
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-toggle]");
      if (!btn) return;
      const row = btn.closest(".proj");
      if (!row) return;
      const open = !row.classList.contains("open");
      row.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    document.addEventListener("click", onClick);
    cleanups.push(() => document.removeEventListener("click", onClick));

    return () => cleanups.forEach((c) => c());
  }, []);

  return null;
}
