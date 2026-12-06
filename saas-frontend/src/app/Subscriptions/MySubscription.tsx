"use client";
import Script from "next/script";
import { toast } from "sonner";
import { useEffect, useState, useRef } from "react";
import api from "@/utils/api";
import { useRouter } from "next/navigation";
import { Plan, Subscription } from "@/types";

export default function MySubscription() {
  const [mySub, setMySub] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subscribingTo, setSubscribingTo] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [days, setDays] = useState(30);
  const router = useRouter();
  const idempotencyKeyRef = useRef<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const subRes = await api.get("/subscription/my-subscription");
      setMySub(subRes.data);
    } catch (err: any) {
      if (err.response?.status === 401) router.push("/login");
      setMySub(null);
    }

    try {
      const plansRes = await api.get("/plans/");
      setPlans(Array.isArray(plansRes.data) ? plansRes.data : []);
    } catch (err) {
      setPlans([]);
    }

    try {
      const userRes = await api.get("/users/me");
      if (userRes.data.role === "admin") setIsAdmin(true);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/plans/", {
        name,
        price: Number(price),
        duration_days: Number(days),
      });
      toast.success("Plan created successfully!", { duration: 2000 });
      fetchData();
    } catch (err) {
      toast.error("Failed to create plan. Are you admin?");
    }
  };

  const handleSubscribe = async (planId: number) => {
    setSubscribingTo(planId);
    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = crypto.randomUUID();
      }

      const res = await api.post(
        `/subscription/checkout/${planId}`,
        {},
        { headers: { "X-Idempotency-Key": idempotencyKeyRef.current } },
      );

      const { order_id, amount, currency, key_id } = res.data;

      const options = {
        key: key_id,
        amount: amount,
        currency: currency,
        name: "SaaSify Studio",
        description: "Upgrade to Pro Plan",
        order_id: order_id,
        handler: async function (response: any) {
          toast.success("Payment successful! Subscription active.", {
            duration: 5000,
          });
          idempotencyKeyRef.current = null;
          fetchData();
        },
        theme: {
          color: "#8b5cf6",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to start checkout", {
        duration: 4000,
      });
    } finally {
      setSubscribingTo(null);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center p-20">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-white mb-2">Billing & Plans</h1>
        <p className="text-slate-400">
          Manage your subscription and choose the plan that fits your needs.
        </p>
      </div>

      {/* Admin Panel */}
      {isAdmin && (
        <div className="mb-12 p-6 border border-purple-500/30 rounded-2xl bg-purple-900/10 shadow-lg shadow-purple-900/20">
          <h3 className="text-sm font-bold text-purple-400 uppercase mb-4 tracking-wider">
            Admin Controls
          </h3>
          <form onSubmit={handleCreatePlan} className="flex flex-wrap gap-4">
            <input
              placeholder="Plan Name"
              onChange={(e) => setName(e.target.value)}
              className="p-3 rounded-lg bg-black/40 border border-slate-700 text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
              required
            />
            <input
              type="number"
              placeholder="Price ($)"
              onChange={(e) => setPrice(Number(e.target.value))}
              className="p-3 rounded-lg bg-black/40 border border-slate-700 text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none w-32"
              required
            />
            <input
              type="number"
              placeholder="Days"
              onChange={(e) => setDays(Number(e.target.value))}
              className="p-3 rounded-lg bg-black/40 border border-slate-700 text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none w-32"
              value={days}
              required
            />
            <button
              type="submit"
              className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-lg text-white font-bold transition-all shadow-[0_0_15px_rgba(147,51,234,0.5)]"
            >
              Create Plan
            </button>
          </form>
        </div>
      )}

      {/* Premium Pricing Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan: any) => {
          const isCurrentPlan = mySub?.plan_id === plan.id;
          return (
            <div
              key={plan.id}
              className={`relative p-8 rounded-3xl border transition-all duration-300 flex flex-col ${isCurrentPlan ? "border-purple-500 bg-gradient-to-b from-purple-900/40 to-[#0f1117] shadow-[0_0_40px_rgba(147,51,234,0.2)]" : "border-slate-800 bg-[#161a23] hover:border-slate-600 hover:-translate-y-1"}`}
            >
              {isCurrentPlan && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                    Current Plan
                  </span>
                </div>
              )}

              <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
              <div className="flex items-baseline mb-6">
                <span className="text-4xl font-extrabold text-white">
                  ${plan.price}
                </span>
                <span className="text-slate-400 ml-2">
                  / {plan.duration_days} days
                </span>
              </div>

              <ul className="flex-1 space-y-4 mb-8 text-slate-300">
                <li className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-purple-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Full API Access
                </li>
                <li className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-purple-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  24/7 Priority Support
                </li>
                <li className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-purple-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Advanced Analytics
                </li>
              </ul>

              <button
                disabled={isCurrentPlan || subscribingTo === plan.id}
                onClick={() => handleSubscribe(plan.id)}
                className={`w-full py-3 rounded-xl font-bold transition-all flex justify-center items-center gap-2 ${
                  isCurrentPlan
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                    : subscribingTo === plan.id
                      ? "bg-purple-600/50 text-white cursor-wait"
                      : "bg-white text-black hover:bg-gray-200 hover:scale-[1.02] shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                }`}
              >
                {isCurrentPlan ? (
                  "Active"
                ) : subscribingTo === plan.id ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>{" "}
                    Processing...
                  </>
                ) : (
                  "Upgrade Now"
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
