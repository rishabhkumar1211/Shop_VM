import Rail from "../components/Rail.jsx";
import Tip from "../components/Tip.jsx";
import { RAILS } from "../data.js";

export default function SetupVmPage({
  store,
  floor,
  cur,
  editing,
  dirty,
  saving,
  kpis,
  railProps,
  panel,
  onSelectRail,
  onDiscard,
  onSave,
}) {
  const jumpToRail = (id) => {
    onSelectRail(id);
    const el = document.getElementById("rail-" + id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <>
      <section className="card pgHead">
        <div>
          <h1>Set Up VM</h1>
          <p>
            Configure garment placement across all 9 rails for <b>{store}</b> ({floor}). Drag products from the right or select a rail to edit.
          </p>
        </div>
        <div className="pgAct">
          {dirty && (
            <Tip text="Revert unsaved edits back to the last saved layout">
              <button type="button" className="btn gh" disabled={saving} onClick={onDiscard}>
                Discard changes
              </button>
            </Tip>
          )}
          <Tip text="Save all rail layout changes for this store and floor">
            <button type="button" className="btn" disabled={!dirty || saving} onClick={onSave}>
              {saving ? "Saving..." : "Save VM"}
            </button>
          </Tip>
        </div>
      </section>

      {kpis}

      <div className="main">
        <aside className="side stk" aria-label="Rail quick navigation">
          <div className="card rnav">
            <b className="rnavT">Rails on floor</b>
            <div className="rnavL">
              {RAILS.map((r) => {
                const count = (cur[r.id] || []).length;
                const active = editing === r.id;
                return (
                  <Tip key={r.id} text={`Jump to Rail ${r.id} (${count}/${r.cap}) and open edit mode`}>
                    <button
                      type="button"
                      className={"rnavI" + (active ? " on" : "")}
                      onClick={() => jumpToRail(r.id)}
                    >
                      <span>Rail {r.id}</span>
                      <small>{count}/{r.cap}</small>
                    </button>
                  </Tip>
                );
              })}
            </div>
            <Tip text="Save all rail layout changes for this store and floor">
              <button
                type="button"
                className="btn md rnavSave"
                disabled={!dirty || saving}
                onClick={onSave}
              >
                {saving ? "Saving..." : "Save VM"}
              </button>
            </Tip>
          </div>
        </aside>

        <div className="big">
          {RAILS.map((r) => (
            <Rail key={r.id} {...railProps(r, true)} />
          ))}
        </div>

        {panel}
      </div>
    </>
  );
}
