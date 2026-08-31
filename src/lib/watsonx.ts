import { NextResponse } from "next/server";

/* ─── IBM Watsonx.ai / Granite Client ─────────────────────────────────────── */

export interface WatsonxConfig {
  apiKey: string;
  projectId: string;
  url: string;
  modelId?: string;
}

interface GenerateOptions {
  prompt: string;
  modelId?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
}

interface WatsonxResponse {
  text: string;
  tokenUsage?: { input: number; output: number };
}

/* ── IAM Token Exchange ───────────────────────────────────────────────────── */

let cachedToken: { token: string; expiry: number } | null = null;

export async function getIAMToken(apiKey: string): Promise<string> {
  // Return cached if still valid (with 60s buffer)
  if (cachedToken && Date.now() < cachedToken.expiry - 60000) {
    return cachedToken.token;
  }

  const res = await fetch("https://iam.cloud.ibm.com/identity/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ibm:params:oauth:grant-type:apikey",
      apikey: apiKey,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`IBM IAM token exchange failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  cachedToken = {
    token: data.access_token,
    expiry: Date.now() + (data.expires_in || 3600) * 1000,
  };
  return cachedToken.token;
}

/* ── Determine Default Model by Region ─────────────────────────────────────── */

export function getDefaultModelId(url: string): string {
  if (process.env.WATSONX_MODEL_ID || process.env.NEXT_PUBLIC_WATSONX_MODEL_ID) {
    return (process.env.WATSONX_MODEL_ID || process.env.NEXT_PUBLIC_WATSONX_MODEL_ID)!;
  }
  // eu-de (Frankfurt) supports ibm/granite-4-h-small
  if (url.includes("eu-de")) {
    return "ibm/granite-4-h-small";
  }
  // Default to granite 3
  return "ibm/granite-3-8b-instruct";
}

/* ── Generate Text ────────────────────────────────────────────────────────── */

export async function generateText(
  config: WatsonxConfig,
  options: GenerateOptions
): Promise<WatsonxResponse> {
  const token = await getIAMToken(config.apiKey);
  const modelId = options.modelId || config.modelId || getDefaultModelId(config.url);

  const messages: { role: string; content: string }[] = [];
  if (options.systemPrompt) {
    messages.push({ role: "system", content: options.systemPrompt });
  }
  messages.push({ role: "user", content: options.prompt });

  const res = await fetch(
    `${config.url}/ml/v1/text/chat?version=2024-05-01`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        model_id: modelId,
        project_id: config.projectId,
        messages,
        parameters: {
          max_new_tokens: options.maxTokens || 512,
          temperature: options.temperature ?? 0.3,
          top_p: 0.9,
          repetition_penalty: 1.05,
        },
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Watsonx API error (${res.status}): ${text}`);
  }

  const data = await res.json();
  const choice = data.choices?.[0];
  if (!choice?.message?.content) {
    throw new Error("No content in Watsonx response");
  }

  return {
    text: choice.message.content.trim(),
    tokenUsage: {
      input: data.usage?.prompt_tokens || 0,
      output: data.usage?.completion_tokens || 0,
    },
  };
}

/* ── Chat with conversation history ───────────────────────────────────────── */

export async function chat(
  config: WatsonxConfig,
  systemPrompt: string,
  history: { role: "user" | "assistant"; content: string }[],
  userMessage: string
): Promise<WatsonxResponse> {
  const token = await getIAMToken(config.apiKey);
  const modelId = config.modelId || getDefaultModelId(config.url);

  const messages = [
    { role: "system", content: systemPrompt },
    ...history.slice(-10),
    { role: "user", content: userMessage },
  ];

  const res = await fetch(
    `${config.url}/ml/v1/text/chat?version=2024-05-01`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        model_id: modelId,
        project_id: config.projectId,
        messages,
        parameters: {
          max_new_tokens: 768,
          temperature: 0.4,
          top_p: 0.9,
          repetition_penalty: 1.05,
        },
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Watsonx chat error (${res.status}): ${text}`);
  }

  const data = await res.json();
  const choice = data.choices?.[0];
  if (!choice?.message?.content) {
    throw new Error("No content in Watsonx chat response");
  }

  return {
    text: choice.message.content.trim(),
    tokenUsage: {
      input: data.usage?.prompt_tokens || 0,
      output: data.usage?.completion_tokens || 0,
    },
  };
}

/* ── Config helper: Read strictly from env variables ──────────────────────── */

export function getWatsonxConfig(): WatsonxConfig | null {
  const apiKey =
    process.env.WATSONX_API_KEY ||
    process.env.NEXT_PUBLIC_WATSONX_API_KEY;
  const projectId =
    process.env.WATSONX_PROJECT_ID ||
    process.env.NEXT_PUBLIC_WATSONX_PROJECT_ID;
  const url =
    process.env.WATSONX_URL ||
    process.env.NEXT_PUBLIC_WATSONX_URL ||
    "https://eu-de.ml.cloud.ibm.com";

  if (!apiKey || !projectId) return null;
  return {
    apiKey,
    projectId,
    url,
    modelId: getDefaultModelId(url),
  };
}

/* ── Demo mode check ──────────────────────────────────────────────────────── */

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

/* ── Helper: return error response ────────────────────────────────────────── */

export function apiError(message: string, status = 500) {
  return NextResponse.json({ error: message }, { status });
}
