import { useEffect, useRef, useState } from "react";
import AuthPage from "./components/AuthPage.jsx";
import Rail from "./components/Rail.jsx";
/*
import Garment from "./components/Garment.jsx";
import Panel from "./components/Panel.jsx";
*/
import Kpi from "./components/Kpi.jsx";
import Tip from "./components/Tip.jsx";
/*
import SetupVmPage from "./pages/SetupVmPage.jsx";
import ProductRosPage from "./pages/ProductRosPage.jsx";
import RailRosPage from "./pages/RailRosPage.jsx";
*/
import { RAILS, STORES, seed /*, PR, hash, isoDate */ } from "./data.js";
import { loginUser, registerUser } from "./api/magento.js";

// App is served from a subfolder (vite `base`, e.g. "/shop-vm/"). ROUTES stay
// relative to it; BASE is added when writing URLs and stripped when reading.
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, "");

const ROUTES = {
  cover: "/",
  select: "/select",
  floor: "/floor",
  /*
  setup: "/setup-vm",
  product: "/product-ros",
  rail: "/rail-ros",
  */
};
const PATH_TO_PAGE = Object.fromEntries(Object.entries(ROUTES).map(([k, v]) => [v, k]));
const PAGE_ORDER = { cover: 0, select: 1, floor: 2 /*, setup: 3, product: 4, rail: 5 */ };
/*
const PAGE_LABEL = {
  setup: "Set Up VM",
  product: "Product ROS",
  rail: "Rail ROS",
};
*/

// Display-only profile cache (name/role); shopVmUserLogin returns just a token
const USERS_KEY = "store_vm_users";
const SESSION_KEY = "store_vm_session";

// The resolver returns human-readable messages; point them at the right input.
function fieldForError(message = "") {
  const m = message.toLowerCase();
  if (m.includes("email")) return "email";
  if (m.includes("mobile")) return "mobile";
  if (m.includes("password")) return "password";
  if (m.includes("name")) return "name";
  return undefined;
}

function loadUsers() {
  try {
    const parsed = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(user, remember) {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (user) {
      const target = remember ? localStorage : sessionStorage;
      target.setItem(SESSION_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

const floorsOf = (store) => (STORES.find((s) => s[0] === store) || [0, []])[1];

function isValidStoreFloor(store, floor) {
  return Boolean(store && floor && floorsOf(store).includes(floor));
}

function buildUrl(page, store, floor) {
  const path = BASE + (ROUTES[page] || "/");
  if (page === "floor" && isValidStoreFloor(store, floor)) {
    const params = new URLSearchParams({ store, floor });
    return `${path}?${params.toString()}`;
  }
  /*
  if ((page === "floor" || page === "setup" || page === "product" || page === "rail") && isValidStoreFloor(store, floor)) {
    const params = new URLSearchParams({ store, floor });
    return `${path}?${params.toString()}`;
  }
  */
  return path;
}

function readRouteFromLocation(hasSession) {
  let pathname = window.location.pathname;
  if (BASE && pathname.startsWith(BASE)) pathname = pathname.slice(BASE.length);
  const path = pathname.replace(/\/+$/, "") || "/";
  let page = PATH_TO_PAGE[path] || "cover";
  const params = new URLSearchParams(window.location.search);
  const s = params.get("store") || "";
  const f = params.get("floor") || "";
  const validStore = STORES.some((entry) => entry[0] === s) ? s : "";
  const validFloor = validStore && floorsOf(validStore).includes(f) ? f : "";
  if (!hasSession && page !== "cover") {
    page = "cover";
  } else if (page === "floor" && !isValidStoreFloor(validStore, validFloor)) {
    page = "select";
  }
  /*
  if ((page === "floor" || page === "setup" || page === "product" || page === "rail") && !isValidStoreFloor(validStore, validFloor)) {
    page = "select";
  }
  */
  return { page, store: validStore, floor: validFloor };
}

function getPageTitle({ page, store, floor /*, editing, dirty */ }) {
  const brand = "Store_VM";
  if (page === "cover") return `Sign In — ${brand}`;
  if (page === "select") {
    return store ? `Select Floor · ${store} — ${brand}` : `Select Store — ${brand}`;
  }
  if (page === "floor") {
    return `Floor Plan · ${store} (${floor}) — ${brand}`;
  }
  return `${brand} — Visual Merchandising`;

  /*
  const place = `${store} (${floor})`;
  const prefix = dirty ? "• " : "";
  if (page === "floor") {
    const view = editing != null ? `Editing Rail ${editing} · ${place}` : `Floor Plan · ${place}`;
    return `${prefix}${view} — ${brand}`;
  }
  const section = PAGE_LABEL[page] || "Workspace";
  const view =
    page === "setup" && editing != null
      ? `Editing Rail ${editing} · ${section} · ${place}`
      : `${section} · ${place}`;
  return `${prefix}${view} — ${brand}`;
  */
}

/* ---------- Screen 1: store + floor ---------- */
function StoreSelect({ session, store, floor, onStore, onFloor, onView, onSignOut }) {
  return (
    <div className="cov">
      <div className="card sel">
        <div className="selUser">
          <div>
            <b>{session.name}</b>
            <small>{session.role}</small>
          </div>
          <Tip text="Sign out and return to login screen">
            <button type="button" className="topBtn" onClick={onSignOut}>Sign out</button>
          </Tip>
        </div>
        <h2>Choose a store</h2>
        <label>
          Store
          <select className="inp" value={store} onChange={(e) => onStore(e.target.value)}>
            <option value="">Select store</option>
            {STORES.map((s) => <option key={s[0]}>{s[0]}</option>)}
          </select>
        </label>
        <label>
          Floor
          <select className="inp" disabled={!store} value={floor} onChange={(e) => onFloor(e.target.value)}>
            <option value="">Select floor</option>
            {floorsOf(store).map((f) => <option key={f}>{f}</option>)}
          </select>
        </label>
        <Tip text="Open the floor plan for the selected store and floor">
          <button type="button" className="btn" disabled={!floor} onClick={onView}>View VM</button>
        </Tip>
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(loadSession);
  const [users, setUsers] = useState(loadUsers);
  const [initialRoute] = useState(() => readRouteFromLocation(Boolean(loadSession())));
  const [page, setPage] = useState(initialRoute.page);
  const [dir, setDir] = useState(1);
  const [store, setStore] = useState(initialRoute.store);
  const [floor, setFloor] = useState(initialRoute.floor);
  const [layouts, setLayouts] = useState(() => {
    if (isValidStoreFloor(initialRoute.store, initialRoute.floor)) {
      const k = initialRoute.store + "|" + initialRoute.floor;
      return { [k]: seed(k) };
    }
    return {};
  }); // working copy per store|floor
  /*
  const [saved, setSaved] = useState(() => {
    if (isValidStoreFloor(initialRoute.store, initialRoute.floor)) {
      const k = initialRoute.store + "|" + initialRoute.floor;
      return { [k]: seed(k) };
    }
    return {};
  }); // last saved copy per store|floor
  const [editing, setEditing] = useState(null); // rail id in edit mode
  */
  const [toast, setToast] = useState(null);
  /*
  const [shake, setShake] = useState(0);
  const [loading, setLoading] = useState(false);
  const [from, setFrom] = useState(() => isoDate(-30));
  const [to, setTo] = useState(() => isoDate(0));
  const [report, setReport] = useState(() =>
    initialRoute.page === "product" || initialRoute.page === "rail" ? isoDate(-30) + isoDate(0) : null
  );
  const [saving, setSaving] = useState(false);
  const [drag, setDrag] = useState(null); // { p, x, y, fromRail, fromIndex } while dragging a product
  const [over, setOver] = useState(0); // rail id under the pointer while dragging
  const [overSlot, setOverSlot] = useState(null); // { rail, slot } under the pointer while dragging
  const justDragged = useRef(false);
  */
  const toastIdRef = useRef(0);

  const key = store + "|" + floor;
  const cur = layouts[key] || {};
  /*
  const dirty = Boolean(layouts[key] && JSON.stringify(layouts[key]) !== JSON.stringify(saved[key]));
  */

  useEffect(() => {
    document.title = getPageTitle({ page, store, floor /*, editing, dirty */ });
  }, [page, store, floor /*, editing, dirty */]);

  useEffect(() => {
    const onPopState = () => {
      const next = readRouteFromLocation(Boolean(session));
      setDir(-1);
      setPage(next.page);
      if (next.store) setStore(next.store);
      if (next.floor) setFloor(next.floor);
      /* setEditing(null); */
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [session]);

  const ensureSeeded = (s, f) => {
    const k = s + "|" + f;
    if (!layouts[k]) {
      const initial = seed(k); // TODO: load the real layout for this store + floor from your API
      setLayouts((l) => (l[k] ? l : { ...l, [k]: initial }));
      /* setSaved((l) => (l[k] ? l : { ...l, [k]: initial })); */
    }
  };

  /* ---------- actions ---------- */
  const showToast = (m) => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setToast({ m, id });
    setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 2300);
  };

  /*
  const updateRails = (fn) => setLayouts((l) => ({ ...l, [key]: fn(l[key]) }));

  const runReport = () => {
    setLoading(true);
    setReport(from + to);
    setTimeout(() => setLoading(false), 650);
  };
  */

  const navigate = (nextPage, { nextStore = store, nextFloor = floor, activeSession = session /*, railId = null */ } = {}) => {
    const allowedPage = nextPage === "cover" || nextPage === "select" || nextPage === "floor" ? nextPage : "select";
    const targetPage =
      !activeSession && allowedPage !== "cover"
        ? "cover"
        : allowedPage === "floor" && !isValidStoreFloor(nextStore, nextFloor)
          ? "select"
          : allowedPage;

    if (targetPage === "floor") {
      ensureSeeded(nextStore, nextFloor);
    }

    /*
    const targetPage =
      (nextPage === "floor" || nextPage === "setup" || nextPage === "product" || nextPage === "rail") &&
      !isValidStoreFloor(nextStore, nextFloor)
        ? "select"
        : nextPage;

    if (targetPage === "floor" || targetPage === "setup" || targetPage === "product" || targetPage === "rail") {
      ensureSeeded(nextStore, nextFloor);
    }
    */

    setDir((PAGE_ORDER[targetPage] ?? 0) >= (PAGE_ORDER[page] ?? 0) ? 1 : -1);
    setPage(targetPage);
    /* setEditing(railId); */

    const url = buildUrl(targetPage, nextStore, nextFloor);
    if (window.location.pathname + window.location.search !== url) {
      window.history.pushState({ page: targetPage }, "", url);
    }

    /*
    if ((targetPage === "product" || targetPage === "rail") && (!report || targetPage !== page)) {
      runReport();
    }
    */

    window.scrollTo({ top: 0, behavior: "smooth" });
    /*
    if (railId != null && targetPage === "setup") {
      requestAnimationFrame(() => {
        const el = document.getElementById("rail-" + railId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
    */
  };

  const handleAuth = async ({ mode, name, email, role, password, mobileNumber, remember }) => {
    if (mode === "register") {
      let result;
      try {
        result = await registerUser({ name, email, role, password, mobileNumber });
      } catch (err) {
        const error = err?.message || "Registration failed. Please try again.";
        return { ok: false, field: fieldForError(error), error };
      }

      if (!result?.success) {
        const error = result?.message || "Registration failed. Please try again.";
        return { ok: false, field: fieldForError(error), error };
      }

      // Trust the saved row over the form (email is lower-cased server-side)
      const saved = result.user || {};
      const userSession = {
        id: saved.id,
        name: saved.name || name,
        email: saved.email || email,
        role: saved.role || role,
        mobileNumber: saved.mobile_number ?? (mobileNumber || null),
      };

      // Cached so a later sign-in can show the name and role: the login query
      // answers with a token only.
      const nextUsers = [
        ...users.filter((u) => u.email.toLowerCase() !== userSession.email.toLowerCase()),
        userSession,
      ];
      setUsers(nextUsers);
      try {
        localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
      } catch {
        // ignore storage errors
      }

      setSession(userSession);
      saveSession(userSession, remember);
      showToast(`Account created — welcome, ${userSession.name}`);
      navigate("select", { activeSession: userSession });
      return { ok: true };
    }

    let result;
    try {
      result = await loginUser({ email, password });
    } catch (err) {
      const error = err?.message || "Sign in failed. Please try again.";
      return { ok: false, field: fieldForError(error), error };
    }

    if (!result?.success) {
      // One message covers a wrong password and an unknown address alike
      const error = result?.message || "Invalid email or password.";
      return { ok: false, field: fieldForError(error), error };
    }

    // The query returns only the token, so the display name and role come from
    // the row cached at registration -- on another device there is none.
    const cached = users.find((u) => u.email.toLowerCase() === email) || {};
    const userSession = {
      id: cached.id,
      name: cached.name || email.split("@")[0],
      email,
      role: cached.role || "Team Member",
      mobileNumber: cached.mobileNumber ?? null,
      token: result.token,
    };
    setSession(userSession);
    saveSession(userSession, remember);
    showToast(`Welcome back, ${userSession.name}`);
    navigate("select", { activeSession: userSession });
    return { ok: true };
  };

  const handleSignOut = () => {
    setSession(null);
    saveSession(null, true);
    navigate("cover", { activeSession: null });
    showToast("Signed out");
  };

  const switchStore = (newStore) => {
    if (!newStore || newStore === store) return;
    const nextFloor = floorsOf(newStore)[0] || "";
    setStore(newStore);
    setFloor(nextFloor);
    navigate(page, { nextStore: newStore, nextFloor });
    showToast(`Switched to ${newStore}`);
  };

  const switchFloor = (newFloor) => {
    if (!newFloor || newFloor === floor) return;
    setFloor(newFloor);
    navigate(page, { nextStore: store, nextFloor: newFloor });
    showToast(`Switched to ${newFloor}`);
  };

  /*
  const addProduct = (id, p, insertAt = null) => {
    const r = RAILS.find((x) => x.id === id);
    const dest = [...(cur[id] || [])];
    if (dest.length >= r.cap) {
      setShake(id);
      setTimeout(() => setShake(0), 450);
      return showToast("Rail " + id + " is full");
    }
    const idx = insertAt != null && insertAt < dest.length ? insertAt : dest.length;
    dest.splice(idx, 0, p);
    updateRails((l) => ({ ...l, [id]: dest }));
  };

  const dropOnRail = (targetRailId, targetSlot, p, fromRail = null, fromIndex = null) => {
    if (fromRail != null && fromIndex != null) {
      if (targetRailId === fromRail) {
        const list = [...(cur[fromRail] || [])];
        const targetIndex =
          targetSlot != null && targetSlot < list.length ? targetSlot : list.length - 1;
        if (targetIndex === fromIndex || targetIndex < 0) return;
        const [item] = list.splice(fromIndex, 1);
        list.splice(targetIndex, 0, item);
        updateRails((l) => ({ ...l, [fromRail]: list }));
        setEditing(fromRail);
        return;
      }

      const r = RAILS.find((x) => x.id === targetRailId);
      const dest = [...(cur[targetRailId] || [])];
      if (dest.length >= r.cap) {
        setShake(targetRailId);
        setTimeout(() => setShake(0), 450);
        return showToast("Rail " + targetRailId + " is full");
      }
      const src = (cur[fromRail] || []).filter((_, i) => i !== fromIndex);
      const idx = targetSlot != null && targetSlot < dest.length ? targetSlot : dest.length;
      dest.splice(idx, 0, p);
      updateRails((l) => ({ ...l, [fromRail]: src, [targetRailId]: dest }));
      setEditing(targetRailId);
      return;
    }

    setEditing(targetRailId);
    addProduct(targetRailId, p, targetSlot);
  };
  const pickProduct = (p) => {
    if (justDragged.current) return; // ignore the click that follows a drag
    editing == null ? showToast("Drag a product onto a rail, or press Edit VM and click products") : addProduct(editing, p);
  };
  const clearRail = (id) => { updateRails((l) => ({ ...l, [id]: [] })); showToast("Rail " + id + " cleared"); };
  const removeProduct = (id, i) => updateRails((l) => ({ ...l, [id]: l[id].filter((_, j) => j !== i) }));
  const discardChanges = () => {
    if (!saved[key]) return;
    setLayouts((l) => ({ ...l, [key]: saved[key] }));
    setEditing(null);
    showToast("Changes discarded");
  };
  const saveLayout = () => {
    setSaving(true); // TODO: POST layouts[key] to your API here
    setTimeout(() => {
      setSaved((s) => ({ ...s, [key]: layouts[key] }));
      setSaving(false);
      setEditing(null);
      showToast("VM saved for " + store);
    }, 900);
  };

  // Pointer-based drag and drop: works with mouse and touch.
  const startDrag = (e, p, fromRail = null, fromIndex = null) => {
    if (e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY;
    let on = false;
    const targetAt = (x, y) => {
      const el = document.elementFromPoint(x, y);
      const railEl = el && el.closest("[data-rail]");
      if (!railEl) return { rail: 0, slot: null };
      const slotEl = el && el.closest("[data-slot]");
      return {
        rail: +railEl.dataset.rail,
        slot: slotEl && railEl.contains(slotEl) ? +slotEl.dataset.slot : null,
      };
    };
    const move = (ev) => {
      if (!on && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      on = true;
      const hit = targetAt(ev.clientX, ev.clientY);
      setDrag({ p, x: ev.clientX, y: ev.clientY, fromRail, fromIndex });
      setOver(hit.rail);
      setOverSlot(hit.rail && hit.slot != null ? hit : null);
    };
    const finish = (ev) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      if (!on) return;
      justDragged.current = true;
      setTimeout(() => { justDragged.current = false; }, 80);
      const hit = ev.type === "pointerup" ? targetAt(ev.clientX, ev.clientY) : { rail: 0, slot: null };
      setDrag(null);
      setOver(0);
      setOverSlot(null);
      hit.rail
        ? dropOnRail(hit.rail, hit.slot, p, fromRail, fromIndex)
        : showToast(fromRail != null ? "Drop on a rail to move" : "Drop the product on a rail");
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };

  // derived data
  // Demo metrics. Replace with real ROS / ROAS from your API for the chosen date range.
  const metricFor = report
    ? (p) => ({ roas: +(1.2 + hash("a" + p + report) * 5).toFixed(1), ros: Math.round(4 + hash(report + p) * 36) })
    : null;
  */

  const all = RAILS.flatMap((r) => cur[r.id] || []);
  const capTotal = RAILS.reduce((a, r) => a + r.cap, 0);
  const railsUsed = RAILS.filter((r) => (cur[r.id] || []).length).length;
  /*
  const savedRails = saved[key] || {};
  const railsEdited = RAILS.filter((r) => JSON.stringify(cur[r.id]) !== JSON.stringify(savedRails[r.id])).length;
  const counts = {};
  all.forEach((p) => { counts[p] = (counts[p] || 0) + 1; });
  */

  const railProps = (r, big) => ({
    rail: r,
    items: cur[r.id] || [],
    big,
    mode: "setup",
    readOnly: true,
    /*
    editing: editing === r.id,
    metric: big ? metricFor : null,
    loading,
    shaking: shake === r.id,
    over: over === r.id,
    overSlot: overSlot && overSlot.rail === r.id ? overSlot.slot : null,
    dragSource: drag && drag.fromRail === r.id ? drag.fromIndex : null,
    onEdit: (id) => setEditing(editing === id ? null : id),
    onClear: clearRail,
    onDelete: removeProduct,
    onDown: startDrag,
    */
  });

  // shared pieces
  const onLinkNav = (e, targetPage) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(targetPage);
  };

  const storeFloors = floorsOf(store);

  const header = (
    <header className="top">
      <div className="topLeft">
        <Tip text="Go to Store_VM home screen">
          <a
            className="brand"
            href={buildUrl("cover", store, floor)}
            onClick={(e) => onLinkNav(e, "cover")}
          >
            <div className="logo" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="20" height="20" fill="none">
                <path d="M14.2 9C14.2 6.8 18.2 6.8 18.2 9.2C18.2 10.8 16 11.4 16 13.2" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M16 13.4L6.8 20.8C5.9 21.5 6.4 23 7.6 23H24.4C25.6 23 26.1 21.5 25.2 20.8Z" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="brandText">
              <b className="ttl">Store_VM</b>
              <small className="brandSub">Floor Plan</small>
            </div>
          </a>
        </Tip>

        {/*
        {page !== "floor" && (
          <>
            <span className="vdiv" aria-hidden="true" />
            <Tip text="Return to the 2D floor plan overview">
              <button
                type="button"
                className="topBtn"
                onClick={() => navigate("floor")}
              >
                ← Floor Plan
              </button>
            </Tip>
          </>
        )}
        */}
      </div>

      <div className="topMeta">
        <span className="chip">
          <small>Store</small>
          <Tip text="Switch to another store">
            <select
              className="flSel"
              aria-label="Change store"
              value={store}
              onChange={(e) => switchStore(e.target.value)}
            >
              {STORES.map(([name]) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </Tip>
        </span>

        <span className="chip">
          <small>Floor</small>
          {storeFloors.length > 1 ? (
            <Tip text="Switch between floors in this store">
              <select
                className="flSel"
                aria-label="Change floor"
                value={floor}
                onChange={(e) => switchFloor(e.target.value)}
              >
                {storeFloors.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </Tip>
          ) : (
            <b>{floor}</b>
          )}
        </span>

        {session && (
          <Tip text={`Signed in as ${session.name} (${session.role}). Click to sign out`}>
            <button type="button" className="topBtn" onClick={handleSignOut}>
              Sign out
            </button>
          </Tip>
        )}

        {/*
        <span className={"pill" + (dirty ? " dty" : "")}>
          {dirty ? "Unsaved changes" : "All changes saved"}
        </span>

        {(page === "floor" || page === "setup") && (
          <Tip text="Save all rail changes for this store and floor">
            <button
              type="button"
              className="btn md"
              disabled={!dirty || saving}
              onClick={saveLayout}
            >
              {saving ? "Saving..." : "Save VM"}
            </button>
          </Tip>
        )}
        */}
      </div>
    </header>
  );

  const setupKpis = (
    <div className="kp">
      <Kpi index={0} label="Products on floor" value={all.length} pct={(all.length / capTotal) * 100} />
      <Kpi index={1} label="Rails in use" value={railsUsed} suffix="/9" pct={(railsUsed / 9) * 100} />
      <Kpi index={2} label="Space used" value={(all.length / capTotal) * 100} suffix="%" pct={(all.length / capTotal) * 100} />
      <Kpi index={3} label="Total floor capacity" value={capTotal} pct={100} />
      {/*
      <Kpi index={3} label="Rails edited, not saved" value={railsEdited} pct={(railsEdited / 9) * 100} />
      */}
    </div>
  );

  /*
  const reportBar = (
    <div className="tb">
      <div className="tbl"><b>Report period</b><small>Pick dates to see ROS and ROAS</small></div>
      <div className="pre">
        {[7, 30, 90].map((d) => (
          <Tip key={d} text={`Set report window to the last ${d} days`}>
            <button
              type="button"
              className={"ch" + (from === isoDate(-d) && to === isoDate(0) ? " on" : "")}
              onClick={() => { setFrom(isoDate(-d)); setTo(isoDate(0)); }}
            >
              {d} days
            </button>
          </Tip>
        ))}
      </div>
      <label>From<input type="date" className="inp" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      <label>To<input type="date" className="inp" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      <Tip text="Refresh ROS and ROAS metrics for the chosen dates">
        <button type="button" className="btn" onClick={runReport}>Submit</button>
      </Tip>
    </div>
  );

  const panel = <Panel onPick={pickProduct} onDown={startDrag} counts={counts} />;
  */

  /* ---------- pages ---------- */
  let body;
  if (page === "cover" || !session) {
    body = (
      <AuthPage
        session={session}
        onAuth={handleAuth}
        onContinue={() => navigate("select")}
        onSignOut={handleSignOut}
      />
    );
  } else if (page === "select") {
    body = (
      <StoreSelect
        session={session}
        store={store}
        floor={floor}
        onStore={(v) => { const f = floorsOf(v); setStore(v); setFloor(f.length === 1 ? f[0] : ""); }}
        onFloor={setFloor}
        onView={() => navigate("floor", { nextStore: store, nextFloor: floor })}
        onSignOut={handleSignOut}
      />
    );
  } else {
    const pageContent = (
      <>
        {setupKpis}
        <div
          className="card flWrap"
          role="region"
          aria-label="Store floor plan"
          tabIndex={0}
          style={{ overflowX: "auto", padding: 0, border: 0, background: "none" }}
        >
          <div className="fl">
            <div className="door" />
            <div className="tr"><span>Trial rooms</span><div><i /><i /><i /></div></div>
            <div className="cnt">Billing</div>
            <div className="mat">Entrance</div>
            {RAILS.map((r) => <Rail key={r.id} {...railProps(r, false)} />)}
          </div>
        </div>
      </>
    );

    /*
    let pageContent;
    if (page === "floor") {
      pageContent = (
        <>
          {setupKpis}
          <div className="main">
            <div className="side stk">
              <Tip text="Open dedicated rail-by-rail visual merchandising editor">
                <a
                  href={buildUrl("setup", store, floor)}
                  className="btn nbtn"
                  onClick={(e) => onLinkNav(e, "setup")}
                >
                  Set Up VM
                </a>
              </Tip>
              <Tip text="View weekly units sold (ROS) and ROAS for each product">
                <a
                  href={buildUrl("product", store, floor)}
                  className="btn nbtn"
                  onClick={(e) => onLinkNav(e, "product")}
                >
                  Product ROS
                </a>
              </Tip>
              <Tip text="Compare ROAS and ROS performance across all 9 rails">
                <a
                  href={buildUrl("rail", store, floor)}
                  className="btn nbtn"
                  onClick={(e) => onLinkNav(e, "rail")}
                >
                  Rail ROS
                </a>
              </Tip>
            </div>
            <div
              className="card flWrap"
              role="region"
              aria-label="Store floor plan"
              tabIndex={0}
              style={{ overflowX: "auto", padding: 0, border: 0, background: "none" }}
            >
              <div className="fl">
                <div className="door" />
                <div className="tr"><span>Trial rooms</span><div><i /><i /><i /></div></div>
                <div className="cnt">Billing</div>
                <div className="mat">Entrance</div>
                {RAILS.map((r) => <Rail key={r.id} {...railProps(r, false)} />)}
              </div>
            </div>
            {panel}
          </div>
        </>
      );
    } else if (page === "setup") {
      pageContent = (
        <SetupVmPage
          store={store}
          floor={floor}
          cur={cur}
          editing={editing}
          dirty={dirty}
          saving={saving}
          kpis={setupKpis}
          railProps={(r, big) => railProps(r, big, "setup")}
          panel={panel}
          onSelectRail={(id) => setEditing(id)}
          onDiscard={discardChanges}
          onSave={saveLayout}
        />
      );
    } else if (page === "product") {
      pageContent = (
        <ProductRosPage
          store={store}
          floor={floor}
          cur={cur}
          reportBar={reportBar}
          metricFor={metricFor}
          loading={loading}
          onGoSetup={(railId = null) => navigate("setup", { railId })}
        />
      );
    } else {
      pageContent = (
        <RailRosPage
          store={store}
          floor={floor}
          cur={cur}
          reportBar={reportBar}
          metricFor={metricFor}
          loading={loading}
          railProps={(r, big) => railProps(r, big, "rail")}
          onGoSetup={(railId = null) => navigate("setup", { railId })}
        />
      );
    }
    */

    body = (
      <div className="wrap">
        {header}
        <main>{pageContent}</main>
      </div>
    );
  }

  return (
    <div key={page} className="scr" style={{ "--d": dir * 24 + "px" }}>
      {body}
      {/*
      {drag && (
        <div className="ghost" style={{ transform: `translate(${drag.x}px,${drag.y}px) translate(-50%,-25%) rotate(-6deg)` }}>
          <Garment product={PR[drag.p]} />
        </div>
      )}
      */}
      {toast && <div className="toast" key={toast.id} role="status">{toast.m}</div>}
    </div>
  );
}
