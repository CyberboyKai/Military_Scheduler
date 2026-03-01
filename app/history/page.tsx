"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ExportButton from "@/components/ExportButton";
import ScheduleGrid from "@/components/ScheduleGrid";
import DutyStats from "@/components/DutyStats";

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

interface ScheduleSummary {
  id: string;
  month: number;
  year: number;
  title: string;
  createdAt: string;
  _count: { slots: number };
}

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

interface FullSchedule {
  id: string;
  month: number;
  year: number;
  title: string;
  slots: Slot[];
}

export default function HistoryPage() {
  const [schedules, setSchedules] = useState<ScheduleSummary[]>([]);
  const [personnel, setPersonnel] = useState<Person[]>([]);
  const [selected, setSelected] = useState<FullSchedule | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/schedules").then((r) => r.json()),
      fetch("/api/personnel").then((r) => r.json()),
    ])
      .then(([scheds, people]) => {
        setSchedules(scheds);
        setPersonnel(people);
      })
      .catch(console.error);
  }, []);

  async function loadSchedule(id: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/schedules/${id}`);
      const data = await res.json();
      setSelected(data);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSchedule(id: string) {
    if (!confirm("Delete this schedule? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await fetch(`/api/schedules/${id}`, { method: "DELETE" });
      setSchedules((prev) => prev.filter((s) => s.id !== id));
      if (selected?.id === id) setSelected(null);
    } finally {
      setDeleting(null);
    }
  }

  const scheduleTitle = (s: { title: string; month: number; year: number }) =>
    s.title || `Duty Schedule – ${MONTH_NAMES[s.month - 1]} ${s.year}`;

  return (
    <div className="p-6 max-w-[1800px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-crimson font-bold text-gradient-flag tracking-wide">
            Schedule History
          </h1>
          <p className="text-gray-600 text-sm mt-1 font-mono">
            {schedules.length} saved schedule{schedules.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700/50 text-gray-400 font-semibold px-4 py-2.5 rounded-lg text-sm transition-all"
        >
          ← Back to Scheduler
        </Link>
      </div>

      {schedules.length === 0 ? (
        <div className="relative bg-gray-900/90 border border-gray-700/70 rounded-xl flex flex-col items-center justify-center py-24 text-center shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
          <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-xl flag-stripe opacity-50" />
          <div className="text-4xl mb-4">🗂</div>
          <h3 className="text-xl font-crimson font-bold text-white mb-2">No History Yet</h3>
          <p className="text-gray-500 text-sm">
            Generate a schedule from the{" "}
            <Link href="/" className="text-gold-400 hover:underline">
              Scheduler page
            </Link>{" "}
            to see it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr] gap-6">
          {/* Sidebar: list */}
          <div className="space-y-3">
            {schedules.map((s) => (
              <div
                key={s.id}
                className={`relative bg-gray-900/90 border rounded-xl p-4 cursor-pointer transition-all group shadow-[0_2px_12px_rgba(0,0,0,0.3)] ${
                  selected?.id === s.id
                    ? "border-gold-700/60 ring-1 ring-gold-700/20 bg-[#0e1a2d]/80"
                    : "border-gray-700/60 hover:border-gray-600/80"
                }`}
                onClick={() => loadSchedule(s.id)}
              >
                {selected?.id === s.id && (
                  <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-xl flag-stripe opacity-70" />
                )}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-white font-semibold text-sm font-crimson tracking-wide">
                      {MONTH_NAMES[s.month - 1]} {s.year}
                    </h3>
                    {s.title && (
                      <p className="text-gray-500 text-xs mt-0.5 truncate max-w-[200px]">
                        {s.title}
                      </p>
                    )}
                    <p className="text-gray-700 text-xs mt-1 font-mono">
                      {s._count.slots} slots ·{" "}
                      {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSchedule(s.id);
                    }}
                    disabled={deleting === s.id}
                    className="text-gray-700 hover:text-crimson-400 transition-colors opacity-0 group-hover:opacity-100 text-sm ml-2"
                    title="Delete"
                  >
                    {deleting === s.id ? "…" : "✕"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Main: schedule view */}
          <div className="relative bg-gray-900/90 border border-gray-700/70 rounded-xl overflow-hidden shadow-[0_4px_32px_rgba(0,0,0,0.5)]">
            <div className="absolute top-0 inset-x-0 h-[2px] flag-stripe opacity-50" />

            {loading ? (
              <div className="flex items-center justify-center py-24 text-gray-600 font-mono">
                <span className="animate-spin mr-2">⟳</span> Loading schedule…
              </div>
            ) : selected ? (
              <>
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-700/60 bg-gray-900/60">
                  <div>
                    <h2 className="text-white font-crimson font-bold text-lg tracking-wide">
                      {scheduleTitle(selected)}
                    </h2>
                    <p className="text-gray-600 text-xs mt-0.5 font-mono">
                      {selected.slots.length} slots · Read-only view
                    </p>
                  </div>
                  <ExportButton
                    scheduleId={selected.id}
                    scheduleTitle={scheduleTitle(selected)}
                  />
                </div>
                <div className="p-5 border-b border-gray-700/60">
                  <DutyStats slots={selected.slots} personnel={personnel} />
                </div>
                <div className="overflow-auto">
                  <ScheduleGrid
                    scheduleId={selected.id}
                    slots={selected.slots}
                    personnel={personnel}
                    onSlotUpdate={async () => {}}
                  />
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center px-6">
                <div className="text-4xl mb-4">👈</div>
                <h3 className="text-xl font-crimson font-bold text-white mb-2">
                  Select a Schedule
                </h3>
                <p className="text-gray-500 text-sm">
                  Click a schedule from the list to view its details.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
