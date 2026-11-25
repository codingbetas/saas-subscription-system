"use client";
import { useState } from "react";
import api from "@/utils/api";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const register = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevents page reload
    try {
      await api.post("/users/", { email, password });
      alert("User registered successfully!");
      router.push("/login");
    } catch (err: any) {
      console.error("Registration error:", err);
      alert(err.response?.data?.detail || "Registration failed");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white/10 rounded-2xl shadow-xl">
      <h2 className="text-2xl font-bold mb-4 text-white">Register</h2>
      
      <form onSubmit={register}>
        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 mb-3 rounded bg-white/10 text-white"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        {/* The Eye Toggle wrapped in a form */}
        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full p-3 rounded bg-white/10 text-white pr-10"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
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
          className="w-full bg-purple-600 p-3 rounded hover:bg-purple-500 font-bold text-white transition"
        >
          Register
        </button>
      </form>
    </div>
  );
}