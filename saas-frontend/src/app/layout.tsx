"use client";
import { Toaster } from "sonner";
import "./globals.css";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, CreditCard, LogOut, Rocket } from "lucide-react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
    router.refresh();
  };

  // Hide sidebar on login/register pages
  const isAuthPage = path === "/" || path === "/login" || path === "/register";

  return (
    <html lang="en">
      <body className="bg-[#0a0a0a] text-slate-200 min-h-screen font-sans selection:bg-purple-500/30">
        <Toaster theme="dark" position="top-right" richColors />

        {isAuthPage ? (
          // Auth pages get a clean, centered layout
          <main className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-[#0a0a0a] to-[#0a0a0a]">
            {children}
          </main>
        ) : (
          // Logged-in pages get the Sidebar
          <div className="flex h-screen overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 border-r border-slate-800/60 bg-[#0a0a0a] flex flex-col justify-between hidden md:flex">
              <div>
                <div className="h-16 flex items-center px-6 border-b border-slate-800/60">
                  <Rocket className="w-6 h-6 text-purple-500 mr-2" />
                  <span className="text-lg font-bold text-white tracking-wide">
                    SaaSify
                  </span>
                </div>
                <nav className="p-4 space-y-2">
                  <Link
                    href="/dashboard"
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                      path === "/dashboard"
                        ? "bg-purple-500/10 text-purple-400 font-medium"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                    }`}
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    Dashboard
                  </Link>
                  <Link
                    href="/plans"
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                      path === "/plans"
                        ? "bg-purple-500/10 text-purple-400 font-medium"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    Billing & Plans
                  </Link>
                </nav>
              </div>

              <div className="p-4 border-t border-slate-800/60">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto bg-[#0f1117]">
              {/* Mobile Header (visible only on small screens) */}
              <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-800">
                <span className="font-bold text-white">SaaSify</span>
                <button onClick={handleLogout} className="text-sm text-red-400">
                  Logout
                </button>
              </div>

              <div className="p-8 max-w-7xl mx-auto">{children}</div>
            </main>
          </div>
        )}
      </body>
    </html>
  );
}
