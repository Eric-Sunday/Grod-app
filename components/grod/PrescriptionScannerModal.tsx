"use client";

import React, { useState, useRef } from "react";
import type { PrescriptionExtractionResult, ExtractedPrescriptionMedication, MedicationRecord } from "@/types";

export interface PrescriptionScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmMedications: (medications: Omit<MedicationRecord, "id" | "createdAt" | "updatedAt">[]) => void;
}

export function PrescriptionScannerModal({
  isOpen,
  onClose,
  onConfirmMedications,
}: PrescriptionScannerModalProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractionResult, setExtractionResult] = useState<PrescriptionExtractionResult | null>(null);
  const [editedMedications, setEditedMedications] = useState<ExtractedPrescriptionMedication[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setExtractionResult(null);
    setMimeType(file.type || "image/jpeg");

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch("/api/medications/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: selectedImage,
          mimeType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Failed to analyze prescription image.");
      }

      const result: PrescriptionExtractionResult = data;
      setExtractionResult(result);
      setEditedMedications(result.medications);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not read this prescription. Please try another photo or enter manually."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFieldChange = (
    index: number,
    field: keyof ExtractedPrescriptionMedication,
    value: string
  ) => {
    setEditedMedications((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        [field]: value || null,
      };
      return copy;
    });
  };

  const handleConfirmAndSave = () => {
    if (editedMedications.length === 0) return;

    const formatted: Omit<MedicationRecord, "id" | "createdAt" | "updatedAt">[] = editedMedications.map((m) => ({
      name: m.name || "Unnamed Medication",
      strength: m.strength || undefined,
      form: m.form || undefined,
      route: m.route || undefined,
      frequency: m.frequency || "As directed by physician",
      duration: m.duration || "As prescribed",
      instructions: m.instructions || undefined,
      status: "active",
      confidence: m.confidence,
    }));

    onConfirmMedications(formatted);
    onClose();
    // Reset state
    setSelectedImage(null);
    setExtractionResult(null);
    setEditedMedications([]);
  };

  const handleReset = () => {
    setSelectedImage(null);
    setExtractionResult(null);
    setEditedMedications([]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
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
      aria-labelledby="scanner-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto animate-card-enter"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-medium)",
          boxShadow: "var(--shadow-card-hv)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400" style={{ boxShadow: "0 0 8px rgba(20,184,166,0.6)" }} />
            <h2 id="scanner-modal-title" className="text-lg font-bold text-white tracking-tight">
              Scan Prescription (Gemini Vision)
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

        {/* Step 1: Image Upload / Capture */}
        {!extractionResult && (
          <div className="flex flex-col gap-4">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            {!selectedImage ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/20 hover:border-teal-400/60 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition bg-white/5 hover:bg-white/10 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 mb-3 group-hover:scale-110 transition">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-white">
                  Upload or Take Photo of Prescription
                </p>
                <p className="text-xs text-white/50 mt-1 max-w-xs">
                  Ensure lighting is clear and medication names/strengths are visible. Supports JPG, PNG, WebP.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="relative rounded-xl overflow-hidden max-h-56 bg-black/40 border border-white/10 flex items-center justify-center">
                  <img
                    src={selectedImage}
                    alt="Prescription preview"
                    className="max-h-56 w-auto object-contain"
                  />
                  <button
                    type="button"
                    onClick={handleReset}
                    className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-black/70 hover:bg-black text-white/80 text-xs font-semibold backdrop-blur-md transition cursor-pointer"
                  >
                    Retake
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-teal-500 hover:bg-teal-600 text-white transition cursor-pointer flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Analyzing with Gemini Vision...
                    </>
                  ) : (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                      </svg>
                      Extract Medication Details
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Verification & Confirmation Screen */}
        {extractionResult && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                Prescription Detected ({editedMedications.length} {editedMedications.length === 1 ? "medication" : "medications"})
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] text-white/40 hover:text-white underline cursor-pointer"
              >
                Scan different photo
              </button>
            </div>

            {/* Warning Banner */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs flex items-start gap-2">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5">
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <div>
                <p className="font-semibold text-amber-300">Please verify details carefully</p>
                <p className="text-[11px] text-amber-200/80 mt-0.5">
                  Confirm the extracted values against your doctor&apos;s prescription before saving. You can edit any field below.
                </p>
              </div>
            </div>

            {/* Editable List of Medications */}
            <div className="flex flex-col gap-3">
              {editedMedications.map((med, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-teal-400">Medication #{idx + 1}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        med.confidence === "high"
                          ? "bg-teal-500/20 text-teal-300"
                          : med.confidence === "medium"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {med.confidence.toUpperCase()} CONFIDENCE
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50">Medication Name *</label>
                      <input
                        type="text"
                        value={med.name}
                        onChange={(e) => handleFieldChange(idx, "name", e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white outline-none focus:border-teal-400"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50">Strength</label>
                      <input
                        type="text"
                        value={med.strength ?? ""}
                        placeholder="e.g. 500 mg"
                        onChange={(e) => handleFieldChange(idx, "strength", e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white outline-none focus:border-teal-400"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50">Frequency</label>
                      <input
                        type="text"
                        value={med.frequency ?? ""}
                        placeholder="e.g. 3 times daily"
                        onChange={(e) => handleFieldChange(idx, "frequency", e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white outline-none focus:border-teal-400"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50">Duration</label>
                      <input
                        type="text"
                        value={med.duration ?? ""}
                        placeholder="e.g. 7 days"
                        onChange={(e) => handleFieldChange(idx, "duration", e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white outline-none focus:border-teal-400"
                      />
                    </div>

                    <div className="col-span-2 flex flex-col gap-1">
                      <label className="text-[10px] text-white/50">Instructions</label>
                      <input
                        type="text"
                        value={med.instructions ?? ""}
                        placeholder="e.g. Take with food after breakfast"
                        onChange={(e) => handleFieldChange(idx, "instructions", e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white outline-none focus:border-teal-400"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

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
                type="button"
                onClick={handleConfirmAndSave}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-teal-500 hover:bg-teal-600 transition cursor-pointer active:scale-95 shadow-sm"
              >
                Confirm & Save to My Medications
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}