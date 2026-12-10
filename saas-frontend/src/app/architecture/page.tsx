"use client";
import { motion } from "framer-motion";
import { Server, Database, Zap, Shield, Cpu, Network } from "lucide-react";
import MermaidDiagram from "@/components/Mermaid";

export default function ArchitecturePage() {
  const infraDiagram = `
    graph TD
      Client["Next.js Frontend on Vercel CDN"]
      API["FastAPI Backend on Render"]
      DB[("Neon PostgreSQL")]
      Cache[("Upstash Redis")]
      Worker["Outbox Background Worker"]
      Razorpay["Razorpay API"]
      
      Client -->|HTTPS| API
      
      API -->|Rate Limiting| Cache
      API -->|Checkout| Razorpay
      Razorpay -->|Webhook| API
      
      API -->|Read/Write| DB
      API -->|Write Event| DB
      Worker -->|Poll Events| DB
  `;

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold text-black dark:text-white mb-4">
          System Architecture
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          This project is built as a production-grade, distributed system. Here
          is exactly how it scales and handles high traffic.
        </p>
      </motion.div>

      {/* Infrastructure Diagram */}
      <div className="bg-white dark:bg-[#161a23] border border-slate-200 dark:border-slate-800 rounded-3xl p-8">
        <h2 className="text-2xl font-bold text-black dark:text-white mb-6">
          Infrastructure Overview
        </h2>
        <MermaidDiagram chart={infraDiagram} />
      </div>

      {/* Scaling Explanation */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-[#161a23] border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Server className="w-8 h-8 text-purple-500 mb-4" />
          <h3 className="text-xl font-bold text-black dark:text-white mb-2">
            Horizontal Scaling
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            The FastAPI backend is completely stateless (using JWT). If traffic
            spikes, Render can spin up 10+ instances of the API. A load balancer
            distributes requests evenly, ensuring zero downtime.
          </p>
        </div>
        <div className="p-6 bg-white dark:bg-[#161a23] border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Zap className="w-8 h-8 text-yellow-500 mb-4" />
          <h3 className="text-xl font-bold text-black dark:text-white mb-2">
            Distributed Rate Limiting
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            We use Upstash Redis to track API usage. Redis operates in-memory,
            meaning it can check limits in sub-milliseconds without hitting the
            main database. This protects the AI endpoints from abuse.
          </p>
        </div>
        <div className="p-6 bg-white dark:bg-[#161a23] border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Database className="w-8 h-8 text-blue-500 mb-4" />
          <h3 className="text-xl font-bold text-black dark:text-white mb-2">
            Database & Outbox Pattern
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Payments are saved atomically alongside an Outbox Event. A separate
            background worker polls this table. This decouples heavy
            side-effects (like sending welcome emails) from the critical payment
            flow.
          </p>
        </div>
        <div className="p-6 bg-white dark:bg-[#161a23] border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Shield className="w-8 h-8 text-green-500 mb-4" />
          <h3 className="text-xl font-bold text-black dark:text-white mb-2">
            Idempotency & Security
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Razorpay webhooks are cryptographically verified. Idempotency keys
            and row-level database locking ensure that if a network drops and
            the user retries, they are never double-charged.
          </p>
        </div>
      </div>
    </div>
  );
}
