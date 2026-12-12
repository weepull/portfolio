"use client";

import { useEffect, useRef } from "react";
import { clamp, onVelocity, prefersReducedMotion, startScrollVelocity } from "@/lib/motion";

// Onion skinned spring letters, drawn on one canvas.
// Each letter is a spring body. Its last positions are drawn as ember ghosts (onion skin)
// and its predicted next positions as outlines. Glyphs are rasterised once into sprites,
// so a frame is only drawImage calls. The loop sleeps when everything is at rest,
// pauses off screen, and runs physics at a fixed 60 Hz so 120 Hz screens feel the same.

type Variant = "hero" | "hello";
type Item = { text: string; font: string; size: number; x: number; base: number; delay: number; whole?: boolean; track?: number };
type Sprite = HTMLCanvasElement;
type Body = {
  main: Sprite; past: Sprite; next: Sprite;
  sw: number; sh: number; size: number;
  hx: number; hy: number; x: number; y: number; vx: number; vy: number; r: number; vr: number;
  hist: Float32Array; head: number; filled: number; delay: number;
};

const PAST = 4, NEXT = 2, GAP = 3, HIST = PAST * GAP + 1;
const STEP = 1000 / 60;

function cssVar(el: Element, name: string) {
  return getComputedStyle(el).getPropertyValue(name).trim();
}

function layout(variant: Variant, W: number, H: number, sans: string, serif: string, m: CanvasRenderingContext2D): Item[] {
  const width = (font: string, text: string) => {
    m.font = font;
    return m.measureText(text).width;
  };
  if (variant === "hero") {
    const narrow = W < 720;
    const track = -0.035;
    const w1 = width(`800 100px ${sans}`, "VIPUL") / 100 + track * 4;
    // vertical zone: below the frame counter, above the dope sheet
    const zoneTop = narrow ? 160 : Math.max(H * 0.13, 90) + 150;
    const zoneBottom = H - (narrow ? 130 : 160);
    const pr = narrow ? 0.36 : 0.27; // Parmar size relative to VIPUL
    const blockPerF = 0.73 + pr * 1.35; // cap height + gap + Parmar with descenders
    const f = Math.min((W * (narrow ? 0.9 : 0.84)) / w1, (zoneBottom - zoneTop) / blockPerF);
    const x0 = (W - w1 * f) / 2;
    const top = zoneTop + Math.max(0, (zoneBottom - zoneTop - f * blockPerF) / 2);
    const base = top + f * 0.73;
    const ps = f * pr;
    const pw = width(`italic 400 ${ps}px ${serif}`, "Parmar");
    return [
      { text: "VIPUL", font: `800 ${f}px ${sans}`, size: f, x: x0, base, delay: 0.15, track },
      { text: "Parmar", font: `italic 400 ${ps}px ${serif}`, size: ps, x: x0 + w1 * f - pw, base: base + ps * 1.05, delay: 0.65, whole: true },
    ];
  }
  // "Say hello." on one line, or two lines when the column is narrow
  const wSay = width(`800 100px ${sans}`, "Say") / 100 - 0.06 * 2;
  const wHello = width(`italic 400 100px ${serif}`, "hello.") / 100;
  const stack = W < 640;
  if (stack) {
    const s = Math.min((W * 0.96) / Math.max(wSay, wHello), H * 0.46);
    return [
      { text: "Say", font: `800 ${s}px ${sans}`, size: s, x: 0, base: s * 0.78, delay: 0, track: -0.06 },
      { text: "hello.", font: `italic 400 ${s}px ${serif}`, size: s, x: W * 0.04, base: s * 1.6, delay: 0.2, whole: true },
    ];
  }
  const s = Math.min((W * 0.97) / (wSay + 0.18 + wHello), H * 0.95);
  return [
    { text: "Say", font: `800 ${s}px ${sans}`, size: s, x: 0, base: H * 0.5 + s * 0.36, delay: 0, track: -0.06 },
    { text: "hello.", font: `italic 400 ${s}px ${serif}`, size: s, x: (wSay + 0.18) * s, base: H * 0.5 + s * 0.36, delay: 0.2, whole: true },
  ];
}

function sprite(text: string, font: string, fill: string | null, stroke: string | null, scale: number) {
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  g.font = font;
  const mt = g.measureText(text);
  const pad = 6;
  const left = Math.ceil(mt.actualBoundingBoxLeft) + pad;
  const w = Math.ceil(mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight) + pad * 2;
  const asc = Math.ceil(mt.actualBoundingBoxAscent) + pad;
  const h = Math.ceil(mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent) + pad * 2;
  c.width = Math.ceil(w * scale);
  c.height = Math.ceil(h * scale);
  g.scale(scale, scale);
  g.font = font;
  g.textBaseline = "alphabetic";
  if (fill) {
    g.fillStyle = fill;
    g.fillText(text, left, asc);
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.3;
    g.strokeText(text, left, asc);
  }
  return { c, w, h, left, asc };
}

export function Onion({ variant, className }: { variant: Variant; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const velRef = useRef<HTMLSpanElement>(null);
  const easeRef = useRef<HTMLSpanElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = hostRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = prefersReducedMotion();
    startScrollVelocity();

    let W = 0, H = 0, dpr = 1, hostTop = 0;
    const B = variant === "hello" ? 60 : 0; // canvas bleed so pushed letters are not clipped
    let bodies: Body[] = [];
    let raf = 0, visible = true, last = 0, acc = 0, t0 = 0, elapsed = 0;
    let px = -1e4, py = -1e4, vel = 0;
    let frameNo = 0, keys = 0, lastKey = -99;
    const samples: number[] = [];
    let disposed = false;
    let sans = "sans-serif", serif = "serif";

    const measureHost = () => {
      const r = host.getBoundingClientRect();
      W = r.width;
      H = r.height;
      hostTop = r.top + window.scrollY;
    };

    const build = (entrance: boolean) => {
      measureHost();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round((W + B * 2) * dpr);
      canvas.height = Math.round((H + B * 2) * dpr);
      const fg = cssVar(host, "--fg");
      const pastC = cssVar(host, "--ghost-past");
      const nextC = cssVar(host, "--ghost-next");
      const items = layout(variant, W, H, sans, serif, ctx);
      bodies = [];
      let n = 0;
      for (const it of items) {
        const chars = it.whole ? [it.text] : it.text.split("");
        ctx.font = it.font;
        chars.forEach((ch, i) => {
          const prefix = ctx.measureText(chars.slice(0, i).join("")).width + i * (it.track ?? 0) * it.size;
          const main = sprite(ch, it.font, fg, null, dpr);
          const past = sprite(ch, it.font, pastC, null, dpr);
          const next = sprite(ch, it.font, null, nextC, dpr);
          const hx = it.x + prefix - main.left;
          const hy = it.base - main.asc;
          const hist = new Float32Array(HIST * 3);
          const y0 = entrance && !reduced ? hy + it.size * 1.2 : hy;
          for (let k = 0; k < HIST; k++) { hist[k * 3] = hx; hist[k * 3 + 1] = y0; }
          bodies.push({
            main: main.c, past: past.c, next: next.c, sw: main.w, sh: main.h, size: it.size,
            hx, hy, x: hx, y: y0, vx: 0, vy: 0, r: 0, vr: 0, hist, head: 0, filled: HIST,
            delay: entrance && !reduced ? it.delay + n * 0.07 : 0,
          });
          n++;
        });
      }
    };

    const step = () => {
      let moving = false;
      let maxSpeed = 0;
      const pyLocal = py - (hostTop - window.scrollY);
      for (const b of bodies) {
        const active = elapsed > b.delay;
        let tx = b.hx;
        let ty = active ? b.hy : b.hy + b.size * 1.2;
        const cx = b.x + b.sw / 2, cy = b.y + b.sh / 2;
        const dx = cx - px, dy = cy - pyLocal, d = Math.hypot(dx, dy) || 1;
        const R = Math.max(150, b.size * 0.85);
        if (d < R) {
          const f = (1 - d / R) ** 2 * 90;
          tx += (dx / d) * f;
          ty += (dy / d) * f;
        }
        ty += clamp(vel, -60, 60) * 2.2 * (b.size / 400);
        b.vx = (b.vx + (tx - b.x) * 0.075) * 0.78;
        b.vy = (b.vy + (ty - b.y) * 0.075) * 0.78;
        b.vr = (b.vr + (-b.vx * 0.12 - b.r) * 0.08) * 0.8;
        b.x += b.vx;
        b.y += b.vy;
        b.r += b.vr;
        b.head = (b.head + 1) % HIST;
        b.hist[b.head * 3] = b.x;
        b.hist[b.head * 3 + 1] = b.y;
        b.hist[b.head * 3 + 2] = b.r;
        const sp = Math.hypot(b.vx, b.vy);
        maxSpeed = Math.max(maxSpeed, sp);
        const oldest = ((b.head + 1) % HIST) * 3;
        const trail = Math.abs(b.hist[oldest] - b.x) + Math.abs(b.hist[oldest + 1] - b.y);
        if (!active || sp > 0.02 || Math.abs(b.vr) > 0.002 || Math.abs(tx - b.x) + Math.abs(ty - b.y) > 0.1 || trail > 0.3) moving = true;
      }
      return { moving, maxSpeed };
    };

    const drawBody = (b: Body, img: Sprite, x: number, y: number, r: number, alpha: number) => {
      if (alpha <= 0.01) return;
      const rad = (r * Math.PI) / 180;
      const cos = Math.cos(rad) * dpr, sin = Math.sin(rad) * dpr;
      ctx.globalAlpha = alpha;
      ctx.setTransform(cos, sin, -sin, cos, (x + b.sw / 2 + B) * dpr, (y + b.sh / 2 + B) * dpr);
      ctx.drawImage(img, -b.sw / 2, -b.sh / 2, b.sw, b.sh);
    };

    const render = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // ghosts first, so no ghost sits on top of a neighbouring letter
      for (const b of bodies) {
        const on = clamp((elapsed - b.delay) * 4, 0, 1);
        if (on <= 0) continue;
        for (let i = 0; i < PAST; i++) {
          const k = ((b.head - (i + 1) * GAP) % HIST + HIST) % HIST;
          const gx = b.hist[k * 3], gy = b.hist[k * 3 + 1], gr = b.hist[k * 3 + 2];
          const sep = Math.hypot(gx - b.x, gy - b.y);
          drawBody(b, b.past, gx, gy, gr, on * (0.5 - i * 0.1) * clamp(sep / 6, 0, 1));
        }
        for (let n = 1; n <= NEXT; n++) {
          const gx = b.x + b.vx * GAP * n, gy = b.y + b.vy * GAP * n;
          const sep = Math.hypot(gx - b.x, gy - b.y);
          drawBody(b, b.next, gx, gy, b.r + b.vr * GAP * n, on * (0.55 - n * 0.15) * clamp(sep / 6, 0, 1));
        }
      }
      for (const b of bodies) drawBody(b, b.main, b.x, b.y, b.r, clamp((elapsed - b.delay) * 4, 0, 1));
    };

    const chrome = (maxSpeed: number) => {
      if (variant !== "hero") return;
      frameNo++;
      if (frameRef.current) frameRef.current.textContent = String(frameNo).padStart(4, "0");
      if (headRef.current) {
        headRef.current.style.transform = `translateX(${((frameNo % 600) / 600) * (rowRef.current?.clientWidth ?? 0)}px)`;
        headRef.current.dataset.f = String(frameNo % 600);
      }
      if (maxSpeed > 3 && frameNo - lastKey > 6 && rowRef.current) {
        lastKey = frameNo;
        keys++;
        const k = document.createElement("i");
        k.style.left = ((frameNo % 600) / 600) * 100 + "%";
        k.style.opacity = String(clamp(maxSpeed / 20, 0.35, 1));
        rowRef.current.append(k);
        setTimeout(() => (k.style.opacity = "0"), 60);
        setTimeout(() => k.remove(), 2200);
        if (keysRef.current) keysRef.current.textContent = `${keys} keys`;
      }
      samples.push(maxSpeed);
      if (samples.length > 70) samples.shift();
      const top = Math.max(8, ...samples);
      pathRef.current?.setAttribute("d", samples.map((s, i) => `${i ? "L" : "M"}${i * 3} ${150 - (s / top) * 140}`).join(""));
      dotRef.current?.setAttribute("cx", String((samples.length - 1) * 3));
      dotRef.current?.setAttribute("cy", String(150 - (maxSpeed / top) * 140));
      if (velRef.current) velRef.current.textContent = "v " + maxSpeed.toFixed(2);
      if (easeRef.current) easeRef.current.textContent = maxSpeed > 6 ? "overshoot" : maxSpeed > 1 ? "ease out" : "hold";
    };

    const loop = (t: number) => {
      raf = 0;
      if (disposed || !visible) return;
      acc += Math.min(100, t - last);
      last = t;
      let moving = false, maxSpeed = 0;
      let steps = 0;
      while (acc >= STEP && steps < 4) {
        elapsed = (t - t0) / 1000;
        const s = step();
        moving = moving || s.moving;
        maxSpeed = Math.max(maxSpeed, s.maxSpeed);
        acc -= STEP;
        steps++;
      }
      if (steps === 0) moving = true;
      render();
      chrome(maxSpeed);
      if (moving) raf = requestAnimationFrame(loop);
      else if (variant === "hero") {
        // let the speed curve settle to the baseline before sleeping
        chrome(0);
      }
    };

    const wake = () => {
      if (reduced || raf || disposed || !visible) return;
      last = performance.now();
      acc = STEP;
      raf = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      const local = py - (hostTop - window.scrollY);
      if (local > -200 && local < H + 200) wake();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        px = -1e4;
        py = -1e4;
        wake();
      }
    };
    const offVel = onVelocity((v) => {
      vel = v;
      if (Math.abs(v) > 0.2) wake();
    });

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    }, { rootMargin: "100px" });

    let resizeTimer = 0;
    let lastW = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const w = host.clientWidth;
        if (Math.abs(w - lastW) < 2 && Math.abs(host.clientHeight - H) < 2) {
          measureHost();
          return;
        }
        lastW = w;
        build(false);
        render();
        wake();
      }, 120);
    });

    (async () => {
      const body = getComputedStyle(document.body);
      sans = body.getPropertyValue("--font-sans").trim() || "sans-serif";
      serif = body.getPropertyValue("--font-serif").trim() || "serif";
      try {
        await Promise.all([document.fonts.load(`800 100px ${sans}`), document.fonts.load(`italic 400 100px ${serif}`)]);
      } catch {}
      if (disposed) return;
      build(true);
      lastW = host.clientWidth;
      host.dataset.ready = "1";
      t0 = performance.now();
      if (reduced) {
        elapsed = 99;
        render();
      } else wake();
      io.observe(host);
      ro.observe(host);
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
      window.addEventListener("pointerup", onLeave, { passive: true });
      window.addEventListener("pointercancel", onLeave, { passive: true });
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      offVel();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("pointerup", onLeave);
      window.removeEventListener("pointercancel", onLeave);
    };
  }, [variant]);

  return (
    <div ref={hostRef} className={`onion onion-${variant} ${className ?? ""}`}>
      <canvas ref={canvasRef} aria-hidden="true" />
      {variant === "hero" ? (
        <>
          <div className="onion-fallback" aria-hidden="true">
            <span className="f-first">VIPUL</span>
            <span className="f-last">Parmar</span>
          </div>
          <div className="hero-meta mono" aria-hidden="true">
            Frame<b ref={frameRef}>0000</b>
            <span>24 fps · onion skin 4 ◂ ▸ 2</span>
          </div>
          <div className="hero-curve mono" aria-hidden="true">
            <svg viewBox="0 0 210 150" preserveAspectRatio="none">
              <path d="M0 150H210M0 0V150" className="axis" />
              <path d="M0 150C60 150 70 0 210 0" className="ref" />
              <path ref={pathRef} className="live" />
              <circle ref={dotRef} r="4" cx="0" cy="150" />
            </svg>
            <div>
              <span ref={easeRef}>hold</span>
              <span ref={velRef}>v 0.00</span>
            </div>
          </div>
          <div className="dope" aria-hidden="true">
            <span className="mono lab">Dope sheet</span>
            <span className="mono lab lab-r" ref={keysRef}>0 keys</span>
            <div className="dope-row" ref={rowRef}>
              <div className="dope-head" ref={headRef} data-f="0" />
            </div>
          </div>
        </>
      ) : (
        <div className="onion-fallback hello-fallback" aria-hidden="true">
          <span className="f-first">Say</span> <span className="f-last">hello.</span>
        </div>
      )}
    </div>
  );
}
