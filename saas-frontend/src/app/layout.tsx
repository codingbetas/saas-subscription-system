"use client";
import { Toaster } from "sonner";
import "./globals.css";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  LogOut,
  Rocket,
  Sparkles,
  Menu,
  X,
  Settings,
} from "lucide-react";
import { useState } from "react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
    router.refresh();
  };

  const isAuthPage = path === "/" || path === "/login" || path === "/register";

  // Sidebar Links Component (so we can reuse it for mobile and desktop)
  const SidebarLinks = () => (
    <>
      <Link
        href="/dashboard"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/dashboard" ? "bg-purple-500/10 text-purple-400 font-medium" : "text-slate-400 hover:text-white hover:bg-slate-800/50"}`}
      >
        <LayoutDashboard className="w-5 h-5" /> Dashboard
      </Link>
      <Link
        href="/plans"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/plans" ? "bg-purple-500/10 text-purple-400 font-medium" : "text-slate-400 hover:text-white hover:bg-slate-800/50"}`}
      >
        <CreditCard className="w-5 h-5" /> Billing & Plans
      </Link>
      <Link
        href="/studio"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/studio" ? "bg-purple-500/10 text-purple-400 font-medium" : "text-slate-400 hover:text-white hover:bg-slate-800/50"}`}
      >
        <Sparkles className="w-5 h-5" /> AI Studio
      </Link>

      <Link
        href="/settings"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/settings" ? "bg-purple-500/10 text-purple-400 font-medium" : "text-slate-400 hover:text-white hover:bg-slate-800/50"}`}
      >
        <Settings className="w-5 h-5" /> Settings
      </Link>
    </>
  );

  return (
    <html lang="en">
      <body className="bg-[#0a0a0a] text-slate-200 min-h-screen font-sans selection:bg-purple-500/30">
        <Toaster theme="dark" position="top-right" richColors />

        {isAuthPage ? (
          <main className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-[#0a0a0a] to-[#0a0a0a]">
            {children}
          </main>
        ) : (
          <div className="flex h-screen overflow-hidden">
            {/* MOBILE HAMBURGER MENU */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-[#0a0a0a] border-b border-slate-800/60 flex items-center justify-between px-4 z-50">
              <div className="flex items-center gap-2">
                <Rocket className="w-6 h-6 text-purple-500" />
                <span className="text-lg font-bold text-white">SaaSify</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-white"
              >
                {isMobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>

            {/* MOBILE SIDEBAR DRAWER */}
            {isMobileMenuOpen && (
              <div className="md:hidden fixed inset-0 bg-black/80 z-40 pt-16">
                <aside className="w-64 bg-[#0a0a0a] h-full flex flex-col justify-between p-4 border-r border-slate-800">
                  <nav className="space-y-2">
                    <SidebarLinks />
                  </nav>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="w-5 h-5" /> Sign Out
                  </button>
                </aside>
              </div>
            )}

            {/* DESKTOP SIDEBAR */}
            <aside className="w-64 border-r border-slate-800/60 bg-[#0a0a0a] flex-col justify-between hidden md:flex">
              <div>
                <div className="h-16 flex items-center px-6 border-b border-slate-800/60">
                  <Rocket className="w-6 h-6 text-purple-500 mr-2" />
                  <span className="text-lg font-bold text-white tracking-wide">
                    SaaSify
                  </span>
                </div>
                <nav className="p-4 space-y-2">
                  <SidebarLinks />
                </nav>
              </div>
              <div className="p-4 border-t border-slate-800/60">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
              </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex-1 overflow-y-auto bg-[#0f1117] pt-16 md:pt-0">
              <div className="p-8 max-w-7xl mx-auto">{children}</div>
            </main>
          </div>
        )}
      </body>
    </html>
  );
}
