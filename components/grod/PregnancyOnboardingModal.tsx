"use client";

import React, { useState } from "react";
import type { PregnancyProfile, PregnancyStatus } from "@/types";
import {
  calculateEDDFromLMP,
  calculateLMPFromEDD,
  calculateGestationalAge,
  calculateTrimester,
  calculateDaysRemaining,
  calculateProgress,
  formatDateISO,
  validatePregnancyDate,
  createPregnancyProfile,
} from "@/lib/pregnancy";

export interface PregnancyOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (profile: PregnancyProfile) => void;
  initialProfile?: PregnancyProfile | null;
}

export function PregnancyOnboardingModal({
  isOpen,
  onClose,
  onSave,
  initialProfile,
}: PregnancyOnboardingModalProps) {
  const [status, setStatus] = useState<PregnancyStatus>(initialProfile?.pregnancyStatus ?? "pregnant");
  const [calculationMode, setCalculationMode] = useState<"lmp" | "edd">("lmp");
  const [userName, setUserName] = useState<string>(initialProfile?.userName ?? "Sarah");
  const [dateInput, setDateInput] = useState<string>(
    initialProfile?.lastMenstrualPeriod ??
      formatDateISO(new Date(Date.now() - 24 * 7 * 24 * 60 * 60 * 1000))
  );
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (status !== "pregnant") {
      const fallback = createPregnancyProfile({
        status,
        userName,
      });
      onSave(fallback);
      onClose();
      return;
    }

    const validation = validatePregnancyDate(calculationMode, dateInput);
    if (!validation.isValid) {
      setError(validation.error ?? "Invalid date.");
      return;
    }

    const profile = createPregnancyProfile({
      status: "pregnant",
      userName,
      lmpDate: calculationMode === "lmp" ? dateInput : undefined,
      eddDate: calculationMode === "edd" ? dateInput : undefined,
    });

    onSave(profile);
    onClose();
  };

  // Calculate live preview
  let previewWeeks = 0;
  let previewDays = 0;
  let previewEDD = "";
  let previewTrimester: 1 | 2 | 3 = 1;

  if (status === "pregnant" && dateInput) {
    try {
      if (calculationMode === "lmp") {
        const { weeks, days } = calculateGestationalAge(dateInput);
        previewWeeks = weeks;
        previewDays = days;
        previewTrimester = calculateTrimester(weeks);
        previewEDD = formatDateISO(calculateEDDFromLMP(dateInput));
      } else {
        const derivedLMP = calculateLMPFromEDD(dateInput);
        const { weeks, days } = calculateGestationalAge(derivedLMP);
        previewWeeks = weeks;
        previewDays = days;
        previewTrimester = calculateTrimester(weeks);
        previewEDD = dateInput;
      }
    } catch {
      // Ignore preview parse errors
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: "rgba(0, 0, 0, 0.75)",
        backdropFilter: "blur(8px)",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 flex flex-col gap-5 animate-card-enter max-h-[90vh] overflow-y-auto"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-medium)",
          boxShadow: "var(--shadow-card-hv)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: "var(--clr-rose-500)", boxShadow: "0 0 8px rgba(244,63,94,0.6)" }}
            />
            <h2 id="onboarding-title" className="text-lg font-bold text-white tracking-tight">
              Pregnancy Profile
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

        <form onSubmit={handleSave} className="flex flex-col gap-4">
          {/* User Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white/70">Your Name</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Sarah"
              className="px-3.5 py-2.5 rounded-xl text-sm bg-white/5 border border-white/10 text-white outline-none focus:border-rose-500/50"
            />
          </div>

          {/* Currently pregnant question */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white/70">Are you currently pregnant?</label>
            <div className="grid grid-cols-3 gap-2">
              {(["pregnant", "not_pregnant", "unsure"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatus(opt)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                    status === opt
                      ? "bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-xs"
                      : "bg-white/5 text-white/50 border-white/10 hover:text-white"
                  }`}
                >
                  {opt === "pregnant" ? "Yes" : opt === "not_pregnant" ? "No" : "Not sure"}
                </button>
              ))}
            </div>
          </div>

          {status === "pregnant" ? (
            <>
              {/* Calculation mode selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-white/70">Calculation Method</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCalculationMode("lmp");
                      setError(null);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                      calculationMode === "lmp"
                        ? "bg-teal-500/20 text-teal-300 border-teal-500/40"
                        : "bg-white/5 text-white/50 border-white/10 hover:text-white"
                    }`}
                  >
                    Last Menstrual Period (LMP)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCalculationMode("edd");
                      setError(null);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                      calculationMode === "edd"
                        ? "bg-teal-500/20 text-teal-300 border-teal-500/40"
                        : "bg-white/5 text-white/50 border-white/10 hover:text-white"
                    }`}
                  >
                    Estimated Due Date (EDD)
                  </button>
                </div>
              </div>

              {/* Date Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-white/70">
                  {calculationMode === "lmp"
                    ? "First day of your last period"
                    : "Your known estimated due date"}
                </label>
                <input
                  type="date"
                  value={dateInput}
                  onChange={(e) => {
                    setDateInput(e.target.value);
                    setError(null);
                  }}
                  className="px-3.5 py-2.5 rounded-xl text-sm bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500/50"
                  required
                />
              </div>

              {/* Live Preview Box */}
              {previewWeeks >= 0 && previewWeeks <= 42 && (
                <div
                  className="p-3.5 rounded-xl text-xs flex flex-col gap-1.5"
                  style={{
                    background: "rgba(244,63,94,0.08)",
                    border: "1px solid rgba(244,63,94,0.2)",
                  }}
                >
                  <div className="flex items-center justify-between text-white font-semibold">
                    <span>Gestational Age:</span>
                    <span className="text-rose-400 font-bold">
                      {previewWeeks} weeks, {previewDays} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-white/70">
                    <span>Trimester:</span>
                    <span>Trimester {previewTrimester}</span>
                  </div>
                  <div className="flex items-center justify-between text-white/70">
                    <span>Estimated Due Date:</span>
                    <span className="text-white">{previewEDD}</span>
                  </div>
                  <p className="text-[10px] text-white/40 pt-1 border-t border-white/10">
                    Deterministic calculation (280-day clinical convention).
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white/60 leading-relaxed">
              {status === "not_pregnant"
                ? "Grod will maintain general wellness support. You can configure pregnancy tracking whenever you're ready."
                : "If you think you might be pregnant, consider taking a home pregnancy test or scheduling a visit with a healthcare provider."}
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white bg-white/5 hover:bg-white/10 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white transition cursor-pointer active:scale-95 shadow-sm"
              style={{
                background: "linear-gradient(135deg, var(--clr-rose-500) 0%, #e11d48 100%)",
                boxShadow: "0 0 12px rgba(244,63,94,0.35)",
              }}
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}