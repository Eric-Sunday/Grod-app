"use client";

import React from "react";
import type { VoiceState } from "@/types";

export interface AskGrodInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (query: string) => void;
  isLoading?: boolean;
  className?: string;
  placeholder?: string;
  voiceState?: VoiceState;
  onStartVoice?: () => void;
  onStopVoice?: () => void;
  liveTranscript?: string;
}

export function AskGrodInput({
  value,
  onChange,
  onSubmit,
  isLoading = false,
  className = "",
  placeholder = "Ask Grod anything about your health...",
  voiceState = "idle",
  onStartVoice,
  onStopVoice,
  liveTranscript = "",
}: AskGrodInputProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isLoading) return;
    if (onSubmit) onSubmit(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const isListening = voiceState === "listening";
  const canSend = value.trim().length > 0 && !isLoading && !isListening;

  const handleMicClick = () => {
    if (isListening) {
      onStopVoice?.();
    } else {
      onStartVoice?.();
    }
  };

  const displayPlaceholder = isListening
    ? "Listening... Speak naturally"
    : isLoading
    ? "Grod is thinking..."
    : placeholder;

  const inputValue = isListening && liveTranscript ? liveTranscript : value;

  return (
    <form
      onSubmit={handleSubmit}
      className={["w-full max-w-full", className].filter(Boolean).join(" ")}
    >
      <div
        className="w-full max-w-full flex items-center gap-2 sm:gap-3 px-3.5 sm:px-5 py-3 sm:py-4 rounded-2xl transition-all duration-200"
        style={{
          background: isListening ? "rgba(20, 184, 166, 0.08)" : "var(--surface-card)",
          border: isListening ? "1px solid var(--clr-teal-500)" : "1px solid var(--border-default)",
          boxShadow: isListening
            ? "0 0 20px rgba(20,184,166,0.25), 0 2px 12px rgba(0,0,0,0.3)"
            : "0 2px 12px rgba(0,0,0,0.3)",
          opacity: isLoading ? 0.7 : 1,
        }}
      >
        {/* Mic / Voice Record Button */}
        <button
          type="button"
          onClick={handleMicClick}
          aria-label={isListening ? "Stop voice input" : "Start voice input"}
          title={isListening ? "Stop listening" : "Tap to speak to Grod"}
          disabled={isLoading}
          className={`relative flex-shrink-0 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 p-1 sm:p-1.5 rounded-lg ${
            isListening ? "text-rose-400 bg-rose-500/15" : "text-white/40 hover:text-teal-400"
          }`}
        >
          {isListening ? (
            /* Active Listening Pulse Icon */
            <span className="relative flex items-center justify-center">
              <span className="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75 animate-ping" />
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
              </svg>
            </span>
          ) : (
            /* Idle Microphone Icon */
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="22" />
            </svg>
          )}
        </button>

        {/* Text Input */}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={displayPlaceholder}
          aria-label="Ask Grod a question"
          disabled={isLoading || isListening}
          className="flex-1 min-w-0 bg-transparent text-sm leading-normal outline-none disabled:cursor-not-allowed text-white placeholder-white/30"
          maxLength={2000}
          autoComplete="off"
        />

        {/* Send / Stop Action Button */}
        {isListening ? (
          <button
            type="button"
            onClick={onStopVoice}
            aria-label="Done speaking"
            className="flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-500 text-white hover:bg-teal-600 transition cursor-pointer active:scale-95 shadow-sm"
          >
            Done
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            aria-label={isLoading ? "Waiting for response..." : "Send message"}
            className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-95 disabled:opacity-25 disabled:cursor-not-allowed"
            style={{
              background: canSend ? "var(--clr-teal-500)" : "rgba(255,255,255,0.06)",
              boxShadow: canSend ? "0 0 12px rgba(20,184,166,0.35)" : "none",
            }}
          >
            {isLoading ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" className="animate-spin">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: canSend ? "#fff" : "rgba(255,255,255,0.5)" }}>
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
