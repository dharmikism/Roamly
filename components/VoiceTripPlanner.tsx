'use client';

import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Check, LoaderCircle, Mic, MicOff, Volume2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import {
  isVoiceRecognitionAvailable,
  listenForOneCommand,
  speakVoicePrompt,
  stopVoiceCommand,
} from '@/lib/voice-commands';
import type { VoiceDestination } from '@/lib/voice-destinations';

type VoicePhase =
  | 'prompting'
  | 'listening-command'
  | 'confirming'
  | 'listening-confirmation'
  | 'opening'
  | 'error';

export default function VoiceTripPlanner() {
  const router = useRouter();
  const { mode: authMode } = useAuth();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<VoicePhase>('prompting');
  const [status, setStatus] = useState('');
  const [transcript, setTranscript] = useState('');
  const [pending, setPending] = useState<VoiceDestination | null>(null);
  const [queuedAppUrl, setQueuedAppUrl] = useState<string | null>(null);
  const operation = useRef(0);
  const lastAppUrl = useRef({ url: '', receivedAt: 0 });

  function stillCurrent(token: number) {
    return operation.current === token;
  }

  async function fail(token: number, message: string, spoken = message) {
    if (!stillCurrent(token)) return;
    setPhase('error');
    setStatus(message);
    await speakVoicePrompt(spoken);
  }

  async function acceptDestination(destination: VoiceDestination, existingToken?: number) {
    const token = existingToken ?? ++operation.current;
    if (existingToken === undefined) await stopVoiceCommand();
    if (!stillCurrent(token)) return;
    setPhase('opening');
    setStatus(`Opening the planner for ${destination.displayName}.`);
    await speakVoicePrompt(`Yes. Opening the trip planner for ${destination.displayName}.`);
    if (!stillCurrent(token)) return;
    const route = `/planner?destination=${encodeURIComponent(destination.plannerValue)}`;
    router.push(route);
    window.dispatchEvent(
      new CustomEvent('roamly:voice-destination', { detail: destination.plannerValue }),
    );
    setOpen(false);
  }

  async function rejectDestination(token = ++operation.current) {
    await stopVoiceCommand();
    if (!stillCurrent(token)) return;
    setStatus('Trip planning cancelled.');
    await speakVoicePrompt('No problem. Trip planning cancelled.');
    if (stillCurrent(token)) setOpen(false);
  }

  async function listenForConfirmation(destination: VoiceDestination, token: number, attempt = 0) {
    if (!stillCurrent(token)) return;
    setPhase('listening-confirmation');
    setStatus(`Listening for yes or no about ${destination.displayName}…`);
    try {
      const answerText = await listenForOneCommand();
      if (!stillCurrent(token)) return;
      setTranscript(answerText);
      const { parseVoiceConfirmation } = await import('@/lib/voice-destinations');
      const answer = parseVoiceConfirmation(answerText);
      if (answer === 'yes') return void acceptDestination(destination, token);
      if (answer === 'no') return void rejectDestination(token);
      if (attempt === 0) {
        setPhase('confirming');
        setStatus(`I heard “${answerText}”. Please say yes or no.`);
        await speakVoicePrompt('Please say yes or no.');
        return void listenForConfirmation(destination, token, 1);
      }
      await fail(token, 'I could not understand the answer. Use Yes, No, or Listen again.', 'I could not understand. Use the buttons or try again.');
    } catch (error) {
      if (!stillCurrent(token)) return;
      await fail(token, error instanceof Error ? error.message : 'I could not hear your answer.');
    }
  }

  async function confirmDestination(destination: VoiceDestination, token: number) {
    if (!stillCurrent(token)) return;
    setPending(destination);
    setPhase('confirming');
    setStatus(`Plan a trip to ${destination.displayName}?`);
    await speakVoicePrompt(`Plan a trip to ${destination.displayName}? Say yes or no.`);
    if (!stillCurrent(token)) return;
    await listenForConfirmation(destination, token);
  }

  async function resolveAndConfirm(rawDestination: string, token: number) {
    const { resolveVoiceDestination } = await import('@/lib/voice-destinations');
    const destination = resolveVoiceDestination(rawDestination);
    if (!stillCurrent(token)) return;
    if (!destination) {
      await fail(
        token,
        `I could not find “${rawDestination}” in Roamly's destinations.`,
        `I could not find ${rawDestination}. Try another city or attraction.`,
      );
      return;
    }
    await confirmDestination(destination, token);
  }

  async function startVoiceCommand() {
    const token = ++operation.current;
    await stopVoiceCommand();
    if (!stillCurrent(token)) return;
    setOpen(true);
    setPending(null);
    setTranscript('');
    if (!isVoiceRecognitionAvailable()) {
      await fail(token, 'Voice recognition is not supported here. Use Chrome, Edge, or the Roamly Android app.');
      return;
    }
    setPhase('prompting');
    setStatus('Getting the microphone ready…');
    await speakVoicePrompt('What trip should I plan? Say, plan a trip to Bengaluru.');
    if (!stillCurrent(token)) return;
    setPhase('listening-command');
    setStatus('Listening… Say “Plan a trip to Bengaluru”.');
    try {
      const command = await listenForOneCommand();
      if (!stillCurrent(token)) return;
      setTranscript(command);
      const { extractTripDestination } = await import('@/lib/voice-destinations');
      const rawDestination = extractTripDestination(command);
      if (!rawDestination) {
        await fail(
          token,
          `I heard “${command}”. Try saying “Plan a trip to Bengaluru”.`,
          'I did not understand that command. Try saying, plan a trip to Bengaluru.',
        );
        return;
      }
      await resolveAndConfirm(rawDestination, token);
    } catch (error) {
      if (!stillCurrent(token)) return;
      await fail(token, error instanceof Error ? error.message : 'Voice recognition failed. Please try again.');
    }
  }

  async function listenAgainForConfirmation() {
    if (!pending) return void startVoiceCommand();
    const token = ++operation.current;
    await stopVoiceCommand();
    if (!stillCurrent(token)) return;
    setOpen(true);
    setPhase('confirming');
    setStatus(`Plan a trip to ${pending.displayName}?`);
    await speakVoicePrompt(`Please say yes or no. Plan a trip to ${pending.displayName}?`);
    if (stillCurrent(token)) await listenForConfirmation(pending, token);
  }

  async function closeVoicePanel() {
    operation.current += 1;
    setOpen(false);
    await stopVoiceCommand();
  }

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let listener: { remove: () => Promise<void> } | null = null;
    const queueUrl = (url?: string) => {
      if (!url) return;
      const now = Date.now();
      if (lastAppUrl.current.url === url && now - lastAppUrl.current.receivedAt < 2500) return;
      lastAppUrl.current = { url, receivedAt: now };
      setQueuedAppUrl(url);
    };
    void App.addListener('appUrlOpen', ({ url }) => queueUrl(url)).then((handle) => {
      listener = handle;
    });
    void App.getLaunchUrl().then((result) => queueUrl(result?.url)).catch(() => undefined);
    return () => {
      void listener?.remove();
    };
  }, []);

  useEffect(() => {
    if (!queuedAppUrl || authMode === 'loading' || authMode === 'signed-out') return;
    setQueuedAppUrl(null);
    const token = ++operation.current;
    void stopVoiceCommand().then(async () => {
      if (!stillCurrent(token)) return;
      const { destinationFromAppUrl } = await import('@/lib/voice-destinations');
      const rawDestination = destinationFromAppUrl(queuedAppUrl);
      if (!stillCurrent(token) || !rawDestination) return;
      setOpen(true);
      setTranscript(`Google Assistant: ${rawDestination}`);
      await resolveAndConfirm(rawDestination, token);
    });
  }, [authMode, queuedAppUrl]);

  useEffect(() => () => {
    operation.current += 1;
    void stopVoiceCommand();
  }, []);

  const isListening = phase === 'listening-command' || phase === 'listening-confirmation';
  const isBusy = phase === 'prompting' || phase === 'confirming' || phase === 'opening';

  return (
    <>
      <div className="pointer-events-none fixed bottom-[76px] left-1/2 z-[60] flex w-full max-w-[520px] -translate-x-1/2 justify-end px-4">
        <button
          type="button"
          onClick={() => void startVoiceCommand()}
          aria-label="Plan a trip with voice"
          aria-expanded={open}
          className="pointer-events-auto grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-[#176b4d] text-white shadow-[0_10px_30px_rgba(10,60,41,.35)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#e7b84c]"
        >
          <Mic size={23} aria-hidden="true" />
        </button>
      </div>

      {open && (
        <section
          role="dialog"
          aria-label="Voice trip planner"
          aria-describedby="voice-trip-status"
          className="fixed bottom-[145px] left-1/2 z-[61] w-[calc(100%-24px)] max-w-[496px] -translate-x-1/2 rounded-[26px] border border-[#dbe7e0] bg-white p-4 shadow-[0_18px_55px_rgba(11,45,34,.28)]"
        >
          <div className="flex items-start gap-3">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${isListening ? 'animate-pulse bg-[#176b4d] text-white' : phase === 'error' ? 'bg-[#fff0e8] text-[#9a4d1b]' : 'bg-[#eaf5ef] text-[#176b4d]'}`} aria-hidden="true">
              {isListening ? <Mic size={21} /> : phase === 'error' ? <MicOff size={21} /> : isBusy ? <LoaderCircle size={21} className="animate-spin" /> : <Volume2 size={21} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-black uppercase tracking-[.16em] text-[#176b4d]">Voice trip planner</div>
              <p id="voice-trip-status" aria-live="polite" className="mt-1 text-sm font-bold leading-5">{status}</p>
              {transcript && <p className="mt-1 truncate text-xs text-[#718079]">Heard: “{transcript}”</p>}
            </div>
            <button type="button" onClick={() => void closeVoicePanel()} aria-label="Cancel voice command" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1f5f2] text-[#43534c]">
              <X size={17} aria-hidden="true" />
            </button>
          </div>

          {pending && (phase === 'confirming' || phase === 'listening-confirmation' || phase === 'error') && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => void acceptDestination(pending)} className="primary flex items-center justify-center gap-2" aria-label={`Yes, plan a trip to ${pending.displayName}`}>
                <Check size={17} aria-hidden="true" /> Yes
              </button>
              <button type="button" onClick={() => void rejectDestination()} className="secondary flex items-center justify-center gap-2" aria-label="No, cancel this trip plan">
                <X size={17} aria-hidden="true" /> No
              </button>
            </div>
          )}

          {phase === 'error' && (
            <button type="button" onClick={() => void listenAgainForConfirmation()} className="secondary mt-3 w-full">
              {pending ? 'Listen for yes or no again' : 'Try voice command again'}
            </button>
          )}
          <p className="mt-3 text-[10px] leading-4 text-[#718079]">The microphone listens for one command and then stops. It does not record continuously.</p>
        </section>
      )}
    </>
  );
}
