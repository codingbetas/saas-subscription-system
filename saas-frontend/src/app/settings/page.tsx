"use client";
import { useState } from "react";
import api from "@/utils/api";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Key, Save } from "lucide-react";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [provider, setProvider] = useState("groq");
  const [customModel, setCustomModel] = useState("");
  const [loading, setLoading] = useState(false);

  const saveKey = async () => {
    setLoading(true);
    try {
      await api.post("/users/settings/api-key", {
        api_key: apiKey,
        provider,
        custom_model: customModel || null,
      });
      toast.success("API Key saved successfully!");
      setApiKey("");
      setCustomModel("");
    } catch (err) {
      toast.error("Failed to save API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Key className="text-purple-500" /> Settings
        </h1>
        <p className="text-slate-400 mb-8">
          Manage your API keys. Bring your own key to bypass our rate limits.
        </p>

        <div className="bg-[#161a23] border border-slate-800 rounded-3xl p-6 space-y-4">
          {/* Provider Dropdown */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              AI Provider
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full bg-black/40 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
            >
              <option value="groq">Groq (Ultra Fast)</option>
              <option value="openai">OpenAI (GPT-4o)</option>
              <option value="gemini">Google Gemini</option>
              <option value="openrouter">OpenRouter (Claude/Llama/etc)</option>
            </select>
          </div>

          {/* API Key Input */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={
                provider === "groq"
                  ? "gsk_..."
                  : provider === "openai"
                    ? "sk-..."
                    : provider === "gemini"
                      ? "AIza..."
                      : "sk-or-v1-..."
              }
              className="w-full bg-black/40 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Custom Model Input (Only shows for OpenRouter) */}
          {provider === "openrouter" && (
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">
                Custom Model Name (Optional)
              </label>
              <input
                type="text"
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
                placeholder="e.g. anthropic/claude-3-opus"
                className="w-full bg-black/40 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
              />
              <p className="text-xs text-slate-500 mt-1">
                Leave blank to use the default free model.
              </p>
            </div>
          )}

          <button
            onClick={saveKey}
            disabled={loading || !apiKey}
            className="w-full flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-lg font-bold transition-all disabled:opacity-50 mt-4"
          >
            <Save className="w-4 h-4" /> {loading ? "Saving..." : "Save Key"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
