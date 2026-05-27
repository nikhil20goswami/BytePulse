import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { useServerFn } from "@tanstack/react-start";
import { chatWithAI, type ChatMessage } from "@/lib/ai.functions";
import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User as UserIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

export const Route = createFileRoute("/_app/assistant")({
  head: () => ({ meta: [{ title: "AI Assistant — BytePulse AI" }, { name: "description", content: "Ask the AI about your system performance and get recommendations." }] }),
  component: Assistant,
});

const SUGGESTIONS = [
  "Why is my CPU high right now?",
  "Which process uses the most memory?",
  "Summarize my system health.",
  "Predict possible bottlenecks in the next hour.",
];

function Assistant() {
  const chat = useServerFn(chatWithAI);
  const { current, processes, history, settings } = useStore();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I'm **BytePulse AI**. Ask me about your CPU, memory, network, or running processes — I'll analyze the live snapshot and recommend actions." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: ChatMessage = { role: "user", content: text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    const ctx = `
CPU: ${current.cpu.toFixed(1)}%, Memory: ${current.mem.toFixed(1)}%, Disk: ${current.disk.toFixed(1)}%, Network: ${current.net.toFixed(1)} Mbps.
Recent avg (last ${history.length} samples): CPU ${(history.reduce((a, b) => a + b.cpu, 0) / history.length).toFixed(1)}%, Mem ${(history.reduce((a, b) => a + b.mem, 0) / history.length).toFixed(1)}%.
Top processes (cpu%, mem%):
${processes.slice(0, 6).map((p) => `- ${p.name} [pid ${p.pid}] cpu ${p.cpu.toFixed(1)} mem ${p.mem.toFixed(1)}`).join("\n")}
`.trim();
    try {
      const res = await chat({ data: { messages: [...messages, userMsg].filter((m) => m.role !== "system"), context: ctx, model: settings.aiModel } });
      if (res.ok) setMessages((m) => [...m, { role: "assistant", content: res.content }]);
      else setMessages((m) => [...m, { role: "assistant", content: `⚠️ ${res.error}` }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: `⚠️ ${e instanceof Error ? e.message : "Request failed"}` }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] max-w-4xl mx-auto">
      <header className="mb-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="size-6 text-primary" /> AI Assistant
        </h1>
        <p className="text-sm text-muted-foreground">Natural-language queries over live system telemetry</p>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin glass rounded-xl p-4 md:p-6 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`size-8 shrink-0 rounded-lg grid place-items-center ${m.role === "user" ? "bg-muted" : "gradient-primary"}`}>
                {m.role === "user" ? <UserIcon className="size-4" /> : <Bot className="size-4 text-primary-foreground" />}
              </div>
              <div className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-primary/15 border border-primary/30" : "bg-muted/40 border border-border"}`}>
                <div className="prose prose-sm prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-headings:my-2">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="size-8 rounded-lg grid place-items-center gradient-primary">
              <Bot className="size-4 text-primary-foreground" />
            </div>
            <div className="bg-muted/40 border border-border rounded-xl px-4 py-3 flex gap-1">
              <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "120ms" }} />
              <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "240ms" }} />
            </div>
          </motion.div>
        )}
      </div>

      {messages.length <= 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => send(s)} className="text-xs px-3 py-1.5 rounded-full bg-muted/40 border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition">
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="mt-3 flex gap-2 glass rounded-xl p-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your system…"
          className="flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium flex items-center gap-2 disabled:opacity-50"
        >
          <Send className="size-4" /> Send
        </button>
      </form>
    </div>
  );
}
