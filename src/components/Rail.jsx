import Garment from "./Garment.jsx";
import Num from "./Num.jsx";
import Tip from "./Tip.jsx";
import { PR, POS } from "../data.js";

export default function Rail({
  rail: r,
  items,
  editing,
  big,
  mode,
  metric,
  loading,
  shaking,
  over,
  overSlot,
  dragSource,
  readOnly,
  onEdit,
  onClear,
  onDelete,
  onDown,
  onJumpToSetup,
}) {
  const perRow = r.mini ? 2 : 8;
  const rows = Array.from({ length: Math.ceil(r.cap / perRow) }, (_, i) => i);
  const ms = metric && mode === "rail" ? items.map(metric) : [];
  const avgRoas = ms.length ? ms.reduce((a, m) => a + m.roas, 0) / ms.length : 0;
  const totalRos = ms.reduce((a, m) => a + m.ros, 0);
  const cls = "rail" + (big ? " lg" : "") + (r.mini ? " mini" : "") + (readOnly ? " ro" : "") + (editing ? " ed" : "") + (over ? " ov" : "") + (shaking ? " sk" : "");

  return (
    // data-rail lets the drag-and-drop code find which rail is under the pointer
    <div id={"rail-" + r.id} data-rail={r.id} className={cls} style={big ? undefined : { gridColumn: POS[r.id][0], gridRow: POS[r.id][1] }}>
      <div className="rh">
        <b>Rail {r.id}</b>
        <span className="rb">
          {readOnly ? (
            onJumpToSetup && (
              <Tip text={`Open Set Up VM focused on Rail ${r.id}`}>
                <button type="button" className="btn sm gh" onClick={() => onJumpToSetup(r.id)}>
                  Edit in Set Up VM
                </button>
              </Tip>
            )
          ) : (
            <>
              <Tip text={editing ? `Finish editing Rail ${r.id}` : `Select Rail ${r.id} to click-add or remove garments`}>
                <button type="button" className="btn sm" onClick={() => onEdit(r.id)}>{editing ? "Done" : "Edit VM"}</button>
              </Tip>
              <Tip text={`Remove all garments from Rail ${r.id}`}>
                <button type="button" className="btn sm gh" onClick={() => onClear(r.id)}>Clear VM</button>
              </Tip>
            </>
          )}
        </span>
      </div>

      {rows.map((w) => (
        <div className="rr" key={w}>
          <i className="p1" />
          <i className="p2" />
          <div className="gs">
            {Array.from({ length: perRow }, (_, i) => {
              const n = w * perRow + i;
              const p = items[n];
              const isSrc = dragSource === n;
              const isDropOver = overSlot === n && !isSrc;
              return (
                <div
                  className={"g" + (p == null ? " e" : "") + (isSrc ? " src" : "") + (isDropOver ? " dov" : "")}
                  data-slot={n}
                  key={n + "-" + p}
                  style={{ "--i": n }}
                  title={p == null ? "" : PR[p].n + " " + PR[p].sku + (metric ? " | ROS " + metric(p).ros + "/wk" : "")}
                  onPointerDown={(e) => {
                    if (!readOnly && p != null && !e.target.closest("button")) {
                      onDown?.(e, p, r.id, n);
                    }
                  }}
                >
                  {p == null ? (
                    <Garment ghost />
                  ) : (
                    <>
                      <Garment product={PR[p]} />
                      {big && <span className="nm">{PR[p].n}</span>}
                      {metric && mode === "product" && <em className="tg">{loading ? "..." : metric(p).roas + "x"}</em>}
                      {editing && (
                        <Tip text={`Remove ${PR[p].n} from Rail ${r.id}`}>
                          <button type="button" className="x" aria-label="Remove" onClick={() => onDelete(r.id, n)}>×</button>
                        </Tip>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {mode === "rail" &&
        (loading ? (
          <div className="rm ld" />
        ) : (
          metric && (
            <div className="rm">
              {items.length ? (
                <>
                  <span>ROAS <b><Num v={avgRoas} d={1} s="x" /></b></span>
                  <span>ROS <b><Num v={totalRos} /> units/wk</b></span>
                  <div className="mb"><i style={{ width: Math.min(100, (avgRoas / 6.2) * 100) + "%" }} /></div>
                </>
              ) : (
                "Empty rail. Drag products here."
              )}
            </div>
          )
        ))}
    </div>
  );
}
