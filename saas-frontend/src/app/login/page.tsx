"use client";
import { useState } from "react";
import api from "@/utils/api";
import { useRouter } from "next/navigation";
import { setToken } from "@/utils/auth";
import { toast } from "sonner"; // <--- IMPORT

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const res = await api.post("/auth/login", formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      setToken(res.data.access_token);
      toast.success("Login successful! Welcome back."); // <--- TOAST
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Login Failed:", err.response?.data || err.message);
      toast.error(err.response?.data?.detail || "Invalid credentials"); // <--- TOAST
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white/10 rounded-2xl shadow-xl">
      <h2 className="text-2xl font-bold mb-4">Login</h2>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 mb-3 rounded bg-white/10 text-white"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full p-3 rounded bg-white/10 text-white pr-10"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 text-gray-400 hover:text-white"
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>

        <button
          type="submit"
          className="w-full bg-purple-600 p-3 rounded hover:bg-purple-500 text-white font-bold"
        >
          Login
        </button>
      </form>
    </div>
  );
}