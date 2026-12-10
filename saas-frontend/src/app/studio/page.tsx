"use client";
import { useState } from "react";
import api from "@/utils/api";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Sparkles, Send, Plus } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MermaidDiagram from "@/components/Mermaid";
import Mascot from "@/components/Mascot";

type Message = { role: "user" | "assistant"; content: string };

export default function StudioPage() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [mode, setMode] = useState<"normal" | "architect">("normal");

  const handleGenerate = async () => {
    if (!prompt) return;
    const userPrompt = prompt;
    setPrompt("");
    setMessages((prev) => [...prev, { role: "user", content: userPrompt }]);
    setLoading(true);

    try {
      const res = await api.post("/studio/generate", {
        prompt: userPrompt,
        conversation_id: conversationId,
        mode,
      });
      setConversationId(res.data.conversation_id);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.response },
      ]);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to generate response.");
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setConversationId(null);
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 flex flex-col h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white flex items-center gap-2">
          <Sparkles className="text-purple-500" /> AI Studio
        </h1>
        <button
          onClick={startNewChat}
          className="flex items-center gap-2 text-sm bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 px-4 py-2 rounded-lg text-black dark:text-white transition"
        >
          <Plus className="w-4 h-4" /> New Chat
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMode("normal")}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition ${mode === "normal" ? "bg-purple-600 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}
        >
          General Chat
        </button>
        <button
          onClick={() => setMode("architect")}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition ${mode === "architect" ? "bg-purple-600 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}
        >
          System Architect
        </button>
      </div>

      {/* CHAT TIMELINE AREA - Changed to flex-1 so it grows to fill space */}
      <div className="flex-1 overflow-y-auto bg-white dark:bg-[#161a23] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 mb-4 space-y-6 relative pb-20">
        <div className="absolute left-8 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-800 hidden md:block" />

        {messages.length === 0 && (
          <div className="text-center text-slate-500 mt-20">
            Ask a question to start a new conversation.
          </div>
        )}

        {messages.map((msg, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} relative z-10`}
          >
            <div
              className={`hidden md:block absolute top-4 w-3 h-3 rounded-full border-2 border-white dark:border-[#161a23] ${msg.role === "user" ? "bg-purple-500" : "bg-slate-400"}`}
              style={{
                left: msg.role === "user" ? "auto" : "1.25rem",
                right: msg.role === "user" ? "1.25rem" : "auto",
              }}
            />

            <div
              className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${msg.role === "user" ? "bg-purple-600 text-white rounded-br-none" : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none"}`}
            >
              {msg.role === "user" ? (
                <p>{msg.content}</p>
              ) : (
                <div className="prose dark:prose-invert max-w-none">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({
                        node,
                        inline,
                        className,
                        children,
                        ...props
                      }: any) {
                        const match = /language-(\w+)/.exec(className || "");
                        if (!inline && match && match[1] === "mermaid")
                          return (
                            <MermaidDiagram
                              chart={String(children).replace(/\n$/, "")}
                            />
                          );
                        return (
                          <code className={className} {...props}>
                            {children}
                          </code>
                        );
                      },
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="text-slate-400 animate-pulse text-sm ml-12">
            AI is thinking...
          </div>
        )}
      </div>

      {/* INPUT AREA - Keeps fixed at bottom */}
      <div className="flex gap-2 shrink-0">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          placeholder="Type your message..."
          className="flex-1 bg-white dark:bg-black/40 border border-slate-300 dark:border-slate-700 rounded-xl p-4 text-black dark:text-white focus:outline-none focus:border-purple-500"
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt}
          className="bg-purple-600 hover:bg-purple-500 text-white px-6 rounded-xl font-bold transition-all disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {/* ADD THE MASCOT HERE */}
      <Mascot isLoading={loading} isTyping={prompt.length > 0} />
    </div>
  );
}
