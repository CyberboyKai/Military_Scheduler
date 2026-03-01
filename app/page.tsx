"use client";

import { useEffect, useState, useCallback } from "react";
import PersonnelManager from "@/components/PersonnelManager";
import ScheduleGrid from "@/components/ScheduleGrid";
import GenerateModal from "@/components/GenerateModal";
import ExportButton from "@/components/ExportButton";
import DutyStats from "@/components/DutyStats";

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

interface Schedule {
  id: string;
  month: number;
  year: number;
  title: string;
  slots: Slot[];
}

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

export default function HomePage() {
  const [personnel, setPersonnel] = useState<Person[]>([]);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [showGenModal, setShowGenModal] = useState(false);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [activeTab, setActiveTab] = useState<"schedule" | "stats">("schedule");

  useEffect(() => {
    fetch("/api/personnel")
      .then((r) => r.json())
      .then(setPersonnel)
      .catch(console.error);
  }, []);

  const addPersonnel = useCallback(async (name: string, rank: string) => {
    const res = await fetch("/api/personnel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, rank }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to add");
    }
    const person = await res.json();
    setPersonnel((prev) => [...prev, person]);
  }, []);

  const removePersonnel = useCallback(async (id: string) => {
    const res = await fetch(`/api/personnel/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to remove");
    setPersonnel((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const generateSchedule = useCallback(
    async (month: number, year: number, title: string) => {
      setLoadingSchedule(true);
      try {
        const res = await fetch("/api/schedules/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ month, year, title }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to generate");
        }
        const { id } = await res.json();
        const schedRes = await fetch(`/api/schedules/${id}`);
        const sched = await schedRes.json();
        setSchedule(sched);
      } finally {
        setLoadingSchedule(false);
      }
    },
    []
  );

  const updateSlot = useCallback(
    async (slotId: string, personnelIds: string[]) => {
      if (!schedule) return;
      const res = await fetch(
        `/api/schedules/${schedule.id}/slots/${slotId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ personnelIds }),
        }
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update slot");
      }
      const updatedSlot = await res.json();
      setSchedule((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          slots: prev.slots.map((s) =>
            s.id === slotId ? { ...updatedSlot } : s
          ),
        };
      });
    },
    [schedule]
  );

  const scheduleTitle =
    schedule?.title ||
    (schedule
      ? `Duty Schedule – ${MONTH_NAMES[schedule.month - 1]} ${schedule.year}`
      : "");

  return (
    <div className="p-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-crimson font-bold text-gradient-flag tracking-wide">
            Duty Scheduler
          </h1>
          {schedule && (
            <p className="text-gray-500 text-sm mt-1 font-mono tracking-wide">{scheduleTitle}</p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowGenModal(true)}
            disabled={loadingSchedule || personnel.length < 2}
            className="flex items-center gap-2 bg-gradient-to-r from-[#254367] to-[#15263a] hover:from-[#355e92] hover:to-[#254367] disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition-all border border-gold-700/30 hover:border-gold-600/50 hover:shadow-glow-gold shadow-inner-light"
            title={personnel.length < 2 ? "Add at least 2 personnel first" : ""}
          >
            {loadingSchedule ? (
              <>
                <span className="animate-spin inline-block">⟳</span> Generating…
              </>
            ) : (
              <><span className="text-gold-400">⚡</span> Auto-Generate Schedule</>
            )}
          </button>
          {schedule && (
            <ExportButton scheduleId={schedule.id} scheduleTitle={scheduleTitle} />
          )}
        </div>
      </div>

      {personnel.length < 2 && !schedule && (
        <div className="flex items-center gap-3 bg-crimson-950/40 border border-crimson-700/50 rounded-xl px-4 py-3 text-red-300 text-sm mb-6">
          <span className="text-crimson-400 text-base shrink-0">⚠</span>
          <span>Add at least 2 soldiers to the roster before generating a schedule.</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
        {/* Left sidebar */}
        <div className="space-y-5">
          <PersonnelManager
            personnel={personnel}
            onAdd={addPersonnel}
            onRemove={removePersonnel}
          />
          {schedule && (
            <DutyStats slots={schedule.slots} personnel={personnel} />
          )}
        </div>

        {/* Main content */}
        <div className="relative bg-gray-900/90 border border-gray-700/70 rounded-xl overflow-hidden shadow-[0_4px_32px_rgba(0,0,0,0.5)]">
          {/* Red/white/blue card top accent */}
          <div className="absolute top-0 inset-x-0 h-[2px] flag-stripe opacity-50" />

          {schedule ? (
            <>
              {/* Tabs */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-700/70 bg-gray-900/60">
                <div className="flex gap-1">
                  <button
                    onClick={() => setActiveTab("schedule")}
                    className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-all ${
                      activeTab === "schedule"
                        ? "bg-gray-800/80 text-white border-b-2 border-[#B22234]"
                        : "text-gray-500 hover:text-white hover:bg-gray-800/40"
                    }`}
                  >
                    Schedule Grid
                  </button>
                  <button
                    onClick={() => setActiveTab("stats")}
                    className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-all ${
                      activeTab === "stats"
                        ? "bg-gray-800/80 text-white border-b-2 border-[#B22234]"
                        : "text-gray-500 hover:text-white hover:bg-gray-800/40"
                    }`}
                  >
                    Stats View
                  </button>
                </div>
                <div className="text-xs text-gray-600 font-mono">
                  Click cell to edit ·{" "}
                  <span className="text-crimson-400 font-semibold">★HW</span> = High-Weight
                </div>
              </div>

              {activeTab === "schedule" && (
                <div className="overflow-auto">
                  <ScheduleGrid
                    scheduleId={schedule.id}
                    slots={schedule.slots}
                    personnel={personnel}
                    onSlotUpdate={updateSlot}
                  />
                </div>
              )}

              {activeTab === "stats" && (
                <div className="p-5">
                  <PersonnelStatsTable
                    slots={schedule.slots}
                    personnel={personnel}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center px-6">
              <div className="w-16 h-16 bg-gray-800/60 border border-gray-700/50 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-inner-light">
                📋
              </div>
              <h3 className="text-xl font-crimson font-bold text-white mb-2">
                No Schedule Generated
              </h3>
              <p className="text-gray-500 text-sm max-w-sm">
                Add soldiers to the roster and click{" "}
                <strong className="text-gold-400">Auto-Generate Schedule</strong>{" "}
                to create a monthly duty schedule.
              </p>
            </div>
          )}
        </div>
      </div>

      {showGenModal && (
        <GenerateModal
          onGenerate={generateSchedule}
          onClose={() => setShowGenModal(false)}
        />
      )}
    </div>
  );
}

function PersonnelStatsTable({
  slots,
  personnel,
}: {
  slots: Slot[];
  personnel: Person[];
}) {
  const stats = personnel.map((p) => {
    const mySlots = slots.filter((s) =>
      s.assignments.some((a) => a.personnel.id === p.id)
    );
    const hwSlots = mySlots.filter((s) => s.isHighWeight);
    return {
      ...p,
      total: mySlots.length,
      highWeight: hwSlots.length,
      normal: mySlots.length - hwSlots.length,
    };
  });

  stats.sort((a, b) => b.total - a.total);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700/70">
            <th className="text-left text-gray-500 font-semibold py-2 pr-4 uppercase tracking-widest text-xs font-mono">Soldier</th>
            <th className="text-center text-gray-500 font-semibold py-2 px-4 uppercase tracking-widest text-xs font-mono">Total Shifts</th>
            <th className="text-center text-gray-500 font-semibold py-2 px-4 uppercase tracking-widest text-xs font-mono">Normal</th>
            <th className="text-center text-crimson-400 font-semibold py-2 px-4 uppercase tracking-widest text-xs font-mono">★ High-Weight</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((s) => (
            <tr key={s.id} className="border-b border-gray-800/60 hover:bg-gray-800/30 transition-colors">
              <td className="py-3 pr-4">
                <span className="bg-gold-950/70 text-gold-400 font-mono text-xs px-1.5 py-0.5 rounded border border-gold-800/50 mr-2">
                  {s.rank || "—"}
                </span>
                <span className="text-white">{s.name}</span>
              </td>
              <td className="text-center text-white font-semibold py-3 px-4">{s.total}</td>
              <td className="text-center text-gray-400 py-3 px-4">{s.normal}</td>
              <td className="text-center text-crimson-400 font-semibold py-3 px-4">
                {s.highWeight > 0 ? `★ ${s.highWeight}` : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
