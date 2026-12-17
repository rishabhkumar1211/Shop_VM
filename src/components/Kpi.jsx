import Num from "./Num.jsx";

export default function Kpi({ label, value, decimals = 0, suffix = "", pct, index }) {
  return (
    <div className="k" style={{ "--i": index }}>
      <i />
      <small>{label}</small>
      <b>{typeof value === "number" ? <Num v={value} d={decimals} s={suffix} /> : value}</b>
      {pct != null && (
        <div className="kb">
          <div className="kf" style={{ width: Math.min(100, pct) + "%" }} />
        </div>
      )}
    </div>
  );
}
