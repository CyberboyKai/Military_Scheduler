"use client";

import { useState } from "react";
import { TIME_SLOTS } from "@/lib/constants";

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
  slot: Slot;
  personnel: Person[];
  onSave: (personnelIds: string[]) => Promise<void>;
  onClose: () => void;
}

export default function SlotEditor({ slot, personnel, onSave, onClose }: Props) {
  const currentIds = slot.assignments
    .sort((a, b) => a.position - b.position)
    .map((a) => a.personnel.id);

  const [selected, setSelected] = useState<[string, string]>([
    currentIds[0] ?? "",
    currentIds[1] ?? "",
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const timeSlot = TIME_SLOTS[slot.slotIndex];

  function toggle(personId: string, position: 0 | 1) {
    setSelected((prev) => {
      const next: [string, string] = [...prev] as [string, string];
      next[position] = personId;
      return next;
    });
  }

  async function handleSave() {
    if (!selected[0] || !selected[1]) {
      setError("Please select 2 personnel");
      return;
    }
    if (selected[0] === selected[1]) {
      setError("Cannot assign the same person twice");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(selected);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
      setSaving(false);
    }
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative bg-gray-900/95 border border-gray-700/70 rounded-xl w-full max-w-md shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
        {/* Flag stripe accent — full red for HW, tricolor for normal */}
        {slot.isHighWeight ? (
          <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-xl bg-[#B22234] opacity-80" />
        ) : (
          <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-xl flag-stripe opacity-70" />
        )}

        <div className="flex items-center justify-between p-5 border-b border-gray-700/60">
          <div>
            <h3 className="font-crimson font-bold text-white text-xl tracking-wide">Edit Duty Slot</h3>
            <p className="text-gray-500 text-sm mt-0.5 font-mono">
              {formatDate(slot.date)} &mdash;{" "}
              <span className={slot.isHighWeight ? "text-crimson-400 font-semibold" : "text-gold-500"}>
                {timeSlot?.label}
                {slot.isHighWeight && " ★ High-Weight"}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-white text-lg font-bold transition-colors w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-800/80"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-4">
          {([0, 1] as const).map((pos) => (
            <div key={pos}>
              <label className="block text-gray-500 text-xs font-semibold uppercase tracking-widest mb-2 font-mono">
                Soldier {pos + 1}
              </label>
              <select
                value={selected[pos]}
                onChange={(e) => toggle(e.target.value, pos)}
                className="w-full bg-gray-800/80 border border-gray-700/80 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-gold-600/60 transition-all"
              >
                <option value="">— Select —</option>
                {personnel.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.rank ? `${p.rank} ` : ""}{p.name}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {error && <p className="text-crimson-400 text-sm">{error}</p>}

          {slot.isHighWeight && (
            <div className="bg-crimson-950/40 border border-crimson-700/50 rounded-lg px-3 py-2.5 text-red-300/80 text-xs leading-relaxed">
              ★ High-weight slot (late night). The auto-scheduler avoids
              repeating these for the same soldier.
            </div>
          )}
        </div>

        <div className="flex gap-3 p-5 border-t border-gray-700/60">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700/50 text-gray-400 font-semibold py-2.5 rounded-lg text-sm transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-gradient-to-r from-[#254367] to-[#15263a] hover:from-[#355e92] hover:to-[#254367] disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 text-white font-semibold py-2.5 rounded-lg text-sm transition-all border border-gold-700/30 hover:border-gold-600/50 hover:shadow-glow-gold shadow-inner-light"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
