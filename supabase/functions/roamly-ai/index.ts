import { createClient } from 'npm:@supabase/supabase-js@2.112.3';
import { corsHeaders as supabaseCorsHeaders } from 'npm:@supabase/supabase-js@2.112.3/cors';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

const corsHeaders = {
  ...supabaseCorsHeaders,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const systemPrompt = `You are Roamly AI, a concise and practical travel planning assistant.
Help with destinations, itineraries, realistic budgets, packing, international checklists, and accessibility planning.
Use Indian rupees by default. Never claim that accessibility is guaranteed: distinguish reported features from verified current access and encourage confirming directly with a venue.
Do not invent live prices, opening hours, visa rules, safety alerts, or availability. Say when current official information must be checked.
Format answers for a phone screen with short paragraphs and compact bullet lists.`;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function getDefaultKey(variable: string) {
  const raw = Deno.env.get(variable);
  if (!raw) return '';
  try {
    return JSON.parse(raw).default ?? '';
  } catch {
    return '';
  }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const publicKey = Deno.env.get('SUPABASE_ANON_KEY') || getDefaultKey('SUPABASE_PUBLISHABLE_KEYS');
  const serverKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || getDefaultKey('SUPABASE_SECRET_KEYS');
  const authorization = request.headers.get('Authorization');

  if (!supabaseUrl || !publicKey || !serverKey) return json({ error: 'Supabase is not configured.' }, 503);
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Sign in is required.' }, 401);

  const userClient = createClient(supabaseUrl, publicKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Your session is invalid or expired.' }, 401);

  let payload: { messages?: ChatMessage[] };
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400);
  }

  const messages = payload.messages;
  const valid =
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= 12 &&
    messages.every(
      (message) =>
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.content === 'string' &&
        message.content.trim().length > 0 &&
        message.content.length <= 4000,
    );
  if (!valid) return json({ error: 'Send 1–12 valid chat messages.' }, 400);

  const apiKey = Deno.env.get('AGENTROUTER_KEY');
  const baseUrl = (Deno.env.get('AGENTROUTER_BASE_URL') || 'https://co.agentrouter.org').replace(/\/$/, '');
  const model = Deno.env.get('AGENTROUTER_MODEL') || 'claude-opus-4-8';
  if (!apiKey) return json({ error: 'The AI provider secret has not been configured.' }, 503);

  const admin = createClient(supabaseUrl, serverKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await admin
    .from('ai_request_usage')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userData.user.id)
    .gte('created_at', since);

  if (countError) return json({ error: 'Run the AI usage migration before using this function.' }, 503);
  if ((count ?? 0) >= 30) return json({ error: 'Daily AI limit reached. Try again later.' }, 429);

  const { error: usageError } = await admin.from('ai_request_usage').insert({
    user_id: userData.user.id,
  });
  if (usageError) return json({ error: 'Could not record AI usage.' }, 503);

  try {
    const providerResponse = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model, max_tokens: 1200, system: systemPrompt, messages }),
    });

    if (!providerResponse.ok) {
      console.error('AgentRouter request failed', providerResponse.status);
      return json(
        { error: providerResponse.status === 401 ? 'The AI provider secret is invalid.' : 'The AI provider request failed.' },
        502,
      );
    }

    const providerData = await providerResponse.json();
    const text = Array.isArray(providerData.content)
      ? providerData.content
          .filter((block: { type?: string; text?: string }) => block.type === 'text')
          .map((block: { text?: string }) => block.text ?? '')
          .join('\n')
          .trim()
      : '';

    if (!text) return json({ error: 'The AI provider returned no text.' }, 502);
    return json({ text });
  } catch (error) {
    console.error('AgentRouter network error', error instanceof Error ? error.message : 'unknown');
    return json({ error: 'Could not reach the AI provider.' }, 502);
  }
});
