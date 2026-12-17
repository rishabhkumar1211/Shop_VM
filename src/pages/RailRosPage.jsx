import { useMemo, useState } from "react";
import Kpi from "../components/Kpi.jsx";
import Num from "../components/Num.jsx";
import Rail from "../components/Rail.jsx";
import Tip from "../components/Tip.jsx";
import { RAILS } from "../data.js";

export default function RailRosPage({
  store,
  floor,
  cur,
  reportBar,
  metricFor,
  loading,
  railProps,
  onGoSetup,
}) {
  const [sortBy, setSortBy] = useState("roas"); // roas | ros | id

  const railStats = useMemo(() => {
    return RAILS.map((r) => {
      const items = cur[r.id] || [];
      const ms = metricFor ? items.map(metricFor) : [];
      const avgRoas = ms.length ? ms.reduce((a, m) => a + m.roas, 0) / ms.length : 0;
      const totalRos = ms.reduce((a, m) => a + m.ros, 0);
      return { rail: r, count: items.length, avgRoas, totalRos };
    });
  }, [cur, metricFor]);

  const sortedStats = useMemo(() => {
    return [...railStats].sort((a, b) => {
      if (sortBy === "ros") return b.totalRos - a.totalRos || a.rail.id - b.rail.id;
      if (sortBy === "roas") return b.avgRoas - a.avgRoas || a.rail.id - b.rail.id;
      return a.rail.id - b.rail.id;
    });
  }, [railStats, sortBy]);

  const activeRails = railStats.filter((s) => s.count > 0);
  const totalRos = railStats.reduce((s, x) => s + x.totalRos, 0);
  const avgFloorRoas = activeRails.length
    ? activeRails.reduce((s, x) => s + x.avgRoas, 0) / activeRails.length
    : 0;
  const bestRail = [...railStats].sort((a, b) => b.avgRoas - a.avgRoas)[0] || null;
  const maxRos = Math.max(1, ...railStats.map((x) => x.totalRos));

  return (
    <>
      <section className="card pgHead">
        <div>
          <h1>Rail ROS</h1>
          <p>
            Compare rail-level sell-through, ROAS, and capacity utilization for <b>{store}</b> ({floor}).
          </p>
        </div>
        <div className="pgAct">
          <Tip text="Switch to Set Up VM to update garments on any rail">
            <button type="button" className="btn" onClick={() => onGoSetup()}>
              Adjust in Set Up VM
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
            <Kpi index={0} label="Average Rail ROAS" value={avgFloorRoas} decimals={1} suffix="x" pct={(avgFloorRoas / 6.2) * 100} />
            <Kpi index={1} label="Total Floor ROS (units/wk)" value={totalRos} pct={Math.min(100, (totalRos / 900) * 100)} />
            <Kpi
              index={2}
              label="Best Performing Rail"
              value={bestRail && bestRail.avgRoas ? "Rail " + bestRail.rail.id : "None yet"}
              pct={bestRail ? (bestRail.avgRoas / 6.2) * 100 : 0}
            />
            <Kpi index={3} label="Active Rails" value={activeRails.length} suffix={"/" + RAILS.length} pct={(activeRails.length / RAILS.length) * 100} />
          </>
        )}
      </div>

      <section className="card rboard">
        <div className="rboardH">
          <div>
            <h2>Rail Performance Comparison</h2>
            <small>Select a rail card to inspect its hanging assortment below.</small>
          </div>
          <div className="pre" role="group" aria-label="Sort rails">
            <Tip text="Sort rails by highest Return on Ad Spend">
              <button type="button" className={"ch" + (sortBy === "roas" ? " on" : "")} onClick={() => setSortBy("roas")}>
                Top ROAS
              </button>
            </Tip>
            <Tip text="Sort rails by highest weekly units sold (ROS)">
              <button type="button" className={"ch" + (sortBy === "ros" ? " on" : "")} onClick={() => setSortBy("ros")}>
                Top ROS
              </button>
            </Tip>
            <Tip text="Sort rails in numerical floor order (1–9)">
              <button type="button" className={"ch" + (sortBy === "id" ? " on" : "")} onClick={() => setSortBy("id")}>
                Rail #
              </button>
            </Tip>
          </div>
        </div>

        <div className="rgrid">
          {loading
            ? [0, 1, 2].map((i) => <div className="k ld" key={i} style={{ minHeight: 96 }} />)
            : sortedStats.map(({ rail: r, count, avgRoas, totalRos: rRos }, idx) => (
                <div className="rcard" key={r.id}>
                  <div className="rcardT">
                    <b>Rail {r.id}</b>
                    <span className="rchip">#{idx + 1}</span>
                    <small>{count}/{r.cap} items</small>
                  </div>
                  <div className="rcardM">
                    <span>ROAS <b><Num v={avgRoas} d={1} s="x" /></b></span>
                    <span>ROS <b><Num v={rRos} /> /wk</b></span>
                  </div>
                  <div className="kb">
                    <div className="kf" style={{ width: (rRos / maxRos) * 100 + "%" }} />
                  </div>
                  <div className="rcardA">
                    <Tip text={`Scroll down to inspect garments and metrics on Rail ${r.id}`}>
                      <a
                        href={"#rail-" + r.id}
                        className="ch"
                        onClick={(e) => {
                          e.preventDefault();
                          const el = document.getElementById("rail-" + r.id);
                          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                        }}
                      >
                        Inspect rail
                      </a>
                    </Tip>
                    <Tip text={`Open Set Up VM focused on Rail ${r.id}`}>
                      <button type="button" className="btn sm gh" onClick={() => onGoSetup(r.id)}>
                        Edit VM
                      </button>
                    </Tip>
                  </div>
                </div>
              ))}
        </div>
      </section>

      <div className="big">
        {sortedStats.map(({ rail: r }) => (
          <Rail key={r.id} {...railProps(r, true)} readOnly onJumpToSetup={onGoSetup} />
        ))}
      </div>
    </>
  );
}
