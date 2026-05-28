import { motion } from "framer-motion";
import { useMemo } from "react";

type Props = {
  values: number[];
  height?: number;
  className?: string;
};

export function Sparkline({ values, height = 56, className }: Props) {
  const { d, area, points } = useMemo(() => {
    const w = 200;
    const h = height;
    const pad = 4;
    const max = Math.max(1, ...values);
    const min = Math.min(0, ...values);
    const range = max - min || 1;
    const step = (w - pad * 2) / Math.max(1, values.length - 1);

    const pts = values.map((v, i) => {
      const x = pad + i * step;
      const y = pad + (h - pad * 2) * (1 - (v - min) / range);
      return [x, y] as [number, number];
    });

    const d =
      pts.length === 0
        ? ""
        : pts
            .map(([x, y], i) => {
              if (i === 0) return `M ${x} ${y}`;
              const [px, py] = pts[i - 1];
              const cx = (px + x) / 2;
              return `Q ${cx} ${py}, ${cx} ${(py + y) / 2} T ${x} ${y}`;
            })
            .join(" ");

    const area =
      pts.length === 0
        ? ""
        : `${d} L ${pts[pts.length - 1][0]} ${h - pad} L ${pts[0][0]} ${h - pad} Z`;

    return { d, area, points: pts };
  }, [values, height]);

  return (
    <svg
      viewBox={`0 0 200 ${height}`}
      preserveAspectRatio="none"
      className={className}
      width="100%"
      height={height}
    >
      <defs>
        <linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <motion.path
        d={area}
        fill="url(#spark-fill)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
      {points.length > 0 && (
        <motion.circle
          cx={points[points.length - 1][0]}
          cy={points[points.length - 1][1]}
          r={3}
          fill="var(--primary)"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.1, type: "spring", stiffness: 320 }}
        />
      )}
    </svg>
  );
}
