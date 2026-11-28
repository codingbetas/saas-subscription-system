"use client";
import { useEffect, useState } from "react";
import api from "@/utils/api";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ totalSubscribers: 0, activePlans: 0 });
  const router = useRouter();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const userRes = await api.get("/users/me");
        setUser(userRes.data);

        if (userRes.data.role === "admin") {
          const statsRes = await api.get("/admin/stats");
          setStats(statsRes.data);
        }
      } catch (err: any) {
        if (err.response?.status === 401) router.push("/login");
      }
    };
    loadDashboard();
  }, [router]);

  if (!user)
    return (
      <div className="flex justify-center p-20">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">Welcome back, {user.email}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Account Info Card */}
        <div className="p-6 rounded-2xl bg-[#161a23] border border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150"></div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">
            Account
          </h3>
          <p className="text-xl font-semibold text-white mb-1">{user.email}</p>
          <span className="inline-block px-2 py-1 bg-purple-500/20 text-purple-400 text-xs font-bold rounded-md uppercase mt-2">
            {user.role}
          </span>
        </div>

        {/* Admin Stats (Only visible to admin) */}
        {user.role === "admin" && (
          <>
            <div className="p-6 rounded-2xl bg-[#161a23] border border-slate-800 shadow-sm">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">
                Total Subscribers
              </h3>
              <p className="text-4xl font-extrabold text-white">
                {stats.totalSubscribers}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-[#161a23] border border-slate-800 shadow-sm">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">
                Active Plans
              </h3>
              <p className="text-4xl font-extrabold text-white">
                {stats.activePlans}
              </p>
            </div>
          </>
        )}
      </div>

      <div className="p-8 rounded-2xl bg-gradient-to-r from-purple-900/40 to-blue-900/40 border border-purple-500/20 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Ready to build?</h2>
        <p className="text-slate-300 mb-6">
          Check out our plans to unlock premium features.
        </p>
        <button
          onClick={() => router.push("/plans")}
          className="px-6 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition"
        >
          View Plans
        </button>
      </div>
    </div>
  );
}
