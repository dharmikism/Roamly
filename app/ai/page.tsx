'use client';

import Link from 'next/link';
import { FormEvent, useRef, useState } from 'react';
import { ArrowLeft, Bot, LoaderCircle, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { askRoamlyAI, type RoamlyAIMessage } from '@/lib/roamly-ai';

const welcome: RoamlyAIMessage = {
  role: 'assistant',
  content:
    'Hi! I’m Roamly AI. Ask me to compare destinations, plan an accessible day, estimate a trip budget, or make an international checklist.',
};

const suggestions = [
  'Plan a wheelchair-friendly weekend in Hyderabad',
  'Make my international travel checklist',
  'Where should I go in India under ₹20,000?',
  'Suggest quieter places for a family trip',
];

export default function AIPage() {
  const [messages, setMessages] = useState<RoamlyAIMessage[]>([welcome]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const next = [...messages, { role: 'user' as const, content: trimmed }];
    setMessages(next);
    setInput('');
    setError('');
    setBusy(true);

    try {
      const reply = await askRoamlyAI(next.slice(1).slice(-12));
      setMessages((current) => [...current, { role: 'assistant', content: reply }]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not reach Roamly AI.');
    } finally {
      setBusy(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  return (
    <div className="flex min-h-[calc(100dvh-96px)] flex-col bg-[#f7faf8] fade-in">
      <header className="sticky top-0 z-10 border-b border-[#e5ebe7] bg-white/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Back home" className="grid h-10 w-10 place-items-center rounded-full bg-[#eef5f1]">
            <ArrowLeft size={19} aria-hidden="true" />
          </Link>
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#163d30] text-white">
            <Sparkles size={21} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="font-black">Roamly AI</h1>
            <p className="text-xs muted">Your travel planning copilot</p>
          </div>
          <Link href="/planner" className="rounded-full bg-[#eaf5ef] px-3 py-2 text-xs font-black text-[#176b4d]">
            Planner
          </Link>
        </div>
      </header>

      <div className="flex-1 space-y-4 px-4 py-5" aria-live="polite">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {message.role === 'assistant' && (
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#dcefe4] text-[#176b4d]">
                <Bot size={17} aria-hidden="true" />
              </span>
            )}
            <div className={`max-w-[82%] whitespace-pre-wrap rounded-[20px] px-4 py-3 text-sm leading-6 ${
              message.role === 'user'
                ? 'rounded-br-md bg-[#163d30] text-white'
                : 'rounded-bl-md border border-[#e3eae6] bg-white text-[#263a32] shadow-sm'
            }`}>
              {message.content}
            </div>
          </div>
        ))}

        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {suggestions.map((suggestion) => (
              <button key={suggestion} type="button" onClick={() => void send(suggestion)} className="chip text-left whitespace-normal">
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {busy && (
          <div className="flex items-center gap-2 text-sm muted">
            <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
            Roamly is thinking…
          </div>
        )}
        {error && <div role="alert" className="rounded-2xl border border-[#f0d6cf] bg-[#fff5f2] p-3 text-sm text-[#8c3c2b]">{error}</div>}
      </div>

      <form onSubmit={submit} className="sticky bottom-[70px] border-t border-[#e5ebe7] bg-white/95 p-3 backdrop-blur">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            aria-label="Message Roamly AI"
            rows={1}
            maxLength={2000}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void send(input);
              }
            }}
            placeholder="Ask about your next trip…"
            className="input min-h-12 max-h-32 resize-none"
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send message" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#163d30] text-white disabled:opacity-40">
            <Send size={19} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 flex items-center justify-center gap-1 text-[10px] muted">
          <ShieldCheck size={12} aria-hidden="true" /> AI can make mistakes. Verify bookings and accessibility details.
        </p>
      </form>
    </div>
  );
}
