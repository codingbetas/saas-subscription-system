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
  Sun,
  Moon,
  Network,
} from "lucide-react";
import { useState, useEffect } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { useTheme } from "next-themes";

function LayoutContent({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => setMounted(true), []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
    router.refresh();
  };

  const isAuthPage = path === "/" || path === "/login" || path === "/register";

  const SidebarLinks = () => (
    <>
      <Link
        href="/dashboard"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/dashboard" ? "bg-purple-500/10 text-purple-500 font-medium" : "text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50"}`}
      >
        <LayoutDashboard className="w-5 h-5" /> Dashboard
      </Link>
      <Link
        href="/plans"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/plans" ? "bg-purple-500/10 text-purple-500 font-medium" : "text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50"}`}
      >
        <CreditCard className="w-5 h-5" /> Billing & Plans
      </Link>
      <Link
        href="/studio"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/studio" ? "bg-purple-500/10 text-purple-500 font-medium" : "text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50"}`}
      >
        <Sparkles className="w-5 h-5" /> AI Studio
      </Link>
      <Link
        href="/settings"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/settings" ? "bg-purple-500/10 text-purple-500 font-medium" : "text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50"}`}
      >
        <Settings className="w-5 h-5" /> Settings
      </Link>
      <Link
        href="/architecture"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${path === "/architecture" ? "bg-purple-500/10 text-purple-500 font-medium" : "text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50"}`}
      >
        <Network className="w-5 h-5" /> Architecture
      </Link>
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-200 font-sans transition-colors duration-300">
      {/* MOBILE HAMBURGER & DRAWER */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-[#0a0a0a] border-b border-slate-200 dark:border-slate-800/60 flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <Rocket className="w-6 h-6 text-purple-500" />
          <span className="text-lg font-bold text-black dark:text-white">
            SaaSify
          </span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-black dark:text-white"
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-black/80 z-40 pt-16">
          <aside className="w-64 bg-white dark:bg-[#0a0a0a] h-full flex flex-col justify-between p-4 border-r border-slate-200 dark:border-slate-800">
            <nav className="space-y-2">
              <SidebarLinks />
            </nav>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-slate-600 dark:text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-5 h-5" /> Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* DESKTOP SIDEBAR */}
      <aside className="w-64 border-r border-slate-200 dark:border-slate-800/60 bg-white dark:bg-[#0a0a0a] flex-col justify-between hidden md:flex transition-colors duration-300">
        <div>
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800/60">
            <div className="flex items-center">
              <Rocket className="w-6 h-6 text-purple-500 mr-2" />
              <span className="text-lg font-bold text-black dark:text-white tracking-wide">
                SaaSify
              </span>
            </div>
            {mounted && (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="text-slate-500 hover:text-black dark:hover:text-white"
              >
                {theme === "dark" ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
          <nav className="p-4 space-y-2">
            <SidebarLinks />
          </nav>
        </div>
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/60">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-slate-600 dark:text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#0f1117] pt-16 md:pt-0 transition-colors duration-300">
        <div className="p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <Toaster theme="system" position="top-right" richColors />
          <LayoutContent>{children}</LayoutContent>
        </ThemeProvider>
      </body>
    </html>
  );
}
