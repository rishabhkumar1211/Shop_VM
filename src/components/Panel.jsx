import { useState } from "react";
import Garment from "./Garment.jsx";
import { PR, FILTERS } from "../data.js";

// Right-hand product list: search, category chips, drag or click to add.
export default function Panel({ onPick, onDown, counts }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const list = PR.filter((p) => (cat === "all" || p.t === cat) && (p.n + p.sku).toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="card stk">
      <input className="inp sinp" placeholder="Search SKU / Product" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="chs">
        {FILTERS.map(([v, name]) => (
          <button key={v} className={"ch" + (cat === v ? " on" : "")} onClick={() => setCat(v)}>{name}</button>
        ))}
      </div>
      <div className="pl">
        {list.map((p, i) => (
          <div className="pc" key={p.id} style={{ "--i": i }} onPointerDown={(e) => onDown(e, p.id)} onClick={() => onPick(p.id)}>
            <div className="th"><Garment product={p} /></div>
            <div className="ib"><b>{p.n}</b><small>{p.sku}</small></div>
            {counts[p.id] ? <span className="cn" title="Placed on this floor">{counts[p.id]}</span> : null}
          </div>
        ))}
        {!list.length && <small>No product matches. Try another SKU or name.</small>}
      </div>
    </div>
  );
}
