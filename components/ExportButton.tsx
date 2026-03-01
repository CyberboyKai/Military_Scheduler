"use client";

import { useState } from "react";

interface Props {
  scheduleId: string;
  scheduleTitle: string;
}

export default function ExportButton({ scheduleId, scheduleTitle }: Props) {
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch(`/api/export/${scheduleId}`);
      if (!res.ok) throw new Error("Failed to fetch schedule data");
      const data = await res.json();

      const jsPDFModule = await import("jspdf");
      const jsPDF = jsPDFModule.default;
      const autoTableModule = await import("jspdf-autotable");
      const autoTable = autoTableModule.default;

      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a3" });

      doc.setFontSize(18);
      doc.setTextColor(20, 83, 45);
      doc.text(data.title, 14, 18);

      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 26);

      const timeSlotLabels = [
        "00–02","02–04","04–06","06–08","08–10","10–12",
        "12–14","14–16","16–18","18–20","20–22","22–24",
      ];

      const head = [["Date", ...timeSlotLabels]];

      const dates = Object.keys(data.byDate).sort();
      const body = dates.map((date) => {
        const d = new Date(date + "T00:00:00");
        const label = d.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        });

        const slotData = data.byDate[date] as {
          slotIndex: number;
          label: string;
          isHighWeight: boolean;
          personnel: string[];
        }[];

        const row: string[] = [label];
        for (let i = 0; i < 12; i++) {
          const slot = slotData.find((s) => s.slotIndex === i);
          row.push(slot ? slot.personnel.join("\n") : "—");
        }
        return row;
      });

      autoTable(doc, {
        head,
        body,
        startY: 32,
        styles: {
          fontSize: 7,
          cellPadding: 2,
          overflow: "linebreak",
          halign: "center",
          valign: "middle",
        },
        headStyles: {
          fillColor: [21, 38, 58],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        columnStyles: {
          0: { halign: "left", cellWidth: 22 },
          2: { fillColor: [253, 232, 232] },
          3: { fillColor: [253, 232, 232] },
        },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        didParseCell: (data) => {
          if (data.row.index % 2 === 0 && data.column.index > 0) {
            // keep default
          }
        },
      });

      const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY ?? 200;
      doc.setFontSize(8);
      doc.setTextColor(180, 10, 48);
      doc.text("★ Highlighted columns (02–04, 04–06) are HIGH-WEIGHT night slots", 14, finalY + 8);

      doc.save(`${scheduleTitle.replace(/\s+/g, "_")}.pdf`);
    } catch (err) {
      console.error(err);
      alert("PDF export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="flex items-center gap-2 bg-gradient-to-r from-[#1d3557] to-[#15263a] hover:from-[#254367] hover:to-[#1d3557] disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition-all border border-[#355e92]/30 hover:border-[#355e92]/50 hover:shadow-glow-navy shadow-inner-light"
    >
      {exporting ? (
        <>
          <span className="animate-spin">⟳</span> Exporting…
        </>
      ) : (
        <>
          <span className="text-gold-500">⬇</span> Export PDF
        </>
      )}
    </button>
  );
}
