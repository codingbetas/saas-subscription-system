"use client";
import { useState } from "react";
import api from "@/utils/api";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Sparkles, Send, Plus } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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
    <div className="max-w-4xl mx-auto py-10 px-4 flex flex-col h-[calc(100vh-100px)]">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="text-purple-500" /> AI Studio
        </h1>
        <button
          onClick={startNewChat}
          className="flex items-center gap-2 text-sm bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-white transition"
        >
          <Plus className="w-4 h-4" /> New Chat
        </button>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMode("normal")}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition ${mode === "normal" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-400"}`}
        >
          General Chat
        </button>
        <button
          onClick={() => setMode("architect")}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition ${mode === "architect" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-400"}`}
        >
          System Architect
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto bg-[#161a23] border border-slate-800 rounded-3xl p-6 mb-4 space-y-6">
        {messages.length === 0 && (
          <div className="text-center text-slate-500 mt-20">
            Ask a question to start a new conversation.
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] p-4 rounded-2xl ${msg.role === "user" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-200"}`}
            >
              {msg.role === "user" ? (
                <p>{msg.content}</p>
              ) : (
                <div className="prose prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-slate-400 animate-pulse">AI is thinking...</div>
        )}
      </div>

      {/* Input Area */}
      <div className="flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          placeholder="Type your message..."
          className="flex-1 bg-black/40 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-purple-500"
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt}
          className="bg-purple-600 hover:bg-purple-500 text-white px-6 rounded-xl font-bold transition-all disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
