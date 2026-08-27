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

      const aiMsg = (data as { message: ChatMessage }).message;
      setChat((prev) => ({ messages: [...prev.messages, aiMsg], isLoading: false, error: null }));
      setOrbState("responding");

      if (autoSpeakVoice) {
        handleSpeakText(aiMsg.content);
      } else {
        setVoiceState("idle");
        setTimeout(() => setOrbState("ready"), 1200);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not reach Grod. Please try again.";
      setChat((prev) => ({ ...prev, isLoading: false, error: msg }));
      setOrbState("ready");
      setVoiceState("idle");
    }
  }, [chat.messages, activeMode, profile, medications, autoSpeakVoice, handleSpeakText]);

  const startVoiceInput = useCallback(() => {
    setVoiceError(null);
    setLiveTranscript("");
    const recognizer = createSpeechRecognizer({
      onTranscript: (text: string, isFinal: boolean) => {
        setLiveTranscript(text);
        if (isFinal && text.trim().length > 0) {
          sendMessage(text.trim(), activeMode === "pregnancyTrack");
          setVoiceState("idle");
          setOrbState("ready");
        }
      },
      onError: (err: string) => {
        setVoiceError(`Voice error: ${err}`);
        setVoiceState("idle");
        setOrbState("ready");
      },
      onStart: () => {
        setVoiceState("listening");
        setOrbState("listening");
      },
      onEnd: () => {
        setVoiceState("idle");
        setOrbState("ready");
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

  const handleClearChat = useCallback(() => {
    setChat({ messages: [], isLoading: false, error: null });
    setOrbState("ready");
    setVoiceState("idle");
  }, []);

  const hasMessages = chat.messages.length > 0;

  /* Sub-renderers */
  const renderMedicationsPage = () => (
    <div className="flex flex-col gap-5 w-full max-w-full">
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
    <div className="flex flex-col gap-6 w-full max-w-full">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-1">Health Profile</h2>
        <p className="text-xs sm:text-sm text-white/40">Pregnancy tracking and personal health information.</p>
      </div>

      <PregnancyHeader profile={profile} onEditProfile={() => setIsOnboardingOpen(true)} />

      <div className="flex flex-wrap gap-2.5">
        {[
          { id: "profile", label: "🗓️  Edit Due Date" },
          { id: "scan", label: "📷 Scan Prescription" },
        ].map((act) => (
          <button key={act.id} type="button"
            onClick={() => act.id === "profile" ? setIsOnboardingOpen(true) : setIsScanModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.08] text-xs sm:text-sm font-semibold transition cursor-pointer">
            {act.label}
          </button>
        ))}
      </div>

      <PregnancyWeekCard currentWeek={profile.gestationalAgeWeeks} />

      <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/[0.05] border border-emerald-500/20">
        <p className="text-[11px] font-bold text-emerald-400 mb-3 tracking-wider uppercase">
          Ask Grod — Week {profile.gestationalAgeWeeks} Context
        </p>
        <AskGrodInput value={pregnancyInput} onChange={setPregnancyInput}
          onSubmit={(q) => { setActivePage("home"); sendMessage(q, true); }}
          placeholder={`Ask about week ${profile.gestationalAgeWeeks}, medications or symptoms.`}
          isLoading={chat.isLoading} voiceState={voiceState} onStartVoice={startVoiceInput} onStopVoice={stopVoiceInput} liveTranscript={liveTranscript} />
        <div className="flex flex-wrap gap-2 mt-3">
          {[
            { id: "p-week", label: "Expectations", prompt: "What should I expect at my current gestational week?" },
            { id: "p-tired", label: "Tiredness", prompt: "Why am I feeling tired and how can I safely manage energy?" },
            { id: "p-nutrition", label: "Nutrition", prompt: "What nutrients are especially important for baby development now?" },
            { id: "p-questions", label: "Doctor Questions", prompt: "What key questions should I ask at my next antenatal visit?" },
          ].map((p) => (
            <button key={p.id} type="button"
              onClick={() => { setActivePage("home"); sendMessage(p.prompt, true); }}
              className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/60 hover:text-white text-xs font-medium transition cursor-pointer">
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <PregnancyMetrics />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <SymptomTracker symptoms={symptoms} onAddSymptom={handleAddSymptom} />
        <PregnancyNotes notes={notes} onAddNote={handleAddNote} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <AntenatalCard />
        <DailyCheckIn />
      </div>

      <GrodInsight />

      <footer className="pt-5 border-t border-white/[0.06] text-center">
        <p className="text-[11px] text-white/25">
          Grod provides general wellness education. Always consult your obstetrician or doctor for medical decisions.
        </p>
      </footer>
    </div>
  );

  const renderHomeChatState = () => (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[460px] w-full max-w-4xl mx-auto">
      {/* Conversation Top Header */}
      <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-white/[0.06] flex-shrink-0">
        <div className="flex items-center gap-3">
          <GrodOrb state={orbState} size={34} showBadge={false} />
          <div>
            <p className="text-sm font-bold text-white leading-tight">Grod AI Companion</p>
            <p className="text-[11px] text-white/40">
              {chat.isLoading ? "Thinking..." : voiceState === "speaking" ? "Speaking..." : "Health & Medication Guidance"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearChat}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/60 hover:text-white text-xs font-semibold transition cursor-pointer"
          >
            New Query
          </button>
          <button
            type="button"
            onClick={() => setIsScanModalOpen(true)}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
          >
            <span>📷</span>
            <span className="hidden sm:inline">Scan Rx</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden mb-3 pr-1 w-full max-w-full">
        <ChatMessageList
          messages={chat.messages}
          isLoading={chat.isLoading}
          error={chat.error}
          onRetry={handleRetry}
          onSpeakMessage={(text) => handleSpeakText(text)}
          speakingMessageIndex={speakingMessageIndex}
          onStopSpeaking={handleStopSpeaking}
        />
      </div>

      {/* Persistent Composer Input */}
      <div className="flex-shrink-0 pt-2 border-t border-white/[0.04] w-full">
        <AskGrodInput
          value={inputValue}
          onChange={setInputValue}
          onSubmit={(t) => sendMessage(t, false)}
          isLoading={chat.isLoading}
          voiceState={voiceState}
          onStartVoice={startVoiceInput}
          onStopVoice={stopVoiceInput}
          liveTranscript={liveTranscript}
        />
        <p className="text-[10px] sm:text-[11px] text-center text-white/25 mt-2">
          Grod provides health information, not clinical prescriptions. Always confirm dosages with your doctor.
        </p>
      </div>
    </div>
  );

  const renderHomeEmptyState = () => (
    <div className="w-full max-w-full">
      <section className="text-center pt-8 sm:pt-14 pb-8 sm:pb-12 px-2">
        <div className="mb-6 sm:mb-7 flex justify-center">
          <GrodOrb state={orbState} size={100} showBadge />
        </div>

        <div className="flex justify-center mb-4 sm:mb-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-status-pulse" />
            <span className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-emerald-400">Ready to Help</span>
          </div>
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight mb-3 sm:mb-4">
          How can I <span className="text-emerald-400">help?</span>
        </h2>
        <p className="text-xs sm:text-sm md:text-base text-white/50 max-w-md mx-auto mb-6 sm:mb-8 leading-relaxed px-2">
          Ask anything about your medications, prescriptions, health, or scan a prescription photo.
        </p>

        <div className="max-w-xl mx-auto mb-5 sm:mb-6 w-full">
          <AskGrodInput
            value={inputValue}
            onChange={setInputValue}
            onSubmit={(t) => sendMessage(t, false)}
            placeholder="Ask Grod anything about your health..."
            isLoading={chat.isLoading}
            voiceState={voiceState}
            onStartVoice={startVoiceInput}
            onStopVoice={stopVoiceInput}
            liveTranscript={liveTranscript}
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 max-w-xl mx-auto w-full px-1">
          {[
            { id: "medication-info", label: "💊  Medication Info", prompt: "What is this medication used for?", pg: false },
            { id: "scan", label: "📷  Scan Prescription", prompt: "__SCAN__", pg: false },
            { id: "pregnancy", label: "🤰  Pregnancy Schedule", prompt: "What should I expect during my current pregnancy week?", pg: true },
            { id: "voice", label: `🎙️  Voice ${autoSpeakVoice ? "(ON)" : "(OFF)"}`, prompt: "__VOICE__", pg: false },
          ].map((a) => (
            <button
              key={a.id}
              type="button"
              disabled={chat.isLoading}
              onClick={() => {
                if (a.prompt === "__SCAN__") { setIsScanModalOpen(true); return; }
                if (a.prompt === "__VOICE__") { handleToggleAutoSpeak(); return; }
                sendMessage(a.prompt, a.pg);
              }}
              className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer border ${
                a.id === "voice" && autoSpeakVoice
                  ? "bg-violet-500/15 border-violet-500/30 text-violet-300"
                  : "bg-white/[0.04] border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.08]"
              } ${chat.isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {a.label}
            </button>
          ))}
        </div>

        {voiceError && (
          <p className="mt-3.5 text-xs text-rose-400 text-center">{voiceError}</p>
        )}
      </section>

      {/* Medication section */}
      <section className="mt-2 sm:mt-4 w-full">
        <MedicationDashboard
          medications={medications}
          onOpenScanModal={() => setIsScanModalOpen(true)}
          onOpenManualModal={() => setIsManualMedModalOpen(true)}
          onToggleStatus={handleToggleMedStatus}
          onAskGrodAboutMed={(q) => sendMessage(q, false)}
        />
      </section>

      {/* Responsive Right-Side Cards for Mobile and Tablet (< xl) */}
      <section className="xl:hidden mt-8 sm:mt-10 flex flex-col gap-4 w-full">
        <DailyTipCard />
        <RemindersCard medications={medications} onAddMedication={() => setIsManualMedModalOpen(true)} />
        <HealthSummaryCard medications={medications} onViewProfile={() => setActivePage("health-profile")} />
      </section>

      <footer className="mt-10 sm:mt-12 pt-5 border-t border-white/[0.05] flex justify-between items-center flex-wrap gap-3">
        <p className="text-[11px] sm:text-xs text-white/25">© 2026 Ask Grod · All rights reserved.</p>
        <div className="flex gap-4 sm:gap-5">
          {["Privacy Policy", "Terms of Service"].map((lbl) => (
            <button key={lbl} type="button" className="text-[11px] sm:text-xs text-white/30 hover:text-white/60 transition cursor-pointer">
              {lbl}
            </button>
          ))}
        </div>
      </footer>
    </div>
  );

  /* Main render */
  return (
    <div className="flex min-h-screen bg-[#080d11] overflow-x-hidden w-full max-w-full">
      {/* Sidebar (Overlay drawer on mobile < lg, collapsible on desktop lg+) */}
      <Sidebar
        activeMode={activeMode}
        onModeChange={setActiveMode}
        activePage={activePage}
        onPageChange={handlePageChange}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />

      {/* Main Area */}
      <div
        style={{
          marginLeft: isSidebarCollapsed ? 72 : 240,
          transition: "margin-left 250ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        className="flex-1 flex flex-col min-h-screen max-lg:!ml-0 w-full min-w-0 overflow-x-hidden"
      >
        {/* Top Header */}
        <header
          style={{
            background: "rgba(8,13,17,0.94)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
          }}
          className="sticky top-0 z-40 px-3.5 sm:px-6 md:px-7 flex items-center justify-between h-[64px] sm:h-[68px] flex-shrink-0 w-full"
        >
          {/* Header Title (with space for hamburger on mobile) */}
          <div className="pl-12 lg:pl-0 min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-white leading-tight truncate">
              {activePage === "home" && "Dashboard"}
              {activePage === "medications" && "Medications"}
              {activePage === "reminders" && "Reminders"}
              {activePage === "health-profile" && "Health Profile"}
              {activePage === "history" && "History"}
            </h1>
            <p className="text-[10px] sm:text-[11px] text-white/35 mt-0.5 hidden xs:block truncate">
              {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
            </p>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3 flex-shrink-0">
            {/* Live Voice Status Indicator */}
            {(voiceState === "listening" || voiceState === "speaking") && (
              <div
                className={`flex items-center gap-1.5 px-2 sm:px-3 py-1 rounded-full text-xs font-semibold border ${
                  voiceState === "listening"
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                    : "bg-violet-500/15 border-violet-500/30 text-violet-300"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${voiceState === "listening" ? "bg-emerald-400" : "bg-violet-400"}`} />
                <span className="hidden sm:inline text-[11px]">
                  {voiceState === "listening" ? (liveTranscript || "Listening...") : "Speaking..."}
                </span>
                <button
                  type="button"
                  onClick={voiceState === "listening" ? stopVoiceInput : handleStopSpeaking}
                  className="text-white/60 hover:text-white text-[10px] sm:text-[11px] ml-1 font-bold cursor-pointer"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Ask Gemini Quick Tip */}
            <button
              type="button"
              onClick={() => sendMessage("Give me a personalised health tip for today.", false)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs sm:text-sm font-semibold hover:bg-emerald-500/20 transition cursor-pointer"
              title="Ask Gemini for a daily health tip"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="currentColor" opacity="0.8" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="hidden md:inline">Ask Gemini</span>
            </button>

            {/* Auto-Speak Audio Toggle */}
            <button
              type="button"
              onClick={handleToggleAutoSpeak}
              title={`Voice audio: ${autoSpeakVoice ? "ON" : "OFF"}`}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                autoSpeakVoice
                  ? "bg-violet-500/15 border-violet-500/30 text-violet-300"
                  : "bg-white/[0.04] border-white/[0.08] text-white/40 hover:text-white"
              }`}
            >
              🔊 <span className="hidden sm:inline">{autoSpeakVoice ? "ON" : "OFF"}</span>
            </button>

            {/* Profile Avatar */}
            <button
              type="button"
              aria-label="User profile"
              onClick={() => setActivePage("health-profile")}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-emerald-500/15 border border-emerald-500/30 hover:bg-emerald-500/25 transition cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(16,185,129,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden w-full max-w-full">
          {/* Main scrollable column */}
          <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 md:px-8 py-5 sm:py-7 md:py-8 min-w-0 w-full max-w-full">
            {activePage === "medications" && renderMedicationsPage()}
            {activePage === "health-profile" && renderHealthProfilePage()}
            {(activePage === "home" || activePage === "history" || activePage === "reminders") && (
              hasMessages ? renderHomeChatState() : renderHomeEmptyState()
            )}
          </main>

          {/* Right info column (Preserved on desktop xl+) */}
          <aside
            style={{
              width: 280,
              minWidth: 280,
              borderLeft: "1px solid rgba(255,255,255,0.06)",
              background: "rgba(6,10,14,0.55)",
            }}
            className="hidden xl:flex flex-col gap-4 p-7 overflow-y-auto flex-shrink-0"
          >
            <DailyTipCard />
            <RemindersCard medications={medications} onAddMedication={() => setIsManualMedModalOpen(true)} />
            <HealthSummaryCard medications={medications} onViewProfile={() => setActivePage("health-profile")} />
          </aside>
        </div>
      </div>

      {/* Modals */}
      <PregnancyOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onSave={handleSaveProfile}
        initialProfile={profile}
      />
      <PrescriptionScannerModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        onConfirmMedications={handleConfirmBatchMedications}
      />
      <ManualMedicationModal
        isOpen={isManualMedModalOpen}
        onClose={() => setIsManualMedModalOpen(false)}
        onSave={handleAddMedication}
      />
    </div>
  );
}

