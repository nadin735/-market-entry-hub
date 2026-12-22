// Direkter PDF Download: rendert das vorhandene Druckdokument und verteilt es auf A4 Seiten.
export async function downloadPdf(mode, name) {
  const source = document.querySelector(`.print-doc[data-print-mode="${mode}"]`);
  if (!source) return;
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  const box = document.createElement("div");
  box.dir = source.closest("[dir]")?.dir || "ltr";
  box.style.cssText = `position:fixed;left:-10000px;top:0;width:760px;padding:8px;background:#fff;color:#111;font-family:${getComputedStyle(source).fontFamily}`;
  const copy = source.cloneNode(true);
  copy.style.display = "block";
  box.appendChild(copy);
  document.body.appendChild(box);
  // html2canvas zerlegt arabische Schrift bei Buchstabenabstand
  box.querySelectorAll("*").forEach((e) => { e.style.letterSpacing = "normal"; });
  try {
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const margin = 12, width = 210 - 2 * margin, height = 297 - 2 * margin;
    const scale = 2;
    const canvas = await html2canvas(box, { scale, backgroundColor: "#ffffff" });
    const pagePx = Math.floor((canvas.width * height) / width);
    // Seitenumbruch an Blockgrenzen, damit keine Zeile zerschnitten wird
    const top = box.getBoundingClientRect().top;
    const cuts = [...box.querySelectorAll("p,li,tr,h1,h2,h3,h4,svg")].map((e) => Math.round((e.getBoundingClientRect().top - top) * scale) - 4).sort((a, b) => a - b);
    let y = 0, page = 0;
    while (y < canvas.height - 8) {
      let end = Math.min(y + pagePx, canvas.height);
      if (end < canvas.height) {
        const cut = cuts.filter((c) => c > y + pagePx * 0.5 && c <= end).pop();
        if (cut) end = cut;
      }
      const part = document.createElement("canvas");
      part.width = canvas.width;
      part.height = end - y;
      part.getContext("2d").drawImage(canvas, 0, y, canvas.width, end - y, 0, 0, canvas.width, end - y);
      if (page++) pdf.addPage();
      pdf.addImage(part.toDataURL("image/jpeg", 0.92), "JPEG", margin, margin, width, ((end - y) * width) / canvas.width);
      y = end;
    }
    pdf.save(`${name.replace(/[^\p{L}\p{N}]+/gu, "_")}_${mode}.pdf`);
  } finally {
    box.remove();
  }
}
