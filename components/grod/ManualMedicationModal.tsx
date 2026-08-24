"use client";

import React, { useState } from "react";
import type { MedicationRecord } from "@/types";

export interface ManualMedicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (medication: Omit<MedicationRecord, "id" | "createdAt" | "updatedAt">) => void;
  initialMedication?: MedicationRecord | null;
}

export function ManualMedicationModal({
  isOpen,
  onClose,
  onSave,
  initialMedication,
}: ManualMedicationModalProps) {
  const [name, setName] = useState(initialMedication?.name ?? "");
  const [strength, setStrength] = useState(initialMedication?.strength ?? "");
  const [form, setForm] = useState(initialMedication?.form ?? "capsule");
  const [frequency, setFrequency] = useState(initialMedication?.frequency ?? "3 times daily");
  const [duration, setDuration] = useState(initialMedication?.duration ?? "7 days");
  const [instructions, setInstructions] = useState(initialMedication?.instructions ?? "");
  const [prescribedBy, setPrescribedBy] = useState(initialMedication?.prescribedBy ?? "");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      strength: strength.trim() || undefined,
      form: form.trim() || undefined,
      frequency: frequency.trim() || "As directed",
      duration: duration.trim() || undefined,
      instructions: instructions.trim() || undefined,
      prescribedBy: prescribedBy.trim() || undefined,
      status: "active",
      confidence: "high",
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: "rgba(0, 0, 0, 0.78)",
        backdropFilter: "blur(8px)",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-med-title"
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto animate-card-enter"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-medium)",
          boxShadow: "var(--shadow-card-hv)",
        }}
      >
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
            <h2 id="manual-med-title" className="text-base font-bold text-white tracking-tight">
              {initialMedication ? "Edit Medication" : "Add Medication"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-white/40 hover:text-white text-sm cursor-pointer p-1"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-xs">
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-white/70">Medication Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amoxicillin, Metformin, Paracetamol"
              className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-white/70">Strength</label>
              <input
                type="text"
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="e.g. 500 mg, 10 mL"
                className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-white/70">Form</label>
              <select
                value={form}
                onChange={(e) => setForm(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50 text-xs"
              >
                <option value="capsule" className="bg-slate-900">Capsule</option>
                <option value="tablet" className="bg-slate-900">Tablet</option>
                <option value="liquid" className="bg-slate-900">Liquid / Syrup</option>
                <option value="injection" className="bg-slate-900">Injection</option>
                <option value="topical" className="bg-slate-900">Topical / Cream</option>
                <option value="inhaler" className="bg-slate-900">Inhaler</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-white/70">Frequency</label>
              <input
                type="text"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                placeholder="e.g. 3 times daily"
                className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-white/70">Duration</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 7 days, Ongoing"
                className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-white/70">Instructions</label>
            <input
              type="text"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Take after meals with water"
              className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50 text-xs"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-white/70">Prescribing Doctor (optional)</label>
            <input
              type="text"
              value={prescribedBy}
              onChange={(e) => setPrescribedBy(e.target.value)}
              placeholder="e.g. Dr. Chioma"
              className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50 text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white bg-white/5 hover:bg-white/10 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-teal-500 hover:bg-teal-600 text-white transition cursor-pointer active:scale-95"
            >
              Save Medication
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}