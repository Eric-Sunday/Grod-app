/**
 * lib/voice/speechRecognition.ts
 *
 * Browser Speech Recognition (STT) wrapper using Web Speech API.
 * Supports window.SpeechRecognition and window.webkitSpeechRecognition.
 * Provides graceful fallback and detailed error reporting.
 */

export interface SpeechRecognitionCallbacks {
  onStart?: () => void;
  onTranscript: (transcript: string, isFinal: boolean) => void;
  onError: (errorMessage: string) => void;
  onEnd: () => void;
}

export interface SpeechRecognitionController {
  start: () => void;
  stop: () => void;
  abort: () => void;
  isSupported: boolean;
}

/** Check if Speech Recognition is supported in current browser */
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
}

/**
 * Initialize Speech Recognition instance with lifecycle callbacks.
 */
export function createSpeechRecognizer(
  callbacks: SpeechRecognitionCallbacks
): SpeechRecognitionController {
  if (!isSpeechRecognitionSupported()) {
    return {
      start: () => callbacks.onError("Voice input is not supported in this browser. You can type your question instead."),
      stop: () => {},
      abort: () => {},
      isSupported: false,
    };
  }

  const SpeechRecognitionAPI =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  let recognition: any = null;
  let isListening = false;

  try {
    recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      callbacks.onStart?.();
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          finalTranscript += item[0].transcript;
        } else {
          interimTranscript += item[0].transcript;
        }
      }

      if (finalTranscript) {
        callbacks.onTranscript(finalTranscript.trim(), true);
      } else if (interimTranscript) {
        callbacks.onTranscript(interimTranscript.trim(), false);
      }
    };

    recognition.onerror = (event: any) => {
      isListening = false;
      let msg = "Could not capture voice input. Please try again.";

      if (event.error === "not-allowed" || event.error === "permission-denied") {
        msg = "Microphone access was denied. Please allow microphone permissions in your browser settings to use voice input.";
      } else if (event.error === "no-speech") {
        msg = "No speech was detected. Tap the microphone and speak clearly.";
      } else if (event.error === "network") {
        msg = "Network connection issue during speech recognition. Please check your internet connection.";
      } else if (event.error === "aborted") {
        return; // User canceled intentionally
      }

      callbacks.onError(msg);
    };

    recognition.onend = () => {
      isListening = false;
      callbacks.onEnd();
    };

  } catch (err) {
    console.error("[Voice STT] Initialization error:", err);
    return {
      start: () => callbacks.onError("Unable to start speech recognition on this device."),
      stop: () => {},
      abort: () => {},
      isSupported: false,
    };
  }

  return {
    start: () => {
      try {
        if (!isListening) {
          recognition.start();
        }
      } catch (err) {
        console.warn("[Voice STT] Start error:", err);
      }
    },
    stop: () => {
      try {
        if (isListening) {
          recognition.stop();
        }
      } catch (err) {
        console.warn("[Voice STT] Stop error:", err);
      }
    },
    abort: () => {
      try {
        if (isListening) {
          recognition.abort();
        }
      } catch (err) {
        console.warn("[Voice STT] Abort error:", err);
      }
    },
    isSupported: true,
  };
}