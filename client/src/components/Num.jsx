import { useEffect, useState } from "react";

// Animated count-up number.
export default function Num({ v, d = 0, s = "" }) {
  const [x, setX] = useState(0);
  useEffect(() => {
    let frame, t0;
    const run = (t) => {
      t0 = t0 || t;
      const p = Math.min(1, (t - t0) / 800);
      setX(v * (1 - Math.pow(1 - p, 3)));
      if (p < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [v]);
  return <>{x.toFixed(d) + s}</>;
}
