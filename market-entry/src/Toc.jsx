import React, { useEffect, useState } from "react";

// Sprungleiste für die lange Ergebnisseite: liest die sichtbaren Zwischenüberschriften ein.
export function Toc({ lang, bg, ink, line }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const t = setTimeout(() => {
      const heads = [...document.querySelectorAll('[role="main"] h2, [role="main"] h3')].filter((h) => h.offsetParent && !h.closest(".print-doc"));
      setItems(heads.map((h, i) => { h.id = h.id || `abschnitt${i}`; h.style.scrollMarginTop = "56px"; return { id: h.id, label: h.firstChild?.textContent?.trim() || h.textContent.trim() }; }).filter((x) => x.label));
    }, 300);
    return () => clearTimeout(t);
  }, [lang]);
  if (!items.length) return null;
  return (
    <nav className="no-print" data-testid="toc" aria-label={lang === "de" ? "Sprungleiste" : lang === "ar" ? "محتويات الصفحة" : "On this page"} style={{ position: "sticky", top: 0, zIndex: 30, background: bg, borderBottom: `1px solid ${line}`, display: "flex", gap: 18, overflowX: "auto", padding: "10px 0", marginBottom: 16 }}>
      {items.map((x) => (
        <button key={x.id} type="button" onClick={() => document.getElementById(x.id)?.scrollIntoView({ behavior: "smooth" })} style={{ whiteSpace: "nowrap", fontSize: 12.5, color: ink, padding: "4px 0" }}>{x.label}</button>
      ))}
    </nav>
  );
}
