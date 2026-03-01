"use client";

import { useState } from "react";

interface Props {
  onGenerate: (month: number, year: number, title: string) => Promise<void>;
  onClose: () => void;
}

export default function GenerateModal({ onGenerate, onClose }: Props) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const monthNames = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await onGenerate(month, year, title);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative bg-gray-900/95 border border-gray-700/70 rounded-xl w-full max-w-sm shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
        {/* Flag stripe top accent */}
        <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-xl flag-stripe opacity-70" />

        <div className="flex items-center justify-between p-5 border-b border-gray-700/60">
          <div className="flex items-center gap-2.5">
            <span className="text-gold-400 text-lg drop-shadow-[0_0_6px_rgba(212,175,55,0.5)]">★</span>
            <h3 className="font-crimson font-bold text-white text-xl tracking-wide">Generate Schedule</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-white text-lg font-bold transition-colors w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-800/80"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-gray-500 text-xs font-semibold uppercase tracking-widest mb-2 font-mono">
              Month
            </label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full bg-gray-800/80 border border-gray-700/80 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-gold-600/60 transition-all"
            >
              {monthNames.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-500 text-xs font-semibold uppercase tracking-widest mb-2 font-mono">
              Year
            </label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              min={2020}
              max={2099}
              className="w-full bg-gray-800/80 border border-gray-700/80 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-gold-600/60 transition-all font-mono"
            />
          </div>

          <div>
            <label className="block text-gray-500 text-xs font-semibold uppercase tracking-widest mb-2 font-mono">
              Title <span className="text-gray-700 normal-case font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder={`e.g. 1st Platoon – ${monthNames[month - 1]} ${year}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-800/80 border border-gray-700/80 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-gold-600/60 transition-all"
            />
          </div>

          {error && <p className="text-crimson-400 text-sm">{error}</p>}

          <div className="bg-gray-800/50 border border-gray-700/40 rounded-lg px-3 py-2.5 text-gray-600 text-xs leading-relaxed">
            The algorithm distributes shifts fairly among all{" "}
            <span className="text-gold-500 font-medium">personnel on the roster</span>.
            High-weight night slots (02–04, 04–06) are distributed to avoid
            repeated assignments.
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700/50 text-gray-400 font-semibold py-2.5 rounded-lg text-sm transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-[#254367] to-[#15263a] hover:from-[#355e92] hover:to-[#254367] disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 text-white font-semibold py-2.5 rounded-lg text-sm transition-all border border-gold-700/30 hover:border-gold-600/50 hover:shadow-glow-gold shadow-inner-light"
            >
              {loading ? "Generating…" : "Generate"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
