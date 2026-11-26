"use client";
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
        name: name,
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
      await api.post(`/subscription/subscribe/${planId}`, {}, {
        headers: { "X-Idempotency-Key": idempotencyKeyRef.current },
      });
      toast.success("Subscribed successfully! 🎉", { duration: 4000 });
      idempotencyKeyRef.current = null;
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Subscription failed", { duration: 4000 });
    } finally {
      setSubscribingTo(null);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading plans...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Plan Management</h1>

      {isAdmin && (
        <form onSubmit={handleCreatePlan} className="mb-8 p-6 border border-gray-700 rounded-xl bg-gray-800/50 flex gap-4">
          <input
            placeholder="Plan Name"
            onChange={(e) => setName(e.target.value)}
            className="p-2 rounded bg-black/20 text-white"
            required
          />
          <input
            type="number"
            placeholder="Price"
            onChange={(e) => setPrice(Number(e.target.value))}
            className="p-2 rounded bg-black/20 text-white"
            required
          />
          <input
            type="number"
            placeholder="Days"
            onChange={(e) => setDays(Number(e.target.value))}
            className="p-2 rounded bg-black/20 text-white w-24"
            value={days}
            required
          />
          <button type="submit" className="bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded text-white font-bold transition">
            Create Plan
          </button>
        </form>
      )}

      <div className="grid gap-4">
        {plans.length === 0 ? (
          <p className="text-gray-500">No plans found. Create one above!</p>
        ) : (
          plans.map((plan: any) => {
            const isCurrentPlan = mySub?.plan_id === plan.id;
            return (
              <div key={plan.id} className="p-4 border border-gray-700 rounded-xl shadow-sm flex justify-between items-center bg-[#1a1f2e]">
                <div>
                  <h3 className="font-bold text-lg text-white">{plan.name}</h3>
                  <p className="text-gray-400">
                    ${plan.price} for {plan.duration_days} days
                  </p>
                </div>
                <button
                  disabled={isCurrentPlan || subscribingTo === plan.id}
                  onClick={() => handleSubscribe(plan.id)}
                  className={`px-6 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                    isCurrentPlan
                      ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                      : subscribingTo === plan.id
                        ? "bg-green-500 opacity-70 cursor-wait text-white"
                        : "bg-green-600 hover:bg-green-700 text-white"
                  }`}
                >
                  {isCurrentPlan ? "Current Plan" : subscribingTo === plan.id ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : ("Subscribe")}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}