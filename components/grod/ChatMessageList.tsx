"use client";

import React, { useRef, useEffect } from "react";
import type { ChatMessage } from "@/types";

/* Markdown Formatter Component for AI Responses */
function FormattedMessageContent({ content, isUser }: { content: string; isUser: boolean }) {
  if (isUser) {
    return (
      <p className="text-sm sm:text-[14.5px] leading-relaxed whitespace-pre-wrap break-words" style={{ overflowWrap: "anywhere" }}>
        {content}
      </p>
    );
  }

  // Parse structured markdown sections for AI responses
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let currentList: React.ReactNode[] = [];
  let listType: "ul" | "ol" | null = null;

  const flushList = () => {
    if (currentList.length > 0) {
      if (listType === "ol") {
        elements.push(
          <ol key={`ol-${elements.length}`} className="list-decimal pl-5 my-2.5 space-y-1.5 text-white/85 text-sm sm:text-[14px]">
            {currentList}
          </ol>
        );
      } else {
        elements.push(
          <ul key={`ul-${elements.length}`} className="list-none pl-1 my-2.5 space-y-1.5 text-white/85 text-sm sm:text-[14px]">
            {currentList}
          </ul>
        );
      }
      currentList = [];
      listType = null;
    }
  };

  const formatInlineText = (text: string): React.ReactNode => {
    // Bold: **text** or __text__
    const parts = text.split(/(\*\*.*?\*\*|__.*?__|`.*?`)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("__") && part.endsWith("__")) {
        return (
          <strong key={index} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={index}
            className="px-1.5 py-0.5 rounded text-xs font-mono text-teal-300 bg-teal-950/50 border border-teal-500/20"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      return;
    }

    // Heading 3 or 4: ### Heading
    if (trimmed.startsWith("### ")) {
      flushList();
      elements.push(
        <h4
          key={`h4-${idx}`}
          className="text-sm sm:text-[15px] font-bold text-teal-400 mt-3.5 mb-1.5 tracking-tight flex items-center gap-1.5"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
          {formatInlineText(trimmed.replace(/^###\s+/, ""))}
        </h4>
      );
      return;
    }

    // Heading 2: ## Heading
    if (trimmed.startsWith("## ")) {
      flushList();
      elements.push(
        <h3
          key={`h3-${idx}`}
          className="text-base sm:text-[16px] font-bold text-white mt-4 mb-2 tracking-tight"
        >
          {formatInlineText(trimmed.replace(/^##\s+/, ""))}
        </h3>
      );
      return;
    }

    // Emergency / Warning Callout: Check for emergency phrases
    if (
      trimmed.toLowerCase().includes("emergency medical care") ||
      trimmed.toLowerCase().includes("urgent medical attention") ||
      trimmed.toLowerCase().includes("call your local emergency")
    ) {
      flushList();
      elements.push(
        <div
          key={`warn-${idx}`}
          className="p-3 my-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-200 text-xs sm:text-[13px] leading-relaxed flex items-start gap-2.5"
        >
          <span className="text-rose-400 font-bold text-sm">⚠️</span>
          <div className="flex-1">{formatInlineText(trimmed)}</div>
        </div>
      );
      return;
    }

    // Bullet list: * Item or - Item or • Item
    if (/^[\*\-•]\s+/.test(trimmed)) {
      listType = "ul";
      const itemText = trimmed.replace(/^[\*\-•]\s+/, "");
      currentList.push(
        <li key={`li-${idx}`} className="flex items-start gap-2 text-white/90">
          <span className="text-teal-400 font-bold text-xs mt-1 select-none flex-shrink-0">•</span>
          <span className="flex-1 leading-relaxed">{formatInlineText(itemText)}</span>
        </li>
      );
      return;
    }

    // Numbered list: 1. Item
    if (/^\d+\.\s+/.test(trimmed)) {
      listType = "ol";
      const itemText = trimmed.replace(/^\d+\.\s+/, "");
      currentList.push(
        <li key={`li-${idx}`} className="leading-relaxed pl-1">
          {formatInlineText(itemText)}
        </li>
      );
      return;
    }

    // Normal paragraph
    flushList();
    elements.push(
      <p
        key={`p-${idx}`}
        className="text-sm sm:text-[14.5px] leading-relaxed text-white/90 my-1.5 break-words"
        style={{ overflowWrap: "anywhere" }}
      >
        {formatInlineText(trimmed)}
      </p>
    );
  });

  flushList();

  return <div className="grod-markdown flex flex-col gap-0.5">{elements}</div>;
}

/* Typing Indicator with Grod Orb theme */
function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5 sm:gap-3 animate-fade-in">
      {/* Orb Avatar */}
      <div
        className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5"
        style={{
          background: "linear-gradient(135deg, var(--clr-teal-500) 0%, var(--clr-accent-500) 100%)",
          boxShadow: "0 0 12px rgba(20,184,166,0.35)",
        }}
        aria-hidden="true"
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4" fill="white" opacity="0.9" />
          <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5" opacity="0.4" />
        </svg>
      </div>

      {/* Typing Bubble */}
      <div
        className="px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-default)",
        }}
        aria-label="Grod is thinking"
        role="status"
      >
        <span className="text-xs text-teal-400 font-medium tracking-wide mr-1">Thinking</span>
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

/* Single message bubble */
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
    <div className={`flex items-start gap-2.5 sm:gap-3 w-full ${isUser ? "flex-row-reverse" : "flex-row"}`}>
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
      <div className={`flex flex-col gap-1 w-auto max-w-[94%] sm:max-w-[85%] md:max-w-[80%]`}>
        <div
          className="px-4 py-3.5 rounded-2xl animate-fade-in"
          style={
            isUser
              ? {
                  background: "rgba(20,184,166,0.14)",
                  border: "1px solid rgba(20,184,166,0.25)",
                  color: "#ffffff",
                  borderBottomRightRadius: 4,
                }
              : {
                  background: "var(--surface-card)",
                  border: isSpeakingThis
                    ? "1px solid var(--clr-teal-400)"
                    : "1px solid var(--border-default)",
                  color: "rgba(255,255,255,0.92)",
                  borderBottomLeftRadius: 4,
                  boxShadow: isSpeakingThis ? "0 0 15px rgba(20,184,166,0.2)" : "var(--shadow-card)",
                }
          }
        >
          <FormattedMessageContent content={message.content} isUser={isUser} />
        </div>

        {/* Audio speaker button for Assistant messages */}
        {!isUser && onSpeak && (
          <div className="flex items-center gap-2 pl-1 pt-0.5">
            {isSpeakingThis ? (
              <button
                type="button"
                onClick={onStopSpeaking}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-400 hover:text-teal-300 transition cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
                Stop audio
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSpeak(message.content)}
                title="Listen to response"
                className="inline-flex items-center gap-1.5 text-[11px] text-white/40 hover:text-white/80 transition cursor-pointer"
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

/* Error banner with retry */
function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs sm:text-sm animate-fade-in w-full"
      style={{
        background: "rgba(244,63,94,0.08)",
        border: "1px solid rgba(244,63,94,0.25)",
        color: "rgba(255,255,255,0.85)",
      }}
      role="alert"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(244,63,94,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-shrink-0">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span className="flex-1 break-words leading-relaxed">{message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer bg-teal-500/15 border border-teal-500/30 text-teal-300 hover:bg-teal-500/25 flex-shrink-0"
      >
        Retry
      </button>
    </div>
  );
}

/* Main chat list */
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

      <div className="flex flex-col gap-4 px-1 sm:px-3 py-2 sm:py-4 pb-2 w-full max-w-full">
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
