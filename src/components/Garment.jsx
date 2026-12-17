import { SHAPES } from "../data.js";

// A hanger + garment drawn in SVG. With `ghost`, only an empty hanger is drawn.
export default function Garment({ product, ghost }) {
  return (
    <svg viewBox="0 0 40 60" width="100%">
      <path
        d="M20 11V7Q20 3.5 23 4.5M20 11L3 21M20 11L37 21"
        fill="none"
        stroke={ghost ? "currentColor" : "#aeb7c2"}
        strokeWidth="1.4"
        strokeDasharray={ghost ? "2 2" : undefined}
      />
      {product && (
        <>
          <path d={SHAPES[product.t]} fill={`hsl(${product.h} 68% 56%)`} stroke={`hsl(${product.h} 60% 32%)`} strokeWidth=".8" strokeLinejoin="round" />
          <path d="M20 15V55" stroke="#0003" strokeWidth=".6" />
          <path d={SHAPES[product.t]} fill="url(#sh)" />
        </>
      )}
    </svg>
  );
}
