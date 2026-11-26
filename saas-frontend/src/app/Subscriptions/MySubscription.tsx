"use client";
import { useEffect, useState, useRef } from "react";
import api from "@/utils/api";
import { useRouter } from "next/navigation";
import { Plan, Subscription } from "@/types";

export default function MySubscription() {
  const [mySub, setMySub] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false); // Moved to top

  // Form state
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [days, setDays] = useState(30);

  const router = useRouter();

  const idempotencyKeyRef = useRef<string | null>(null);

  const fetchData = async () => {
    setLoading(true);

    // 1. Fetch Subscription
    try {
      const subRes = await api.get("/subscription/my-subscription");
      setMySub(subRes.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/login");
      } else if (err.response?.status !== 404) {
        console.error("Sub fetch error", err);
      }
      setMySub(null); // 404 means no active sub, which is fine
    }

    // 2. Fetch Plans
    try {
      const plansRes = await api.get("/plans/");
      if (Array.isArray(plansRes.data)) {
        setPlans(plansRes.data);
      } else {
        setPlans([]);
      }
    } catch (err) {
      setPlans([]);
    }

    // 3. Check Admin Status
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
      fetchData(); // Refresh the list after creating
    } catch (err) {
      alert("Failed to create plan. Are you admin?");
    }
  };

  const handleSubscribe = async (planId: number) => {
    try {
      // Generate key ONLY if we don't already have one for this session
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = crypto.randomUUID();
      }

      await api.post(
        `/subscription/subscribe/${planId}`,
        {},
        {
          headers: {
            "X-Idempotency-Key": idempotencyKeyRef.current,
          },
        },
      );

      fetchData();
      alert("Subscribed successfully!");

      // Clear the key on success so the next plan gets a new key
      idempotencyKeyRef.current = null;
    } catch (err: any) {
      alert(err.response?.data?.detail || "Subscription failed");
      // Note: We DO NOT clear the key here. If it fails, the user clicking
      // again will use the exact same key to safely retry!
    }
  };

  if (loading) return <div className="p-8 text-center">Loading plans...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Plan Management</h1>

      {/* Only show form to Admins */}
      {isAdmin && (
        <form
          onSubmit={handleCreatePlan}
          className="mb-8 p-6 border rounded-xl bg-gray-800/50 flex gap-4"
        >
          <input
            placeholder="Plan Name"
            onChange={(e) => setName(e.target.value)}
            className="p-2 rounded bg-black/20"
            required
          />
          <input
            type="number"
            placeholder="Price"
            onChange={(e) => setPrice(Number(e.target.value))}
            className="p-2 rounded bg-black/20"
            required
          />
          <input
            type="number"
            placeholder="Days"
            className="p-2 rounded bg-black/40 text-white w-24"
            onChange={(e) => setDays(Number(e.target.value))}
            value={days}
            required
          />
          <button type="submit" className="bg-purple-600 px-4 py-2 rounded">
            Create Plan
          </button>
        </form>
      )}

      {/* Plans List */}
      <div className="grid gap-4">
        {plans.length === 0 ? (
          <p className="text-gray-500">No plans found. Create one above!</p>
        ) : (
          plans.map((plan: any) => {
            // THIS IS THE MAGIC LINE
            const isCurrentPlan = mySub?.plan_id === plan.id;

            return (
              <div
                key={plan.id}
                className="p-4 border rounded-xl shadow-sm flex justify-between items-center bg-white"
              >
                <div>
                  <h3 className="font-bold text-lg text-black">{plan.name}</h3>
                  <p className="text-gray-600">
                    ${plan.price} for {plan.duration_days} days
                  </p>
                </div>
                <button
                  disabled={isCurrentPlan}
                  onClick={() => handleSubscribe(plan.id)}
                  className={`px-6 py-2 rounded-lg font-medium transition ${
                    isCurrentPlan
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700 text-white"
                  }`}
                >
                  {isCurrentPlan ? "Current Plan" : "Subscribe"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
