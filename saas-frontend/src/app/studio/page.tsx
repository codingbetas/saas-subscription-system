"use client";
import { useState } from "react";
import api from "@/utils/api";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Sparkles, Send } from "lucide-react";

export default function StudioPage() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setResponse("");
    try {
      const res = await api.post("/studio/generate", { prompt });
      setResponse(res.data.response);
    } catch (err: any) {
      if (err.response?.status === 403) {
        toast.error("You need an active subscription to use the Studio!", {
          duration: 4000,
        });
      } else {
        toast.error("Failed to generate response.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
          <Sparkles className="text-purple-500" /> SaaSify AI Studio
        </h1>
        <p className="text-slate-400">
          The premium AI engine. Subscribers only.
        </p>
      </motion.div>

      <motion.div
        whileHover={{ scale: 1.01 }}
        className="bg-[#161a23] border border-slate-800 rounded-3xl p-6 shadow-[0_0_40px_rgba(147,51,234,0.1)]"
      >
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask the AI anything..."
          className="w-full h-32 bg-black/40 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-purple-500 resize-none"
        />
        <div className="flex justify-end mt-4">
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
          >
            {loading ? (
              "Thinking..."
            ) : (
              <>
                <Send className="w-5 h-5" /> Generate
              </>
            )}
          </button>
        </div>
      </motion.div>

      {response && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-[#161a23] border border-purple-500/30 rounded-3xl p-6 max-h-96 overflow-y-auto"
        >
          <h3 className="text-sm font-bold text-purple-400 uppercase mb-2">
            AI Response
          </h3>
          <p className="text-slate-200 whitespace-pre-wrap">{response}</p>
        </motion.div>
      )}
    </div>
  );
}
