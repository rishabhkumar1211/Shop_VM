import { useMemo, useState } from "react";
import Garment from "../components/Garment.jsx";
import Kpi from "../components/Kpi.jsx";
import Num from "../components/Num.jsx";
import Tip from "../components/Tip.jsx";
import { FILTERS, PR, RAILS } from "../data.js";

const CAT_LABEL = Object.fromEntries(FILTERS);
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export default function ProductRosPage({
  store,
  floor,
  cur,
  reportBar,
  metricFor,
  loading,
  onGoSetup,
}) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [scope, setScope] = useState("placed"); // placed | all
  const [sortKey, setSortKey] = useState("floorRos");
  const [sortDir, setSortDir] = useState("descending");

  const rows = useMemo(() => {
    const byProduct = new Map();
    RAILS.forEach((r) => {
      (cur[r.id] || []).forEach((pid) => {
        if (!byProduct.has(pid)) byProduct.set(pid, { qty: 0, rails: new Set() });
        const entry = byProduct.get(pid);
        entry.qty += 1;
        entry.rails.add(r.id);
      });
    });

    return PR.map((p) => {
      const info = byProduct.get(p.id) || { qty: 0, rails: new Set() };
      const m = metricFor ? metricFor(p.id) : { roas: 0, ros: 0 };
      return {
        product: p,
        qty: info.qty,
        rails: [...info.rails].sort((a, b) => a - b),
        unitRos: m.ros,
        floorRos: info.qty * m.ros,
        roas: m.roas,
      };
    });
  }, [cur, metricFor]);

  const placedRows = useMemo(() => rows.filter((r) => r.qty > 0), [rows]);
  const totalFloorRos = placedRows.reduce((s, r) => s + r.floorRos, 0);
  const avgRoas = placedRows.length
    ? placedRows.reduce((s, r) => s + r.roas, 0) / placedRows.length
    : 0;
  const topProduct = [...placedRows].sort((a, b) => b.floorRos - a.floorRos)[0] || null;
  const maxRoas = Math.max(6.2, ...rows.map((r) => r.roas));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => (scope === "placed" ? r.qty > 0 : true))
      .filter((r) => (cat === "all" ? true : r.product.t === cat))
      .filter((r) =>
        q ? (r.product.n + " " + r.product.sku).toLowerCase().includes(q) : true
      );
  }, [rows, scope, cat, query]);

  const sorted = useMemo(() => {
    const factor = sortDir === "ascending" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortKey === "name") return factor * collator.compare(a.product.n, b.product.n);
      if (sortKey === "qty") return factor * (a.qty - b.qty);
      if (sortKey === "unitRos") return factor * (a.unitRos - b.unitRos);
      if (sortKey === "roas") return factor * (a.roas - b.roas);
      return factor * (a.floorRos - b.floorRos);
    });
  }, [filtered, sortKey, sortDir]);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "ascending" ? "descending" : "ascending"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "ascending" : "descending");
    }
  };

  const sortAttr = (key) => (sortKey === key ? sortDir : undefined);

  return (
    <>
      <section className="card pgHead">
        <div>
          <h1>Product ROS</h1>
          <p>
            Product-level Rate of Sale (ROS) and ROAS for <b>{store}</b> ({floor}).
          </p>
        </div>
        <div className="pgAct">
          <Tip text="Switch to Set Up VM to add, move, or remove products on rails">
            <button type="button" className="btn" onClick={() => onGoSetup()}>
              Edit in Set Up VM
            </button>
          </Tip>
        </div>
      </section>

      {reportBar}

      <div className="kp">
        {loading ? (
          [0, 1, 2, 3].map((i) => <div className="k ld" key={i} style={{ "--i": i, minHeight: 86 }} />)
        ) : (
          <>
            <Kpi index={0} label="Average Product ROAS" value={avgRoas} decimals={1} suffix="x" pct={(avgRoas / 6.2) * 100} />
            <Kpi index={1} label="Total Floor ROS (units/wk)" value={totalFloorRos} pct={Math.min(100, (totalFloorRos / 900) * 100)} />
            <Kpi
              index={2}
              label="Top Performing Product"
              value={topProduct ? topProduct.product.n : "None placed"}
              pct={topProduct ? (topProduct.roas / 6.2) * 100 : 0}
            />
            <Kpi index={3} label="Unique SKUs Placed" value={placedRows.length} suffix={"/" + PR.length} pct={(placedRows.length / PR.length) * 100} />
          </>
        )}
      </div>

      <section className="card">
        <div className="ptool">
          <search className="psearch">
            <input
              type="search"
              className="inp sinp"
              aria-label="Filter products by SKU or name"
              placeholder="Search SKU or product"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </search>

          <div className="chs" role="group" aria-label="Category filter">
            {FILTERS.map(([v, name]) => (
              <button
                type="button"
                key={v}
                className={"ch" + (cat === v ? " on" : "")}
                onClick={() => setCat(v)}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="pre" role="group" aria-label="Inventory scope">
            <Tip text="Show only products currently placed on this floor">
              <button
                type="button"
                className={"ch" + (scope === "placed" ? " on" : "")}
                onClick={() => setScope("placed")}
              >
                Placed on floor ({placedRows.length})
              </button>
            </Tip>
            <Tip text="Show every SKU in the catalogue, including unplaced items">
              <button
                type="button"
                className={"ch" + (scope === "all" ? " on" : "")}
                onClick={() => setScope("all")}
              >
                All SKUs ({PR.length})
              </button>
            </Tip>
          </div>
          <div className="mobSort">
            <label>
              Sort
              <select
                className="inp sinp"
                aria-label="Sort products"
                value={`${sortKey}:${sortDir}`}
                onChange={(e) => {
                  const [k, d] = e.target.value.split(":");
                  setSortKey(k);
                  setSortDir(d);
                }}
              >
                <option value="floorRos:descending">Floor ROS (High → Low)</option>
                <option value="roas:descending">ROAS (High → Low)</option>
                <option value="qty:descending">Placed Qty (High → Low)</option>
                <option value="unitRos:descending">Unit ROS (High → Low)</option>
                <option value="name:ascending">Product Name (A → Z)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="twrap" role="region" aria-labelledby="prod-ros-caption" tabIndex={0}>
          <table className="ptbl">
            <caption id="prod-ros-caption" className="sr">
              Product ROS and ROAS performance for {store} ({floor})
            </caption>
            <thead>
              <tr>
                <th scope="col" aria-sort={sortAttr("name")}>
                  <button type="button" aria-description="Sortable" onClick={() => toggleSort("name")}>
                    Product
                  </button>
                </th>
                <th scope="col">Category</th>
                <th scope="col" aria-sort={sortAttr("qty")}>
                  <button type="button" aria-description="Sortable" onClick={() => toggleSort("qty")}>
                    Placed Qty
                  </button>
                </th>
                <th scope="col">Rails</th>
                <th scope="col" aria-sort={sortAttr("unitRos")}>
                  <button type="button" aria-description="Sortable" onClick={() => toggleSort("unitRos")}>
                    Unit ROS
                  </button>
                </th>
                <th scope="col" aria-sort={sortAttr("floorRos")}>
                  <button type="button" aria-description="Sortable" onClick={() => toggleSort("floorRos")}>
                    Floor ROS
                  </button>
                </th>
                <th scope="col" aria-sort={sortAttr("roas")}>
                  <button type="button" aria-description="Sortable" onClick={() => toggleSort("roas")}>
                    ROAS
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan={7}><div className="ld" style={{ height: 34, borderRadius: 8 }} /></td>
                  </tr>
                ))
              ) : sorted.length ? (
                sorted.map(({ product: p, qty, rails, unitRos, floorRos, roas }) => (
                  <tr key={p.id} className={qty === 0 ? "dim" : undefined}>
                    <th scope="row">
                      <div className="pcell">
                        <span className="pth"><Garment product={p} /></span>
                        <span>
                          <b>{p.n}</b>
                          <small>{p.sku}</small>
                        </span>
                      </div>
                    </th>
                    <td data-label="Category">{CAT_LABEL[p.t] || p.t}</td>
                    <td data-label="Placed Qty">{qty}</td>
                    <td data-label="Rails">
                      {rails.length ? (
                        <span className="rtags">
                          {rails.map((rid) => (
                            <Tip key={rid} text={`Edit Rail ${rid} in Set Up VM`}>
                              <button
                                type="button"
                                className="ch rtag"
                                onClick={() => onGoSetup(rid)}
                              >
                                R{rid}
                              </button>
                            </Tip>
                          ))}
                        </span>
                      ) : (
                        <small className="mu">Not placed</small>
                      )}
                    </td>
                    <td data-label="Unit ROS"><b><Num v={unitRos} /></b> <small>/wk</small></td>
                    <td data-label="Floor ROS"><b><Num v={floorRos} /></b> <small>units/wk</small></td>
                    <td data-label="ROAS">
                      <div className="roasCell">
                        <b><Num v={roas} d={1} s="x" /></b>
                        <div className="kb"><div className="kf" style={{ width: Math.min(100, (roas / maxRoas) * 100) + "%" }} /></div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7}>
                    <small className="mu">No matching products found for the current filters.</small>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
