
'use client';
import React, { useState } from "react";
import { motion } from "framer-motion";
import { FileText, ShieldCheck, Scale, Upload, Send, CheckCircle2, Clock, BrainCircuit, Workflow, Lock, GraduationCap, ClipboardList, IndianRupee, Sparkles } from "lucide-react";

const sampleAnswer = (q: string) => {
  const lower = q.toLowerCase();
  if (!q.trim()) return "Type a legal question to see a simulated, statute-backed response.";
  if (lower.includes("ni act") || lower.includes("138")) {
    return (
      "Sec. 138 NI Act – Limitation & Stages (Mock):\n" +
      "• Cause of action: 15 days after service of legal notice under Sec. 138(b).\n" +
      "• Complaint: Within 1 month of cause of action (condonation possible).\n" +
      "• Procedural map: Cognizance → Summons → Plea → Evidence (CW/DW) → Cross → Final Arguments → Judgment → Appeal/Revision.\n" +
      "• Practical tip: Attach bank memo(s), notice, postal proofs, board resolution/authorization."
    );
  }
  if (lower.includes("cpc") || lower.includes("civil") || lower.includes("order 7")) {
    return (
      "CPC Drafting Defects Checklist (Mock):\n" +
      "• Cause title & jurisdiction stated per court rules.\n" +
      "• Valuation, court fee & pecuniary/territorial grounds articulated.\n" +
      "• Reliefs split: principal + interest + costs; prayers numbered.\n" +
      "• Annexures indexed with page numbers."
    );
  }
  if (lower.includes("consumer") || lower.includes("cpa") || lower.includes("2019")) {
    return (
      "Consumer Protection Flow (Mock):\n" +
      "• Forum selection by consideration paid & relief claimed.\n" +
      "• Pre-litigation mediation suggested in complex service deficiency.\n" +
      "• Reliefs: refund/replacement/compensation + interest + costs.\n" +
      "• Evidence: invoices, warranty, correspondence, expert reports."
    );
  }
  return (
    "General Guidance (Mock):\n" +
    "• Identify forum/jurisdiction, limitation, mandatory pre-steps.\n" +
    "• Draft reliefs precisely; cite core statute & latest binding precedent.\n" +
    "• Attach proof as annexures; maintain page-numbered index."
  );
};

export default function Page() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(sampleAnswer(""));
  const [docName, setDocName] = useState("");
  const [docReviewed, setDocReviewed] = useState(false);

  async function handleAsk(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setResponse("");
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      });

      if (!res.ok || !res.body) throw new Error('Network');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        full += chunk;
        setResponse(prev => (prev || "") + chunk);
      }
      if (!full.trim()) setResponse(sampleAnswer(q));
    } catch {
      setResponse(sampleAnswer(q));
    } finally {
      setLoading(false);
    }
  }

  const handleUpload = (file?: File) => {
    if (!file) return;
    setDocName(file.name);
    setDocReviewed(false);
    setTimeout(() => setDocReviewed(true), 800);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="sticky top-0 z-20 backdrop-blur bg-neutral-950/70 border-b border-neutral-800">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-400 grid place-items-center">
              <Scale className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-wide">Dominion AI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-neutral-300">
            <a href="#demo" className="hover:text-white">Demo</a>
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
          </nav>
          <button className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition text-sm">Start Trial</button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-4xl md:text-5xl font-semibold leading-tight">
              Courtroom‑ready AI for <span className="bg-gradient-to-r from-indigo-400 to-sky-400 bg-clip-text text-transparent">Indian Law</span>
            </h1>
            <p className="mt-4 text-neutral-300">
              Ask queries. Review drafts. Follow procedural roadmaps. Secure, India‑hosted. Built for litigators and in‑house teams.
            </p>
          </motion.div>
          <motion.div id="demo" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4 shadow-xl">
              <form onSubmit={handleAsk} className="flex gap-2">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="e.g., Limitation for Sec. 138 NI Act complaint?"
                  className="flex-1 px-3 py-2 rounded-xl bg-neutral-800 border border-neutral-700 outline-none focus:border-sky-500"
                />
                <button type="submit" className="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white flex items-center gap-2"><Send className="h-4 w-4"/> Ask</button>
              </form>
              <div className="mt-4 h-40 overflow-auto rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-sm whitespace-pre-wrap">
                {loading ? (<div className="flex items-center gap-2 text-neutral-400"><Clock className="h-4 w-4 animate-pulse"/>Streaming…</div>) : response}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
