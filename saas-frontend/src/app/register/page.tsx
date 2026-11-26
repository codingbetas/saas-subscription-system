"use client";
import { useState } from "react";
import api from "@/utils/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner"; // <--- IMPORT TOAST

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const generatePassword = () => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let newPassword = "";
    for (let i = 0; i < 12; i++) {
      newPassword += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(newPassword);
    setShowPassword(true);
    toast.success("Strong password generated!");
  };

  const register = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check password strength
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      toast.error(
        "Password must be 8+ chars, with an uppercase letter and a number.",
      );
      return;
    }

    try {
      await api.post("/users/", { email, password });
      toast.success("User registered successfully!"); // <--- REPLACED ALERT
      router.push("/login");
    } catch (err: any) {
      console.error("Registration error:", err);
      toast.error(err.response?.data?.detail || "Registration failed"); // <--- REPLACED ALERT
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

        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full p-3 rounded bg-white/10 text-white pr-20" // Changed pr-10 to pr-20
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />

          {/* GENERATE BUTTON */}
          <button
            type="button"
            onClick={generatePassword}
            className="absolute right-10 top-3 text-xs text-blue-400 hover:text-blue-300 font-bold"
          >
            Generate
          </button>

          {/* EYE TOGGLE */}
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
