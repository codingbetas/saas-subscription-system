import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-[#0a0a0a] to-[#0a0a0a]">
      <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6">
        Build faster with <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">
          SaaSify.
        </span>
      </h1>
      <p className="text-lg md:text-xl text-slate-400 max-w-2xl mb-10">
        The all-in-one platform for managing your subscriptions, billing, and
        API limits. Join thousands of developers scaling their products today.
      </p>
      <div className="flex gap-4">
        <Link
          href="/register"
          className="px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)]"
        >
          Get Started for Free
        </Link>
        <Link
          href="/login"
          className="px-8 py-4 bg-slate-800 text-white font-bold rounded-full hover:bg-slate-700 transition-all border border-slate-700"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
