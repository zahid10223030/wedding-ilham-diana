/** Animasi terbang pesawat kertas memakai Web Animations API (komposited). */

export function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type Point = { x: number; y: number };

async function fly(el: SVGElement | HTMLElement | null, pts: Point[], duration: number, opacity = 1): Promise<void> {
  if (!el || typeof el.animate !== "function" || reducedMotion() || pts.length < 2) return;
  const half = (Number(el.getAttribute("width")) || 46) / 2;
  const frames = pts.map((p, i) => {
    const prev = pts[Math.max(i - 1, 0)];
    const next = pts[Math.min(i + 1, pts.length - 1)];
    const angle = (Math.atan2(next.y - prev.y, next.x - prev.x) * 180) / Math.PI;
    const back = next.x < prev.x;
    return {
      transform: `translate(${p.x - half}px, ${p.y - half}px) rotate(${back ? angle - 23 : angle + 23}deg)${back ? " scaleY(-1)" : ""}`,
      opacity,
      offset: i / (pts.length - 1),
    };
  });
  const animation = el.animate(frames, { duration, easing: "ease-in-out", fill: "forwards" });
  try {
    await animation.finished;
  } catch {
    // dibatalkan saat unmount
  } finally {
    animation.cancel();
  }
}

/** Luncurkan dari segel ke posisi bait pertama (melengkung + berputar sekali). */
export function launchPlane(
  el: SVGElement | HTMLElement | null,
  sx: number,
  sy: number,
  tx: number,
  ty: number
): Promise<void> {
  const pts: Point[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const r = 70 * Math.sin(Math.PI * t);
    const th = 2 * Math.PI * t;
    pts.push({
      x: sx + (tx - sx) * t + r * Math.sin(th),
      y: sy + (ty - sy) * t + r * (Math.cos(th) - 1),
    });
  }
  return fly(el, pts, 2600, 1);
}

/** Pesawat menyilang layar untuk mengganti bait. */
export function crossPlane(
  el: SVGElement | HTMLElement | null,
  dir: 1 | -1,
  y: number,
  width: number,
  opacity = 1
): Promise<void> {
  const pts: Point[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push({
      x: dir > 0 ? -30 + (width + 60) * t : width + 30 - (width + 60) * t,
      y: y - 40 * Math.sin(Math.PI * t),
    });
  }
  return fly(el, pts, 1300, opacity);
}
