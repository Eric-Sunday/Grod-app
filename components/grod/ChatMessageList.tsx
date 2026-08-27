"use client";

import React, { useEffect, useRef } from "react";
import type { ChatMessage } from "@/types";

/* ── Typing indicator ─────────────────────────────────────── */
function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
      {/* Avatar */}
      <div
        className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5"
        style={{
          background: "linear-gradient(135deg, var(--clr-teal-500) 0%, var(--clr-accent-500) 100%)",
          boxShadow: "0 0 10px rgba(20,184,166,0.35)",
        }}
        aria-hidden="true"
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4" fill="white" opacity="0.9" />
          <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5" opacity="0.4" />
        </svg>
      </div>

      {/* Dots */}
      <div
        className="px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-default)",
        }}
        aria-label="Grod is thinking"
        role="status"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: "var(--clr-teal-400)",
              animation: `typing-dot 1.4s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ── Single message bubble ────────────────────────────────── */
function MessageBubble({
  message,
  onSpeak,
  isSpeakingThis,
  onStopSpeaking,
}: {
  message: ChatMessage;
  onSpeak?: (text: string) => void;
  isSpeakingThis?: boolean;
  onStopSpeaking?: () => void;
}) {
  const isUser = message.role === "user";

  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar — only for assistant */}
      {!isUser && (
        <div
          className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5"
          style={{
            background: "linear-gradient(135deg, var(--clr-teal-500) 0%, var(--clr-accent-500) 100%)",
            boxShadow: "0 0 10px rgba(20,184,166,0.25)",
          }}
          aria-hidden="true"
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4" fill="white" opacity="0.9" />
            <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5" opacity="0.4" />
          </svg>
        </div>
      )}

      {/* Bubble */}
      <div className="flex flex-col gap-1 max-w-[85%] sm:max-w-[75%]">
        <div
          className="px-4 py-3 rounded-2xl text-sm leading-relaxed animate-fade-in"
          style={
            isUser
              ? {
                  background: "rgba(20,184,166,0.14)",
                  border: "1px solid rgba(20,184,166,0.25)",
                  color: "#fff",
                  borderBottomRightRadius: 4,
                }
              : {
                  background: "var(--surface-card)",
                  border: isSpeakingThis
                    ? "1px solid var(--clr-teal-400)"
                    : "1px solid var(--border-default)",
                  color: "rgba(255,255,255,0.88)",
                  borderBottomLeftRadius: 4,
                  boxShadow: isSpeakingThis ? "0 0 15px rgba(20,184,166,0.2)" : undefined,
                }
          }
        >
          {message.content.split("\n").map((line, i) => (
            <React.Fragment key={i}>
              {line}
              {i < message.content.split("\n").length - 1 && <br />}
            </React.Fragment>
          ))}
        </div>

        {/* Audio speaker button for Assistant messages */}
        {!isUser && onSpeak && (
          <div className="flex items-center gap-2 pl-1 pt-0.5">
            {isSpeakingThis ? (
              <button
                type="button"
                onClick={onStopSpeaking}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-400 hover:text-teal-300 transition cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
                Stop audio
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSpeak(message.content)}
                title="Listen to response"
                className="inline-flex items-center gap-1 text-[11px] text-white/40 hover:text-white/80 transition cursor-pointer"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
                Listen
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Error banner ─────────────────────────────────────────── */
function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm animate-fade-in"
      style={{
        background: "rgba(244,63,94,0.08)",
        border: "1px solid rgba(244,63,94,0.2)",
        color: "rgba(255,255,255,0.7)",
      }}
      role="alert"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(244,63,94,0.8)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-shrink-0">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="text-xs font-semibold transition-colors cursor-pointer"
        style={{ color: "var(--clr-teal-400)" }}
      >
        Retry
      </button>
    </div>
  );
}

/* ── Main chat list ───────────────────────────────────────── */
export interface ChatMessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSpeakMessage?: (text: string) => void;
  speakingMessageIndex?: number | null;
  onStopSpeaking?: () => void;
}

export function ChatMessageList({
  messages,
  isLoading,
  error,
  onRetry,
  onSpeakMessage,
  speakingMessageIndex = null,
  onStopSpeaking,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, error]);

  return (
    <>
      <style>{`
        @keyframes typing-dot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40%            { transform: scale(1);   opacity: 1;   }
        }
      `}</style>

      <div className="flex flex-col gap-4 px-4 py-4 pb-2">
        {messages.map((msg, i) => (
          <MessageBubble
            key={i}
            message={msg}
            onSpeak={onSpeakMessage}
            isSpeakingThis={speakingMessageIndex === i}
            onStopSpeaking={onStopSpeaking}
          />
        ))}

        {isLoading && <TypingIndicator />}

        {error && !isLoading && (
          <ErrorBanner message={error} onRetry={onRetry} />
        )}

        <div ref={bottomRef} aria-hidden="true" />
      </div>
    </>
  );
}