'use client';

import { Capacitor, registerPlugin } from '@capacitor/core';

type AccessibilitySettingsPlugin = {
  open: () => Promise<void>;
};

const NativeAccessibilitySettings = registerPlugin<AccessibilitySettingsPlugin>('AccessibilitySettings');

export async function openAccessibilitySettings() {
  if (!Capacitor.isNativePlatform()) {
    throw new Error('Open your device Accessibility settings to enable a screen reader.');
  }
  await NativeAccessibilitySettings.open();
}
