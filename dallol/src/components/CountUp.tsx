import { useEffect, useRef } from "react";
import { animate, useInView } from "framer-motion";

export function CountUp({ value, duration = 1.1 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { margin: "-10%" });
  const lastValue = useRef(0);

  useEffect(() => {
    if (!inView || !ref.current) return;
    const node = ref.current;
    const from = lastValue.current;
    const controls = animate(from, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        node.textContent = Math.round(v).toString().padStart(2, "0");
      },
      onComplete: () => {
        lastValue.current = value;
      },
    });
    return () => controls.stop();
  }, [inView, value, duration]);

  return <span ref={ref}>00</span>;
}

