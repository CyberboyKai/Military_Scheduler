"use client";

import { useMemo } from "react";

interface Person {
  id: string;
  name: string;
  rank: string;
}

interface Assignment {
  personnel: Person;
  position: number;
}

interface Slot {
  id: string;
  date: string;
  slotIndex: number;
  isHighWeight: boolean;
  assignments: Assignment[];
}

interface Props {
  slots: Slot[];
  personnel: Person[];
}

export default function DutyStats({ slots, personnel }: Props) {
  const stats = useMemo(() => {
    const counts: Record<string, { total: number; highWeight: number; name: string; rank: string }> = {};
    personnel.forEach((p) => {
      counts[p.id] = { total: 0, highWeight: 0, name: p.name, rank: p.rank };
    });

    for (const slot of slots) {
      for (const a of slot.assignments) {
        if (counts[a.personnel.id]) {
          counts[a.personnel.id].total++;
          if (slot.isHighWeight) counts[a.personnel.id].highWeight++;
        }
      }
    }

    return Object.entries(counts)
      .map(([id, c]) => ({ id, ...c }))
      .sort((a, b) => b.total - a.total);
  }, [slots, personnel]);

  if (stats.length === 0) return null;

  const maxTotal = Math.max(...stats.map((s) => s.total), 1);

  return (
    <div className="relative bg-gray-900/90 border border-gray-700/70 rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
      {/* Flag stripe top accent */}
      <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-xl flag-stripe opacity-60" />

      <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-gold-400 drop-shadow-[0_0_6px_rgba(212,175,55,0.5)]">◆</span>
        <span className="font-crimson text-lg tracking-wide">Duty Distribution</span>
      </h2>

      <div className="space-y-3">
        {stats.map((s) => (
          <div key={s.id}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-white flex items-center gap-1.5">
                {s.rank && (
                  <span className="bg-gold-950/70 text-gold-400 font-mono text-xs px-1.5 py-0.5 rounded border border-gold-800/50 leading-none">
                    {s.rank}
                  </span>
                )}
                {s.name}
              </span>
              <div className="flex gap-2 text-xs text-right font-mono">
                <span className="text-gray-500">{s.total} shifts</span>
                {s.highWeight > 0 && (
                  <span className="text-crimson-400 font-semibold">★{s.highWeight}</span>
                )}
              </div>
            </div>
            <div className="h-2 bg-gray-800/80 rounded-full overflow-hidden border border-gray-700/30">
              <div
                className="h-full rounded-full progress-shimmer"
                style={{
                  width: `${(s.total / maxTotal) * 100}%`,
                  background: "linear-gradient(90deg, #7a5e18, #d4af37)",
                  minWidth: s.total > 0 ? "4px" : "0",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
