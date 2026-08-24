"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import type {
  AppMode,
  GrodOrbState,
  ChatMessage,
  ChatState,
  PregnancyProfile,
  PregnancySymptom,
  PregnancyNote,
  PregnancyContext,
  VoiceState,
  MedicationRecord,
} from "@/types";
import { Sidebar } from "@/components/layout/Sidebar";
import { GrodOrb } from "./GrodOrb";
import { AskGrodInput } from "./AskGrodInput";
import { ChatMessageList } from "./ChatMessageList";
import { PregnancyHeader } from "./PregnancyHeader";
import { PregnancyMetrics } from "./PregnancyMetrics";
import { PregnancyWeekCard } from "./PregnancyWeekCard";
import { SymptomTracker } from "./SymptomTracker";
import { PregnancyNotes } from "./PregnancyNotes";
import { PregnancyOnboardingModal } from "./PregnancyOnboardingModal";
import { MedicationDashboard } from "./MedicationDashboard";
import { PrescriptionScannerModal } from "./PrescriptionScannerModal";
import { ManualMedicationModal } from "./ManualMedicationModal";
import { AntenatalCard } from "./AntenatalCard";
import { DailyCheckIn } from "./DailyCheckIn";
import { GrodInsight } from "./GrodInsight";
import { DailyTipCard, RemindersCard, HealthSummaryCard } from "./InfoPanel";
import { sanitizeUserInput, isEmptyMessage } from "@/lib/safety";
import {
  getStoredPregnancyProfile,
  saveStoredPregnancyProfile,
  getInitialFallbackProfile,
  getStoredSymptoms,
  saveStoredSymptoms,
  getStoredNotes,
  saveStoredNotes,
} from "@/lib/pregnancy";
import {
  createSpeechRecognizer,
  SpeechRecognitionController,
  speakText,
  stopSpeaking,
  getStoredVoicePreference,
  saveStoredVoicePreference,
} from "@/lib/voice";
import {
  getStoredMedications,
  addStoredMedication,
  updateStoredMedication,
} from "@/lib/medications";

export function GrodDashboard() {
  const [activePage, setActivePage] = useState("home");
  const [activeMode, setActiveMode] = useState<AppMode>("general");
  const [orbState, setOrbState] = useState<GrodOrbState>("ready");
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [liveTranscript, setLiveTranscript] = useState<string>("");
  const [autoSpeakVoice, setAutoSpeakVoice] = useState<boolean>(false);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState<number | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognizerRef = useRef<SpeechRecognitionController | null>(null);
  const [profile, setProfile] = useState<PregnancyProfile>(getInitialFallbackProfile);
  const [symptoms, setSymptoms] = useState<PregnancySymptom[]>([]);
  const [notes, setNotes] = useState<PregnancyNote[]>([]);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [medications, setMedications] = useState<MedicationRecord[]>([]);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isManualMedModalOpen, setIsManualMedModalOpen] = useState(false);
  const [chat, setChat] = useState<ChatState>({ messages: [], isLoading: false, error: null });
    const [inputValue, setInputValue] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Restore collapsed sidebar state from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ask-grod-sidebar-collapsed");
      if (saved !== null) {
        setIsSidebarCollapsed(saved === "true");
      }
    } catch {
      // ignore
    }
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("ask-grod-sidebar-collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);
  const [pregnancyInput, setPregnancyInput] = useState("");
  const lastUserMessageRef = useRef<string>("");

  useEffect(() => {
    const storedProf = getStoredPregnancyProfile();
    if (storedProf) setProfile(storedProf);
    setSymptoms(getStoredSymptoms());
    setNotes(getStoredNotes());
    setMedications(getStoredMedications());
    setAutoSpeakVoice(getStoredVoicePreference());
  }, []);

  const handleToggleAutoSpeak = useCallback(() => {
    setAutoSpeakVoice((prev) => {
      const next = !prev;
      saveStoredVoicePreference(next);
      if (!next) { stopSpeaking(); setVoiceState("idle"); setSpeakingMessageIndex(null); }
      return next;
    });
  }, []);

  const handleSaveProfile = useCallback((updated: PregnancyProfile) => {
    setProfile(updated);
    saveStoredPregnancyProfile(updated);
  }, []);

  const handleAddMedication = useCallback((med: Omit<MedicationRecord, "id" | "createdAt" | "updatedAt">) => {
    const created = addStoredMedication(med);
    setMedications((prev) => [created, ...prev]);
  }, []);

  const handleConfirmBatchMedications = useCallback((batch: Omit<MedicationRecord, "id" | "createdAt" | "updatedAt">[]) => {
    const createdList = batch.map((item) => addStoredMedication(item));
    setMedications((prev) => [...createdList, ...prev]);
  }, []);

  const handleToggleMedStatus = useCallback((id: string, newStatus: "active" | "completed" | "paused") => {
    updateStoredMedication(id, { status: newStatus });
    setMedications(getStoredMedications());
  }, []);

  const handleAddSymptom = useCallback((newSym: Omit<PregnancySymptom, "id">) => {
    const item: PregnancySymptom = { ...newSym, id: `sym-${Date.now()}` };
    setSymptoms((prev) => { const next = [item, ...prev]; saveStoredSymptoms(next); return next; });
  }, []);

  const handleAddNote = useCallback((newNote: Omit<PregnancyNote, "id">) => {
    const item: PregnancyNote = { ...newNote, id: `note-${Date.now()}` };
    setNotes((prev) => { const next = [item, ...prev]; saveStoredNotes(next); return next; });
  }, []);

  const handleSpeakText = useCallback((text: string, index?: number) => {
    setSpeakingMessageIndex(index ?? null);
    setVoiceState("speaking");
    setOrbState("responding");
    speakText(text, {
      onStart: () => setVoiceState("speaking"),
      onEnd: () => { setVoiceState("idle"); setOrbState("ready"); setSpeakingMessageIndex(null); },
      onError: () => { setVoiceState("idle"); setOrbState("ready"); setSpeakingMessageIndex(null); },
    });
  }, []);

  const handleStopSpeaking = useCallback(() => {
    stopSpeaking();
    setVoiceState("idle");
    setOrbState("ready");
    setSpeakingMessageIndex(null);
  }, []);

  const sendMessage = useCallback(async (text: string, forcePregnancyContext: boolean = false) => {
    const clean = sanitizeUserInput(text);
    if (isEmptyMessage(clean)) return;
    lastUserMessageRef.current = clean;
    const userMessage: ChatMessage = { role: "user", content: clean };
    setChat((prev) => ({ messages: [...prev.messages, userMessage], isLoading: true, error: null }));
    setInputValue("");
    setPregnancyInput("");
    setLiveTranscript("");
    setVoiceState("processing");
    setOrbState("thinking");

    const pregnancyCtx = (forcePregnancyContext || activeMode === "pregnancyTrack") ? {
      gestationalAgeWeeks: profile.gestationalAgeWeeks,
      gestationalAgeDays: profile.gestationalAgeDays,
      trimester: profile.trimester,
      estimatedDueDate: profile.estimatedDueDate,
      babySize: profile.babySize,
    } : undefined;

    const activeMeds = medications.filter((m) => m.status === "active");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...chat.messages, userMessage], pregnancyContext: pregnancyCtx, medicationContext: activeMeds }),
      });
      let data: { message?: ChatMessage; error?: string };
      try { data = await response.json(); } catch { throw new Error("Invalid response from server."); }
      if (!response.ok) throw new Error((data as { error?: string }).error ?? "Something went wrong.");
      if (!data.message || typeof data.message.content !== "string") throw new Error("Unexpected response format.");
      const replyMessage = data.message;
      setChat((prev) => ({ messages: [...prev.messages, replyMessage], isLoading: false, error: null }));
      setOrbState("responding");
      if (autoSpeakVoice) { handleSpeakText(replyMessage.content, chat.messages.length + 1); }
      else { setVoiceState("idle"); setTimeout(() => setOrbState("ready"), 2500); }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sorry, I could not respond right now. Please try again.";
      setChat((prev) => ({ messages: prev.messages, isLoading: false, error: msg }));
      setVoiceState("idle");
      setOrbState("ready");
    }
  }, [chat.messages, activeMode, profile, medications, autoSpeakVoice, handleSpeakText]);

  const startVoiceInput = useCallback(() => {
    setVoiceError(null);
    setLiveTranscript("");
    stopSpeaking();
    const recognizer = createSpeechRecognizer({
      onStart: () => { setVoiceState("listening"); setOrbState("listening"); },
      onTranscript: (transcript, isFinal) => {
        setLiveTranscript(transcript);
        if (isFinal && transcript.trim().length > 0) {
          setVoiceState("processing");
          sendMessage(transcript.trim(), activeMode === "pregnancyTrack");
        }
      },
      onError: (errMsg) => {
        setVoiceError(errMsg);
        setVoiceState("error");
        setOrbState("ready");
        setTimeout(() => setVoiceState("idle"), 4000);
      },
      onEnd: () => {
        setVoiceState((c) => (c === "listening" ? "idle" : c));
        setOrbState((c) => (c === "listening" ? "ready" : c));
      },
    });
    recognizerRef.current = recognizer;
    recognizer.start();
  }, [sendMessage, activeMode]);

  const stopVoiceInput = useCallback(() => {
    if (recognizerRef.current) recognizerRef.current.stop();
    if (liveTranscript.trim().length > 0) sendMessage(liveTranscript.trim(), activeMode === "pregnancyTrack");
    setVoiceState("idle");
    setOrbState("ready");
  }, [liveTranscript, sendMessage, activeMode]);

  const handleRetry = useCallback(() => {
    if (!lastUserMessageRef.current) return;
    setChat((prev) => {
      const msgs = [...prev.messages];
      if (msgs.at(-1)?.role === "user") msgs.pop();
      return { ...prev, messages: msgs, error: null };
    });
    setTimeout(() => sendMessage(lastUserMessageRef.current), 50);
  }, [sendMessage]);

  const handlePageChange = useCallback((page: string) => {
    setActivePage(page);
    setActiveMode(page === "health-profile" ? "pregnancyTrack" : "general");
  }, []);

  const hasMessages = chat.messages.length > 0;

  /* ─── Sub-renderers ──────────────────────────────────────────────── */
  const renderMedicationsPage = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <MedicationDashboard
        medications={medications}
        onOpenScanModal={() => setIsScanModalOpen(true)}
        onOpenManualModal={() => setIsManualMedModalOpen(true)}
        onToggleStatus={handleToggleMedStatus}
        onAskGrodAboutMed={(q) => { sendMessage(q, false); setActivePage("home"); }}
      />
    </div>
  );

  const renderHealthProfilePage = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", marginBottom: 6 }}>Health Profile</h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.40)" }}>Pregnancy tracking and personal health information.</p>
      </div>

      <PregnancyHeader profile={profile} onEditProfile={() => setIsOnboardingOpen(true)} />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {[
          { id: "profile", label: "⚙  Edit Due Date" },
          { id: "scan", label: "📸 Scan Prescription" },
        ].map((act) => (
          <button key={act.id} type="button"
            onClick={() => act.id === "profile" ? setIsOnboardingOpen(true) : setIsScanModalOpen(true)}
            style={{ padding: "9px 16px", borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.65)", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 150ms ease" }}>
            {act.label}
          </button>
        ))}
      </div>

      <PregnancyWeekCard currentWeek={profile.gestationalAgeWeeks} />

      <div style={{ padding: "22px", borderRadius: 16, background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.18)" }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: "#10b981", marginBottom: 14, letterSpacing: "0.06em", textTransform: "uppercase" }}>
          Ask Grod — Week {profile.gestationalAgeWeeks} Context
        </p>
        <AskGrodInput value={pregnancyInput} onChange={setPregnancyInput}
          onSubmit={(q) => { setActivePage("home"); sendMessage(q, true); }}
          placeholder={`Ask about week ${profile.gestationalAgeWeeks}, medications or symptoms…`}
          isLoading={chat.isLoading} voiceState={voiceState} onStartVoice={startVoiceInput} onStopVoice={stopVoiceInput} liveTranscript={liveTranscript} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
          {[
            { id: "p-week", label: "Expectations", prompt: "What should I expect at my current gestational week?" },
            { id: "p-tired", label: "Tiredness", prompt: "Why am I feeling tired and how can I safely manage energy?" },
            { id: "p-nutrition", label: "Nutrition", prompt: "What nutrients are especially important for baby development now?" },
            { id: "p-questions", label: "Doctor Questions", prompt: "What key questions should I ask at my next antenatal visit?" },
          ].map((p) => (
            <button key={p.id} type="button"
              onClick={() => { setActivePage("home"); sendMessage(p.prompt, true); }}
              style={{ padding: "6px 12px", borderRadius: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.55)", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <PregnancyMetrics />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
        <SymptomTracker symptoms={symptoms} onAddSymptom={handleAddSymptom} />
        <PregnancyNotes notes={notes} onAddNote={handleAddNote} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
        <AntenatalCard />
        <DailyCheckIn />
      </div>

      <GrodInsight />

      <footer style={{ paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.06)", textAlign: "center" }}>
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.22)" }}>
          Grod provides general wellness education. Always consult your obstetrician or doctor for medical decisions.
        </p>
      </footer>
    </div>
  );

  const renderHomeChatState = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 140px)", minHeight: 400 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <GrodOrb state={orbState} size={36} showBadge={false} />
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Grod</p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>
              {chat.isLoading ? "Thinking…" : voiceState === "speaking" ? "Speaking…" : "AI Health & Medication Companion"}
            </p>
          </div>
        </div>
        <button type="button" onClick={() => setIsScanModalOpen(true)}
          style={{ padding: "7px 13px", borderRadius: 9, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.20)", color: "#10b981", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
          📸 Scan Rx
        </button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", marginBottom: 16 }}>
        <ChatMessageList messages={chat.messages} isLoading={chat.isLoading} error={chat.error} onRetry={handleRetry}
          onSpeakMessage={(text) => handleSpeakText(text)} speakingMessageIndex={speakingMessageIndex} onStopSpeaking={handleStopSpeaking} />
      </div>
      <div>
        <AskGrodInput value={inputValue} onChange={setInputValue} onSubmit={(t) => sendMessage(t, false)}
          isLoading={chat.isLoading} voiceState={voiceState} onStartVoice={startVoiceInput} onStopVoice={stopVoiceInput} liveTranscript={liveTranscript} />
        <p style={{ fontSize: 10, textAlign: "center", color: "rgba(255,255,255,0.18)", marginTop: 8 }}>
          Grod provides health information, not clinical prescriptions. Always confirm dosages with your doctor.
        </p>
      </div>
    </div>
  );

  const renderHomeEmptyState = () => (
    <div>
      <section style={{ textAlign: "center", paddingTop: 56, paddingBottom: 56 }}>
        <div style={{ marginBottom: 28, display: "flex", justifyContent: "center" }}>
          <GrodOrb state={orbState} size={104} showBadge />
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 14px", borderRadius: 9999,
            background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.20)" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", animation: "status-pulse 2s ease infinite" }} />
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.10em", textTransform: "uppercase", color: "#10b981" }}>Ready to Help</span>
          </div>
        </div>

        <h2 style={{ fontSize: "clamp(36px,5vw,54px)", fontWeight: 800, color: "#fff", letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: 16 }}>
          How can I <span style={{ color: "#10b981" }}>help?</span>
        </h2>
        <p style={{ fontSize: 15, color: "rgba(255,255,255,0.45)", maxWidth: 480, margin: "0 auto 36px", lineHeight: 1.6 }}>
          Ask anything about your medications, prescriptions, health, or scan a prescription photo.
        </p>

        <div style={{ maxWidth: 640, margin: "0 auto 24px" }}>
          <AskGrodInput value={inputValue} onChange={setInputValue} onSubmit={(t) => sendMessage(t, false)}
            placeholder="Ask Grod anything about your health…" isLoading={chat.isLoading} voiceState={voiceState}
            onStartVoice={startVoiceInput} onStopVoice={stopVoiceInput} liveTranscript={liveTranscript} />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, maxWidth: 640, margin: "0 auto" }}>
          {[
            { id: "medication-info", label: "💊  Medication Info", prompt: "What is this medication used for?", pg: false },
            { id: "scan", label: "📷  Scan Prescription", prompt: "__SCAN__", pg: false },
            { id: "pregnancy", label: "🌸  Pregnancy Schedule", prompt: "What should I expect during my current pregnancy week?", pg: true },
            { id: "voice", label: `🎤  Voice ${autoSpeakVoice ? "(ON)" : "(OFF)"}`, prompt: "__VOICE__", pg: false },
          ].map((a) => (
            <button key={a.id} type="button" disabled={chat.isLoading}
              onClick={() => {
                if (a.prompt === "__SCAN__") { setIsScanModalOpen(true); return; }
                if (a.prompt === "__VOICE__") { handleToggleAutoSpeak(); return; }
                sendMessage(a.prompt, a.pg);
              }}
              style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 12,
                background: a.id === "voice" && autoSpeakVoice ? "rgba(139,92,246,0.10)" : "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.62)",
                fontSize: 13, fontWeight: 600, cursor: chat.isLoading ? "not-allowed" : "pointer",
                opacity: chat.isLoading ? 0.5 : 1, transition: "all 150ms ease" }}>
              {a.label}
            </button>
          ))}
        </div>

        {voiceError && (
          <p style={{ marginTop: 14, fontSize: 12, color: "#f87171", textAlign: "center" }}>{voiceError}</p>
        )}
      </section>

      <section style={{ marginTop: 8 }}>
        <MedicationDashboard medications={medications}
          onOpenScanModal={() => setIsScanModalOpen(true)}
          onOpenManualModal={() => setIsManualMedModalOpen(true)}
          onToggleStatus={handleToggleMedStatus}
          onAskGrodAboutMed={(q) => sendMessage(q, false)} />
      </section>

      <footer style={{ marginTop: 48, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.22)" }}>© 2026 Ask Grod · All rights reserved.</p>
        <div style={{ display: "flex", gap: 20 }}>
          {["Privacy Policy", "Terms of Service"].map((lbl) => (
            <button key={lbl} type="button" style={{ background: "none", border: "none", fontSize: 12, color: "rgba(255,255,255,0.28)", cursor: "pointer", padding: 0 }}>{lbl}</button>
          ))}
        </div>
      </footer>
    </div>
  );

  /* ─── Main render ────────────────────────────────────────────────── */
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#080d11" }}>
      {/* Sidebar */}
      <Sidebar
        activeMode={activeMode}
        onModeChange={setActiveMode}
        activePage={activePage}
        onPageChange={handlePageChange}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />

      {/* Main area (offset by sidebar on lg+) */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          marginLeft: isSidebarCollapsed ? 72 : 240,
          transition: "margin-left 250ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        className="max-lg:!ml-0"
      >

        {/* ─── Top Header ─── */}
        <header style={{
          position: "sticky", top: 0, zIndex: 40,
          background: "rgba(8,13,17,0.93)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 68, flexShrink: 0,
        }}>
          <div style={{ paddingLeft: 44 }} className="lg:pl-0">
            <h1 style={{ fontSize: 16, fontWeight: 700, color: "#fff", lineHeight: 1 }}>
              {activePage === "home" && "Dashboard"}
              {activePage === "medications" && "Medications"}
              {activePage === "reminders" && "Reminders"}
              {activePage === "health-profile" && "Health Profile"}
              {activePage === "history" && "History"}
            </h1>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.32)", marginTop: 3 }}>
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {(voiceState === "listening" || voiceState === "speaking") && (
              <div style={{
                display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 9999,
                background: voiceState === "listening" ? "rgba(16,185,129,0.12)" : "rgba(139,92,246,0.12)",
                border: `1px solid ${voiceState === "listening" ? "rgba(16,185,129,0.30)" : "rgba(139,92,246,0.30)"}`,
              }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: voiceState === "listening" ? "#10b981" : "#8b5cf6" }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: voiceState === "listening" ? "#10b981" : "#a78bfa" }}>
                  {voiceState === "listening" ? (liveTranscript || "Listening…") : "Speaking…"}
                </span>
                <button type="button" onClick={voiceState === "listening" ? stopVoiceInput : handleStopSpeaking}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.5)", fontSize: 11, marginLeft: 2 }}>
                  Stop
                </button>
              </div>
            )}

            <button type="button" onClick={() => sendMessage("Give me a personalised health tip for today.", false)}
              style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 10,
                background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.20)", color: "#10b981",
                fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", transition: "all 150ms ease" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="currentColor" opacity="0.8" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="hidden sm:inline">Ask Gemini</span>
            </button>

            <button type="button" onClick={handleToggleAutoSpeak} title={`Voice audio: ${autoSpeakVoice ? "ON" : "OFF"}`}
              style={{ padding: "7px 12px", borderRadius: 9, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 150ms ease",
                background: autoSpeakVoice ? "rgba(139,92,246,0.12)" : "rgba(255,255,255,0.04)",
                border: autoSpeakVoice ? "1px solid rgba(139,92,246,0.25)" : "1px solid rgba(255,255,255,0.08)",
                color: autoSpeakVoice ? "#a78bfa" : "rgba(255,255,255,0.4)" }}>
              🔊 <span className="hidden md:inline">{autoSpeakVoice ? "ON" : "OFF"}</span>
            </button>

            <button type="button" aria-label="User profile" style={{
              width: 38, height: 38, borderRadius: "50%", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
              background: "linear-gradient(135deg,rgba(16,185,129,0.25) 0%,rgba(5,150,105,0.15) 100%)",
              border: "1.5px solid rgba(16,185,129,0.25)",
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(16,185,129,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          </div>
        </header>

        {/* ─── Content Row ─── */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

          {/* Main scrollable column */}
          <div style={{ flex: 1, overflowY: "auto", padding: "32px 28px 40px", minWidth: 0 }}>
            {activePage === "medications" && renderMedicationsPage()}
            {activePage === "health-profile" && renderHealthProfilePage()}
            {(activePage === "home" || activePage === "history" || activePage === "reminders") && (
              hasMessages ? renderHomeChatState() : renderHomeEmptyState()
            )}
          </div>

          {/* Right info column (hidden < xl) */}
          <aside
            className="max-xl:hidden"
            style={{
              width: 280, minWidth: 280, flexShrink: 0,
              padding: "32px 20px 40px",
              borderLeft: "1px solid rgba(255,255,255,0.06)",
              overflowY: "auto",
              display: "flex", flexDirection: "column", gap: 16,
              background: "rgba(6,10,14,0.55)",
            }}>
            <DailyTipCard />
            <RemindersCard medications={medications} onAddMedication={() => setIsManualMedModalOpen(true)} />
            <HealthSummaryCard medications={medications} onViewProfile={() => setActivePage("health-profile")} />
          </aside>
        </div>
      </div>

      {/* ─── Modals ─── */}
      <PregnancyOnboardingModal isOpen={isOnboardingOpen} onClose={() => setIsOnboardingOpen(false)} onSave={handleSaveProfile} initialProfile={profile} />
      <PrescriptionScannerModal isOpen={isScanModalOpen} onClose={() => setIsScanModalOpen(false)} onConfirmMedications={handleConfirmBatchMedications} />
      <ManualMedicationModal isOpen={isManualMedModalOpen} onClose={() => setIsManualMedModalOpen(false)} onSave={handleAddMedication} />
    </div>
  );
}