import { useEffect, useState } from "react";

type Piece = {
  id: number;
  x: number;
  y: number;
  rot: number;
  dx: number;
  dy: number;
  drot: number;
  color: string;
  size: number;
};

const COLORS = [
  "oklch(0.7 0.22 268)",
  "oklch(0.8 0.16 75)",
  "oklch(0.74 0.16 160)",
  "oklch(0.7 0.2 320)",
  "oklch(0.8 0.14 25)",
];

export function Confetti({ active }: { active: boolean }) {
  const [pieces, setPieces] = useState<Piece[]>([]);

  useEffect(() => {
    if (!active) return;
    const arr: Piece[] = Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      x: 50,
      y: 50,
      rot: Math.random() * 360,
      dx: (Math.random() - 0.5) * 120,
      dy: -60 - Math.random() * 80,
      drot: (Math.random() - 0.5) * 720,
      color: COLORS[i % COLORS.length],
      size: 6 + Math.random() * 6,
    }));
    setPieces(arr);
    const t = setTimeout(() => setPieces([]), 1800);
    return () => clearTimeout(t);
  }, [active]);

  if (pieces.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={
            {
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size * 0.4,
              background: p.color,
              transform: `translate(-50%,-50%) rotate(${p.rot}deg)`,
              "--dx": `${p.dx}vw`,
              "--dy": `${p.dy}vh`,
              "--drot": `${p.drot}deg`,
              animation: "confetti-fly 1.6s cubic-bezier(0.22,1,0.36,1) forwards",
            } as React.CSSProperties
          }
          className="absolute rounded-[1px]"
        />
      ))}
    </div>
  );
}
