'use client';

import { Capacitor } from '@capacitor/core';
import { ScreenReader } from '@capacitor/screen-reader';

export async function speak(value: string) {
  if (Capacitor.isNativePlatform()) {
    const state = await ScreenReader.isEnabled().catch(() => ({ value: false }));
    if (!state.value) return false;
    await ScreenReader.speak({ value, language: 'en' });
    return true;
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(value));
    return true;
  }
  return false;
}
