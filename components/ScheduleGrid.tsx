"use client";

import { useState, useMemo } from "react";
import { TIME_SLOTS } from "@/lib/constants";
import SlotEditor from "./SlotEditor";

interface Person {
  id: string;
  name: string;
  rank: string;
}

interface Assignment {
  id: string;
  position: number;
  personnel: Person;
}

interface Slot {
  id: string;
  date: string;
  slotIndex: number;
  isHighWeight: boolean;
  assignments: Assignment[];
}

interface Props {
  scheduleId?: string;
  slots: Slot[];
  personnel: Person[];
  onSlotUpdate: (slotId: string, personnelIds: string[]) => Promise<void>;
}

export default function ScheduleGrid({
  slots,
  personnel,
  onSlotUpdate,
}: Props) {
  const [editingSlot, setEditingSlot] = useState<Slot | null>(null);

  const byDate = useMemo(() => {
    const map: Record<string, Slot[]> = {};
    for (const slot of slots) {
      if (!map[slot.date]) map[slot.date] = [];
      map[slot.date].push(slot);
    }
    return map;
  }, [slots]);

  const dates = Object.keys(byDate).sort();

  if (dates.length === 0) {
    return (
      <div className="text-center text-gray-600 py-12 font-mono">
        No schedule generated yet.
      </div>
    );
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            {/* Flag stripe across table header */}
            <tr>
              <td colSpan={99} className="p-0">
                <div className="h-[3px] flag-stripe opacity-60 w-full" />
              </td>
            </tr>
            <tr className="bg-gradient-to-b from-[#0e1a2d] to-[#0a1826] border-b-2 border-gray-700/80">
              <th className="text-left text-white font-semibold px-4 py-3 border-r border-gray-700/50 whitespace-nowrap w-28 uppercase tracking-widest text-xs font-mono">
                Date
              </th>
              {TIME_SLOTS.map((ts) => (
                <th
                  key={ts.index}
                  className={`text-center text-xs font-semibold px-2 py-3 border-r border-gray-700/40 whitespace-nowrap font-mono ${
                    ts.index === 1 || ts.index === 2
                      ? "text-crimson-400 bg-crimson-950/30"
                      : "text-gray-500"
                  }`}
                >
                  {ts.label}
                  {(ts.index === 1 || ts.index === 2) && (
                    <span className="block text-crimson-500 text-[10px] font-bold mt-0.5">★HW</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dates.map((date, rowIdx) => (
              <tr
                key={date}
                className={`border-b border-gray-800/50 hover:brightness-[1.15] transition-all ${
                  rowIdx % 2 === 0 ? "bg-gray-900/80" : "bg-gray-850"
                }`}
              >
                <td className="px-4 py-3 border-r border-gray-700/30 text-gray-500 font-mono text-xs whitespace-nowrap">
                  {formatDate(date)}
                </td>
                {(byDate[date] ?? [])
                  .sort((a, b) => a.slotIndex - b.slotIndex)
                  .map((slot) => (
                    <td
                      key={slot.id}
                      className={`border-r border-gray-700/20 px-1 py-1.5 text-center align-top cursor-pointer transition-all group ${
                        slot.isHighWeight
                          ? "bg-crimson-950/15 hover:bg-crimson-950/35"
                          : "hover:bg-[#1d3050]/40"
                      }`}
                      onClick={() => setEditingSlot(slot)}
                      title="Click to edit"
                    >
                      {slot.assignments.length === 0 ? (
                        <span className="text-gray-700 text-xs group-hover:text-gray-500 transition-colors">—</span>
                      ) : (
                        slot.assignments.map((a) => (
                          <div key={a.id} className="text-xs leading-tight py-0.5">
                            <span className="text-gold-500 font-mono">
                              {a.personnel.rank ? a.personnel.rank + " " : ""}
                            </span>
                            <span className="text-gray-200">{a.personnel.name}</span>
                          </div>
                        ))
                      )}
                    </td>
                  ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingSlot && (
        <SlotEditor
          slot={editingSlot}
          personnel={personnel}
          onSave={async (ids) => {
            await onSlotUpdate(editingSlot.id, ids);
            setEditingSlot(null);
          }}
          onClose={() => setEditingSlot(null)}
        />
      )}
    </>
  );
}
