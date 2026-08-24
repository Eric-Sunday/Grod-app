/**
 * lib/voice/speechSynthesis.ts
 *
 * Browser Text-to-Speech (TTS) wrapper using Web Speech API (window.speechSynthesis).
 * Cleans markdown/formatting so Grod speaks naturally, empathetic, and without awkward symbols.
 */

const VOICE_PREF_KEY = "grod_voice_auto_speak";

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Retrieve user preference for Auto-Speak Voice Mode (default: false / manual opt-in) */
export function getStoredVoicePreference(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(VOICE_PREF_KEY);
    return raw !== null ? JSON.parse(raw) === true : true; // Default ON once user explores voice
  } catch {
    return true;
  }
}

/** Save user preference for Auto-Speak Voice Mode */
export function saveStoredVoicePreference(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(VOICE_PREF_KEY, JSON.stringify(enabled));
  } catch (err) {
    console.error("[Voice TTS] Failed to save preference:", err);
  }
}

/**
 * Clean markdown symbols, asterisks, hashes, and bullet points
 * so text sounds natural when spoken aloud.
 */
export function cleanTextForSpeech(text: string): string {
  return text
    // Remove markdown headers
    .replace(/^#+\s+/gm, "")
    // Remove bold/italic markdown
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, "$1")
    // Remove bullet points / dashes
    .replace(/^[-*•]\s+/gm, "")
    // Remove markdown links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // Remove code blocks
    .replace(/```[^`]*```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    // Remove multiple consecutive newlines / spaces
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Speak text aloud using browser SpeechSynthesis.
 * Automatically selects a natural, high-quality voice if available.
 */
export function speakText(
  text: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err: string) => void;
  }
): void {
  if (!isSpeechSynthesisSupported()) {
    callbacks?.onError?.("Speech playback is not supported on this browser.");
    return;
  }

  // Cancel any ongoing utterance before speaking new text
  window.speechSynthesis.cancel();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    callbacks?.onEnd?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleaned);
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  utterance.lang = "en-US";

  // Select a natural, clear voice if available
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const preferredVoice = voices.find(
      (v) =>
        (v.name.includes("Natural") ||
         v.name.includes("Google") ||
         v.name.includes("Samantha") ||
         v.name.includes("Karen") ||
         v.name.includes("Serena")) &&
        v.lang.startsWith("en")
    ) || voices.find((v) => v.lang.startsWith("en"));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
  }

  utterance.onstart = () => {
    callbacks?.onStart?.();
  };

  utterance.onend = () => {
    callbacks?.onEnd?.();
  };

  utterance.onerror = (e) => {
    if (e.error === "canceled" || e.error === "interrupted") {
      callbacks?.onEnd?.();
      return;
    }
    callbacks?.onError?.(`Speech synthesis error: ${e.error}`);
  };

  window.speechSynthesis.speak(utterance);
}

/** Stop all active speech playback */
export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

/** Check if speech is currently playing */
export function isSpeaking(): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  return window.speechSynthesis.speaking;
}