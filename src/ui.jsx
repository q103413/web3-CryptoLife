import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
export function useSaved(name, initial) {
  const [v, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(name)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(name, JSON.stringify(v));
    } catch {}
  }, [v, name]);
  return [v, set];
}
export function Modal({ title, children, close, wide = false }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "wide" : ""}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="modalhead">
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export const num = (n, d = 2) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
export const money = (n, d = 2) =>
  (n < 0 ? "−" : "") + "$" + num(Math.abs(n), d);
export const fmt = (n) =>
  n >= 1e9
    ? money(n / 1e9) + "B"
    : n >= 1e6
      ? money(n / 1e6) + "M"
      : n >= 1000
        ? money(n / 1000, 1) + "K"
        : money(n);
export function Tabs({ list, value, set }) {
  return (
    <div className="tabs">
      {list.map((s, i) => (
        <button
          key={i}
          className={i === value ? "active" : ""}
          onClick={() => set(i)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
export function rand(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function useToast() {
  const [text, say] = useState(""),
    timer = useRef();
  function notify(s) {
    say(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 2400);
  }
  return [
    text && (
      <div role="status" className="toast">
        {text}
      </div>
    ),
    notify,
  ];
}
