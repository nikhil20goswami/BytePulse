import { createServerFn } from "@tanstack/react-start";

export type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

export const chatWithAI = createServerFn({ method: "POST" })
  .inputValidator((d: { messages: ChatMessage[]; context?: string; model?: string }) => d)
  .handler(async ({ data }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      return { ok: false as const, error: "LOVABLE_API_KEY is not configured." };
    }
    const systemPrompt = `You are BytePulse AI, an expert system performance analyst embedded inside a real-time
monitoring dashboard. You analyze CPU, memory, disk, network, and process data, explain
anomalies in plain English, offer concrete optimization steps, and make short predictive
observations when patterns warrant it.

Style:
- Be concise and structured. Use bullets for recommendations.
- Cite numbers from the snapshot when relevant.
- Never fabricate processes that aren't in the snapshot.
- If asked something outside system monitoring, answer briefly and steer back.

Current system snapshot (live):
${data.context ?? "No snapshot provided."}`;

    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: data.model ?? "google/gemini-3-flash-preview",
          messages: [{ role: "system", content: systemPrompt }, ...data.messages],
        }),
      });
      if (res.status === 429) return { ok: false as const, error: "Rate limit reached. Try again in a moment." };
      if (res.status === 402) return { ok: false as const, error: "AI credits exhausted. Add credits in Workspace → Usage." };
      if (!res.ok) {
        const t = await res.text();
        return { ok: false as const, error: `AI gateway error (${res.status}): ${t.slice(0, 200)}` };
      }
      const json = await res.json();
      const content = json.choices?.[0]?.message?.content ?? "";
      return { ok: true as const, content };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Unknown error" };
    }
  });
