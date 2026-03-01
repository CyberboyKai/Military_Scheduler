"use client";

import { useState } from "react";

interface Person {
  id: string;
  name: string;
  rank: string;
}

interface Props {
  personnel: Person[];
  onAdd: (name: string, rank: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}

export default function PersonnelManager({ personnel, onAdd, onRemove }: Props) {
  const [name, setName] = useState("");
  const [rank, setRank] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError("");
    try {
      await onAdd(name.trim(), rank.trim());
      setName("");
      setRank("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add personnel");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative bg-gray-900/90 border border-gray-700/70 rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
      {/* Flag stripe top accent */}
      <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-xl flag-stripe opacity-60" />

      <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-gold-400 drop-shadow-[0_0_6px_rgba(212,175,55,0.5)]">◆</span>
        <span className="font-crimson text-lg tracking-wide">Personnel Roster</span>
        <span className="ml-auto text-xs font-normal text-gray-600 font-mono">
          {personnel.length} soldier{personnel.length !== 1 ? "s" : ""}
        </span>
      </h2>

      <form onSubmit={handleAdd} className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Rank"
          value={rank}
          onChange={(e) => setRank(e.target.value)}
          className="w-24 bg-gray-800/80 border border-gray-700/80 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-gold-600/60 transition-all font-mono"
        />
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 bg-gray-800/80 border border-gray-700/80 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-gold-600/60 transition-all"
          required
        />
        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="bg-gradient-to-r from-[#254367] to-[#15263a] hover:from-[#355e92] hover:to-[#254367] disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-all border border-gold-700/30 hover:border-gold-600/40 hover:shadow-glow-gold-sm shadow-inner-light"
        >
          {loading ? "…" : "+ Add"}
        </button>
      </form>

      {error && (
        <p className="text-crimson-400 text-xs mb-3">{error}</p>
      )}

      <div className="space-y-1.5 max-h-80 overflow-y-auto">
        {personnel.length === 0 ? (
          <p className="text-gray-600 text-sm text-center py-4 font-mono">
            No personnel on roster
          </p>
        ) : (
          personnel.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between bg-gray-800/50 hover:bg-gray-800/90 border border-gray-700/40 hover:border-gray-700/80 rounded-lg px-3 py-2 group transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-green-400 status-pulse shrink-0" />
                <span className="text-white text-sm">
                  {p.rank && (
                    <span className="bg-gold-950/70 text-gold-400 font-mono text-xs px-1.5 py-0.5 rounded border border-gold-800/50 mr-2 inline-block leading-none">
                      {p.rank}
                    </span>
                  )}
                  {p.name}
                </span>
              </div>
              <button
                onClick={() => onRemove(p.id)}
                className="text-gray-700 hover:text-crimson-400 transition-colors opacity-0 group-hover:opacity-100 text-sm font-bold"
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
