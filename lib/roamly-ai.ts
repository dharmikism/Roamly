'use client';

import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { getSupabaseClient } from '@/lib/supabase/client';

export type RoamlyAIMessage = {
  role: 'user' | 'assistant';
  content: string;
};

type AIResponse = {
  text?: string;
  error?: string;
};

async function askAgentRouterDirectly(messages: RoamlyAIMessage[], apiKey: string) {
  const baseUrl = (process.env.NEXT_PUBLIC_AGENTROUTER_BASE_URL || 'https://co.agentrouter.org').replace(/\/$/, '');
  const model = process.env.NEXT_PUBLIC_AGENTROUTER_MODEL || 'claude-opus-4-8';
  const requestBody = {
    model,
    max_tokens: 1200,
    system:
      'You are Roamly AI, a concise travel assistant. Help with itineraries, budgets, international checklists and accessible travel. Use Indian rupees by default. Never guarantee accessibility or invent live prices, rules, opening hours or availability. Keep answers easy to read on a phone.',
    messages,
  };
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
  };

  let status: number;
  let data:
    | {
        content?: Array<{ type?: string; text?: string }>;
        error?: { message?: string };
        msg?: string;
      }
    | null = null;

  if (Capacitor.isNativePlatform()) {
    const response = await CapacitorHttp.post({
      url: `${baseUrl}/v1/messages`,
      headers,
      data: requestBody,
      connectTimeout: 20000,
      readTimeout: 60000,
    });
    status = response.status;
    data = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
  } else {
    let response: Response;
    try {
      response = await fetch(`${baseUrl}/v1/messages`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });
    } catch {
      throw new Error('The provider blocked this web request. Use the Android app or deploy the Supabase AI function.');
    }
    status = response.status;
    data = (await response.json().catch(() => null)) as typeof data;
  }

  if (status < 200 || status >= 300) {
    const providerMessage = data?.error?.message ?? data?.msg;
    throw new Error(
      status === 401
        ? `${providerMessage ?? 'Invalid API key.'} Replace NEXT_PUBLIC_AGENTROUTER_KEY in .env.local.`
        : providerMessage ?? `AI request failed (${status}).`,
    );
  }

  const text = data?.content
    ?.filter((block) => block.type === 'text')
    .map((block) => block.text ?? '')
    .join('\n')
    .trim();
  if (!text) throw new Error('The assistant returned an empty response.');
  return text;
}

export async function askRoamlyAI(messages: RoamlyAIMessage[]) {
  const directKey = process.env.NEXT_PUBLIC_AGENTROUTER_KEY?.trim();
  if (directKey) return askAgentRouterDirectly(messages, directKey);

  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Connect Supabase before using Roamly AI.');

  let { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.session) {
      throw new Error('Continue as guest or sign in before using Roamly AI.');
    }
    sessionData = { session: data.session };
  }

  const { data, error } = await supabase.functions.invoke<AIResponse>('roamly-ai', {
    body: { messages },
  });

  if (error) {
    const context = 'context' in error ? error.context : null;
    if (context instanceof Response) {
      const body = (await context.json().catch(() => null)) as AIResponse | null;
      if (body?.error) throw new Error(body.error);
    }
    throw new Error(error.message);
  }
  if (!data?.text) throw new Error(data?.error ?? 'The assistant returned an empty response.');
  return data.text;
}
