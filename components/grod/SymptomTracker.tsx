"use client";

import React, { useState } from "react";
import type { PregnancySymptom, SymptomSeverity } from "@/types";

export interface SymptomTrackerProps {
  symptoms: PregnancySymptom[];
  onAddSymptom: (symptom: Omit<PregnancySymptom, "id">) => void;
}

export function SymptomTracker({ symptoms, onAddSymptom }: SymptomTrackerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [severity, setSeverity] = useState<SymptomSeverity>("Mild");
  const [note, setNote] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddSymptom({
      name: name.trim(),
      date: "Today",
      severity,
      note: note.trim() || undefined,
    });

    setName("");
    setNote("");
    setSeverity("Mild");
    setIsAdding(false);
  };

  return (
    <div
      className="w-full rounded-2xl p-5 flex flex-col gap-3.5"
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-default)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="section-label">Symptoms Recorded</p>
        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="text-xs font-semibold text-teal-400 hover:text-teal-300 transition cursor-pointer"
        >
          {isAdding ? "Cancel" : "+ Add Symptom"}
        </button>
      </div>

      {/* Inline Form */}
      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10 animate-fade-in"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-white/70">Symptom Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nausea, Fatigue, Backache"
              className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50"
              required
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col gap-1 flex-1">
              <label className="text-[11px] font-semibold text-white/70">Severity</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["Mild", "Moderate", "Severe"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSeverity(lvl)}
                    className={`py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      severity === lvl
                        ? lvl === "Severe"
                          ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                          : "bg-teal-500/20 text-teal-300 border-teal-500/40"
                        : "bg-white/5 text-white/50 border-white/10"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-white/70">Optional Note</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Mostly in morning after breakfast"
              className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50"
            />
          </div>

          <button
            type="submit"
            className="w-full py-1.5 rounded-lg text-xs font-semibold bg-teal-500 text-white hover:bg-teal-600 transition cursor-pointer mt-1"
          >
            Save Symptom
          </button>
        </form>
      )}

      {/* Symptom List */}
      <div className="flex flex-col gap-2">
        {symptoms.length === 0 ? (
          <p className="text-xs text-white/40 italic">No symptoms recorded yet.</p>
        ) : (
          symptoms.slice(0, 4).map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{
                    background:
                      s.severity === "Severe"
                        ? "var(--clr-rose-500)"
                        : s.severity === "Moderate"
                        ? "var(--clr-warning)"
                        : "var(--clr-teal-400)",
                  }}
                />
                <div className="min-w-0">
                  <span className="font-semibold text-white truncate block">{s.name}</span>
                  {s.note && <span className="text-[11px] text-white/50 truncate block">{s.note}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                    s.severity === "Severe"
                      ? "bg-rose-500/20 text-rose-300"
                      : s.severity === "Moderate"
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-teal-500/20 text-teal-300"
                  }`}
                >
                  {s.severity}
                </span>
                <span className="text-[10px] text-white/40">{s.date}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <p className="text-[10px] text-white/30 pt-1 border-t border-white/5">
        Recording only — not a clinical diagnosis. Seek urgent evaluation for severe symptoms.
      </p>
    </div>
  );
}