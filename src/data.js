// Product catalogue: [name, hue, garment shape]
export const PR = [
  ["Linen Shirt", 210, "shirt"], ["Denim Jacket", 220, "coat"], ["Kurta Set", 18, "dress"],
  ["Chino Pant", 35, "pant"], ["Wrap Dress", 340, "dress"], ["Polo Tee", 150, "shirt"],
  ["Knit Sweater", 12, "shirt"], ["Blazer", 250, "coat"], ["Cargo Pant", 95, "pant"],
  ["Maxi Skirt", 290, "dress"], ["Hoodie", 180, "shirt"], ["Bomber Jacket", 130, "coat"],
  ["Palazzo Pant", 310, "pant"], ["Crop Top", 350, "shirt"], ["Trench Coat", 30, "coat"],
  ["Tank Top", 50, "shirt"], ["Jogger", 200, "pant"], ["Anarkali", 5, "dress"],
  ["Shacket", 70, "coat"], ["Summer Dress", 45, "dress"],
].map(([n, h, t], i) => ({ id: i, n, h, t, sku: "SKU-" + (1001 + i) }));

export const SHAPES = {
  shirt: "M9 13L17 9Q20 13 23 9L31 13L38 25L32 29L30 24L30 55L10 55L10 24L8 29L2 25Z",
  dress: "M14 11Q20 15 26 11L30 25L37 55L3 55L10 25Z",
  pant: "M10 12H30L32 55H22L20 29L18 55H8Z",
  coat: "M8 12L17 9L20 22L23 9L32 12L39 40L33 42L31 30L31 56L9 56L9 30L7 42L1 40Z",
};

export const FILTERS = [["all", "All"], ["shirt", "Tops"], ["coat", "Jackets"], ["dress", "Dresses"], ["pant", "Pants"]];

// Rail position on the floor grid: [column, row]
export const POS = { 1: [1, 1], 2: [2, 1], 3: [3, 1], 4: [4, 1], 5: [2, 2], 6: [1, 3], 7: [2, 3], 8: [3, 3], 9: [4, 3] };

export const RAILS = Object.keys(POS).map((k) => ({
  id: +k,
  cap: k == 1 ? 16 : k == 3 || k == 8 ? 2 : 8,
  mini: k == 3 || k == 8,
}));

// Sample stores: [name, floors]. Replace with your API data.
export const STORES = [
  ["DLF Promenade", ["First Floor"]],
  ["Select Citywalk", ["Ground Floor", "First Floor"]],
  ["Ambience Mall, Gurugram", ["Ground Floor"]],
  ["Phoenix Palladium, Mumbai", ["Ground Floor", "First Floor", "Second Floor"]],
  ["Forum Mall, Bengaluru", ["Ground Floor"]],
  ["Pacific Mall, Delhi", ["Ground Floor", "First Floor"]],
];

// Demo layout generator (deterministic per store + floor). Replace with your API.
export const seed = (key) => {
  let s = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const out = {};
  RAILS.forEach((r) => {
    out[r.id] = Array.from({ length: Math.floor(r.cap * (0.5 + rnd() * 0.5)) }, () => Math.floor(rnd() * PR.length));
  });
  return out;
};

// Deterministic fake metrics. Replace with real ROS / ROAS from your backend.
export const hash = (str) => {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
};

export const isoDate = (offsetDays) => new Date(Date.now() + offsetDays * 864e5).toISOString().slice(0, 10);
