import { Children, cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function Tip({ text, children }) {
  const tipId = useId();
  const [phase, setPhase] = useState("idle"); // idle | entering | open | leaving
  const [anchorEl, setAnchorEl] = useState(null);
  const [coords, setCoords] = useState(null);
  const tipRef = useRef(null);

  const child = Children.only(children);
  const open = phase === "open" || phase === "leaving";

  useEffect(() => {
    if (phase === "entering") {
      const t = setTimeout(() => setPhase("open"), 180);
      return () => clearTimeout(t);
    }
    if (phase === "leaving") {
      const t = setTimeout(() => {
        setPhase("idle");
        setCoords(null);
      }, 90);
      return () => clearTimeout(t);
    }
  }, [phase]);

  useLayoutEffect(() => {
    if (!open || !anchorEl || !tipRef.current) return;
    const update = () => {
      if (!anchorEl || !tipRef.current) return;
      const rect = anchorEl.getBoundingClientRect();
      const tw = tipRef.current.offsetWidth;
      const th = tipRef.current.offsetHeight;
      const placeBottom = rect.top < th + 14;
      const rawLeft = rect.left + rect.width / 2 - tw / 2;
      const left = Math.min(Math.max(rawLeft, 8), Math.max(8, window.innerWidth - tw - 8));
      const top = placeBottom ? rect.bottom + 8 : rect.top - th - 8;
      setCoords({ left, top });
    };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, anchorEl, text]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setPhase("idle");
        setCoords(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!text) return child;

  const existingDesc = child.props["aria-describedby"];
  const describedBy = open
    ? existingDesc
      ? `${existingDesc} ${tipId}`
      : tipId
    : existingDesc;

  const enhanced = cloneElement(child, {
    "aria-describedby": describedBy,
    onMouseEnter: (e) => {
      child.props.onMouseEnter?.(e);
      if (!e.currentTarget.disabled) {
        setAnchorEl(e.currentTarget);
        setPhase((p) => (p === "open" || p === "leaving" ? "open" : "entering"));
      }
    },
    onMouseLeave: (e) => {
      child.props.onMouseLeave?.(e);
      setPhase((p) => (p === "open" ? "leaving" : "idle"));
    },
    onFocus: (e) => {
      child.props.onFocus?.(e);
      if (!e.currentTarget.disabled) {
        setAnchorEl(e.currentTarget);
        setPhase("open");
      }
    },
    onBlur: (e) => {
      child.props.onBlur?.(e);
      setPhase("idle");
      setCoords(null);
    },
    onPointerDown: (e) => {
      child.props.onPointerDown?.(e);
      setPhase("idle");
      setCoords(null);
    },
  });

  return (
    <>
      {enhanced}
      {open &&
        createPortal(
          <div
            ref={tipRef}
            id={tipId}
            role="tooltip"
            className="tipPop"
            style={{
              left: coords ? coords.left + "px" : "0px",
              top: coords ? coords.top + "px" : "0px",
              visibility: coords ? "visible" : "hidden",
            }}
            onMouseEnter={() => setPhase("open")}
            onMouseLeave={() => setPhase("leaving")}
          >
            {text}
          </div>,
          document.body
        )}
    </>
  );
}
