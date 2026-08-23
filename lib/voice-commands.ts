'use client';

import { Capacitor, registerPlugin } from '@capacitor/core';

type PermissionState = 'prompt' | 'prompt-with-rationale' | 'granted' | 'denied';

type VoiceCommandsPlugin = {
  checkPermissions: () => Promise<{ microphone: PermissionState }>;
  requestPermissions: () => Promise<{ microphone: PermissionState }>;
  startListening: (options: { language?: string; maxResults?: number }) => Promise<{ matches: string[] }>;
  stopListening: () => Promise<{ stopped: true }>;
  speak: (options: { text: string; language?: string }) => Promise<{ completed: true }>;
};

type WebSpeechResult = {
  readonly length: number;
  readonly [index: number]: { transcript: string; confidence: number };
};

type WebSpeechEvent = Event & {
  readonly results: {
    readonly length: number;
    readonly [index: number]: WebSpeechResult;
  };
};

type WebSpeechErrorEvent = Event & { error?: string; message?: string };

type WebSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onresult: ((event: WebSpeechEvent) => void) | null;
  onerror: ((event: WebSpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type WebSpeechRecognitionConstructor = new () => WebSpeechRecognition;

const NativeVoiceCommands = registerPlugin<VoiceCommandsPlugin>('VoiceCommands');
let activeWebRecognition: WebSpeechRecognition | null = null;

function webRecognitionConstructor() {
  if (typeof window === 'undefined') return undefined;
  const voiceWindow = window as typeof window & {
    SpeechRecognition?: WebSpeechRecognitionConstructor;
    webkitSpeechRecognition?: WebSpeechRecognitionConstructor;
  };
  return voiceWindow.SpeechRecognition ?? voiceWindow.webkitSpeechRecognition;
}

function voiceError(code: string) {
  if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'permission-denied') {
    return new Error('Microphone permission is required for voice commands. Allow it in your browser or app settings.');
  }
  if (code === 'no-speech' || code === 'aborted') {
    return new Error('I did not hear anything. Try again and speak after the listening message.');
  }
  if (code === 'audio-capture') {
    return new Error('No working microphone was found on this device.');
  }
  if (code === 'network') {
    return new Error('Voice recognition could not reach its speech service. Check your connection and try again.');
  }
  return new Error('Voice recognition stopped unexpectedly. Please try again.');
}

async function speakWithBrowser(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();

  return new Promise<boolean>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 0.95;
    let settled = false;
    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(value);
    };
    const timeout = window.setTimeout(() => {
      window.speechSynthesis.cancel();
      finish(true);
    }, Math.max(3500, text.length * 85));
    utterance.onend = () => finish(true);
    utterance.onerror = () => finish(false);
    window.speechSynthesis.speak(utterance);
  });
}

/** Speaks a short prompt and resolves only after it finishes, so recognition cannot hear the prompt itself. */
export async function speakVoicePrompt(text: string) {
  if (Capacitor.isNativePlatform()) {
    try {
      await NativeVoiceCommands.speak({ text, language: 'en-IN' });
      return true;
    } catch (error) {
      const code = error && typeof error === 'object' && 'code' in error
        ? String((error as { code: unknown }).code).toLowerCase()
        : '';
      // Cancellation is deliberate when the user presses Yes, No, or Close. Do not replay it in WebView.
      if (code.includes('cancel') || code.includes('stop') || code.includes('progress')) return false;
      // Older APKs may not contain the native plugin yet; WebView speech is a useful fallback.
    }
  }
  return speakWithBrowser(text);
}

export function isVoiceRecognitionAvailable() {
  return Capacitor.isNativePlatform() || Boolean(webRecognitionConstructor());
}

/** Runs one short recognition session. It never restarts or listens continuously. */
export async function listenForOneCommand() {
  if (Capacitor.isNativePlatform()) {
    try {
      const permission = await NativeVoiceCommands.checkPermissions();
      if (permission.microphone !== 'granted') {
        const requested = await NativeVoiceCommands.requestPermissions();
        if (requested.microphone !== 'granted') throw voiceError('permission-denied');
      }
      const result = await NativeVoiceCommands.startListening({ language: 'en-IN', maxResults: 5 });
      const match = result.matches.find((item) => item.trim());
      if (!match) throw voiceError('no-speech');
      return match.trim();
    } catch (error) {
      if (error instanceof Error && error.message.length > 20) throw error;
      const code = error && typeof error === 'object' && 'code' in error
        ? String((error as { code: unknown }).code)
        : 'unknown';
      throw voiceError(code);
    }
  }

  const Recognition = webRecognitionConstructor();
  if (!Recognition) {
    throw new Error('Voice recognition is not supported here. Use Chrome, Edge, or the Roamly Android app.');
  }

  return new Promise<string>((resolve, reject) => {
    const recognition = new Recognition();
    activeWebRecognition?.abort();
    activeWebRecognition = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-IN';
    recognition.maxAlternatives = 5;
    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timeout);
      if (activeWebRecognition === recognition) activeWebRecognition = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
    };
    const fail = (error: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };
    const timeout = window.setTimeout(() => {
      recognition.abort();
      fail(voiceError('no-speech'));
    }, 14_000);

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (!transcript) return fail(voiceError('no-speech'));
      settled = true;
      cleanup();
      recognition.stop();
      resolve(transcript);
    };
    recognition.onerror = (event) => fail(voiceError(event.error ?? 'unknown'));
    recognition.onend = () => fail(voiceError('no-speech'));

    try {
      recognition.start();
    } catch {
      fail(new Error('The microphone is already busy. Wait a moment and try again.'));
    }
  });
}

export async function stopVoiceCommand() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  if (activeWebRecognition) {
    const recognition = activeWebRecognition;
    activeWebRecognition = null;
    recognition.abort();
  }
  if (Capacitor.isNativePlatform()) {
    await NativeVoiceCommands.stopListening().catch(() => undefined);
  }
}
