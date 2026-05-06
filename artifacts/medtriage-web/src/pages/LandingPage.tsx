import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  Mic, Type, Camera, Brain, ShieldCheck, Zap,
  ArrowRight, ChevronRight, Activity, Stethoscope,
  CheckCircle, AlertTriangle, Clock, Users, FileText,
  Star, Play, Menu, X, HeartPulse, Layers, TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

const FEATURES = [
  {
    icon: Layers,
    title: "Multimodal Input",
    desc: "Submit symptoms via text, voice recording, or medical images — all in one seamless interface.",
    color: "from-teal-500 to-cyan-400",
    bg: "bg-teal-50",
  },
  {
    icon: Brain,
    title: "AI Diagnosis Support",
    desc: "GPT-4o analyses symptom combinations and generates ranked differential diagnoses with evidence-based rationale.",
    color: "from-indigo-500 to-purple-400",
    bg: "bg-indigo-50",
  },
  {
    icon: AlertTriangle,
    title: "Smart Triage Levels",
    desc: "Instant red-flag detection classifies urgency as Low, Medium, or Emergency to prioritise care.",
    color: "from-orange-500 to-red-400",
    bg: "bg-orange-50",
  },
  {
    icon: ShieldCheck,
    title: "Privacy-Focused",
    desc: "All clinical data is processed securely. No patient records are stored without explicit consent.",
    color: "from-green-500 to-emerald-400",
    bg: "bg-green-50",
  },
  {
    icon: Zap,
    title: "Fast & Accurate",
    desc: "RAG-augmented clinical knowledge retrieval ensures responses are grounded in established medical guidelines.",
    color: "from-yellow-500 to-amber-400",
    bg: "bg-yellow-50",
  },
];

const STEPS = [
  {
    num: "01",
    icon: Mic,
    title: "Input Symptoms",
    desc: "Type, speak, or upload an image of your symptoms. MedTriage AI accepts all three simultaneously.",
    color: "bg-teal-600",
  },
  {
    num: "02",
    icon: Brain,
    title: "AI Analysis",
    desc: "Our clinical AI engine cross-references your input against thousands of medical guidelines in real time.",
    color: "bg-indigo-600",
  },
  {
    num: "03",
    icon: FileText,
    title: "Get Triage Report",
    desc: "Receive a structured clinical summary with differential diagnoses, severity rating, and recommended investigations.",
    color: "bg-emerald-600",
  },
];

function NavBar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How It Works" },
    { href: "#demo", label: "Demo" },
    { href: "#dashboard", label: "Dashboard" },
  ];

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
      scrolled ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <a href="#" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center shadow group-hover:scale-105 transition-transform">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900">
              MedTriage <span className="text-teal-600">AI</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            {links.map(l => (
              <a key={l.href} href={l.href} className="hover:text-teal-600 transition-colors">{l.label}</a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/app" className="text-sm font-medium text-gray-600 hover:text-teal-600 transition-colors px-3 py-2">
              Patient Portal
            </Link>
            <Link href="/app" className="text-sm font-semibold bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors shadow-sm">
              Get Started →
            </Link>
          </div>

          <button className="md:hidden p-2 text-gray-600" onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 pb-4 pt-2 space-y-2">
          {links.map(l => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}
              className="block py-2 text-sm font-medium text-gray-600 hover:text-teal-600">{l.label}</a>
          ))}
          <Link href="/app" className="block w-full text-center text-sm font-semibold bg-teal-600 text-white px-4 py-2.5 rounded-lg mt-2">
            Get Started →
          </Link>
        </div>
      )}
    </header>
  );
}

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <div className="absolute inset-0 bg-gradient-to-br from-teal-50 via-white to-indigo-50" />
      <div className="absolute inset-0 opacity-30"
        style={{ backgroundImage: "radial-gradient(circle at 20% 50%, rgba(11,110,110,0.12) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(99,102,241,0.10) 0%, transparent 50%)" }} />
      
      <div className="absolute top-32 left-10 w-64 h-64 rounded-full bg-teal-100/40 blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-indigo-100/30 blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-24">
        <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6"
          style={{ animation: "fadeSlideDown 0.6s ease forwards" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
          Hackathon Demo · Clinical AI Research
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-[1.08] tracking-tight mb-6"
          style={{ animation: "fadeSlideDown 0.7s ease 0.1s both" }}>
          MedTriage{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-500">AI</span>
        </h1>

        <p className="text-xl sm:text-2xl font-medium text-gray-600 mb-4 max-w-3xl mx-auto"
          style={{ animation: "fadeSlideDown 0.7s ease 0.2s both" }}>
          Multimodal AI-powered Symptom-to-Diagnosis Triage Assistant
        </p>

        <p className="text-base sm:text-lg text-gray-500 mb-10 max-w-2xl mx-auto"
          style={{ animation: "fadeSlideDown 0.7s ease 0.3s both" }}>
          Analyze symptoms through text, voice, and images to get instant triage recommendations — powered by GPT-4o and clinical knowledge retrieval.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          style={{ animation: "fadeSlideDown 0.7s ease 0.4s both" }}>
          <Link href="/app"
            className="group inline-flex items-center gap-2 bg-teal-600 text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg hover:bg-teal-700 hover:shadow-teal-200 hover:shadow-xl transition-all duration-200 text-base">
            Get Started
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a href="#demo"
            className="group inline-flex items-center gap-2 bg-white text-gray-700 font-semibold px-7 py-3.5 rounded-xl border border-gray-200 shadow hover:border-teal-300 hover:text-teal-600 transition-all duration-200 text-base">
            <Play className="w-4 h-4 fill-current" />
            Try Demo
          </a>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-sm text-gray-500"
          style={{ animation: "fadeSlideDown 0.7s ease 0.5s both" }}>
          {[
            { icon: Mic, label: "Voice Input" },
            { icon: Type, label: "Text Input" },
            { icon: Camera, label: "Image Analysis" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-teal-100 flex items-center justify-center">
                <Icon className="w-4 h-4 text-teal-600" />
              </div>
              <span className="font-medium">{label}</span>
            </div>
          ))}
        </div>

        <div className="mt-20 relative max-w-4xl mx-auto"
          style={{ animation: "fadeSlideDown 0.8s ease 0.6s both" }}>
          <div className="absolute -inset-4 bg-gradient-to-r from-teal-500/20 to-indigo-500/20 rounded-3xl blur-xl" />
          <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <span className="ml-2 text-xs text-gray-400 font-mono">medtriage-ai · Patient Portal</span>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-3">
                <div className="h-3 bg-gray-100 rounded-full w-3/4" />
                <div className="h-3 bg-gray-100 rounded-full w-full" />
                <div className="h-3 bg-gray-100 rounded-full w-2/3" />
                <div className="flex gap-2 mt-4">
                  {["Chest pain", "Shortness of breath", "Dizziness"].map(t => (
                    <span key={t} className="text-xs bg-teal-50 text-teal-700 border border-teal-200 px-2 py-1 rounded-full">{t}</span>
                  ))}
                </div>
                <div className="mt-4 h-10 bg-teal-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">Analyse Symptoms →</span>
                </div>
              </div>
              <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl p-4 space-y-2 border border-teal-100">
                <div className="text-xs font-bold text-teal-700 flex items-center gap-1">
                  <Activity className="w-3 h-3" /> Triage Report
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-600 font-medium">
                  ⚠ Red Flag Detected
                </div>
                <div className="text-xs text-gray-500 space-y-1">
                  <div className="flex justify-between"><span>Severity</span><span className="font-bold text-orange-500">8/10</span></div>
                  <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
                    <div className="h-full bg-orange-400 rounded-full" style={{ width: "80%" }} />
                  </div>
                </div>
                <div className="text-xs font-semibold text-gray-700">Differentials</div>
                {["ACS (85%)", "GERD (45%)", "Anxiety (30%)"].map((d, i) => (
                  <div key={d} className="flex items-center gap-2 text-xs text-gray-600">
                    <span className="w-4 h-4 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-[10px]">{i + 1}</span>
                    {d}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center mb-16">
          <span className="text-sm font-semibold text-teal-600 uppercase tracking-wider">Capabilities</span>
          <h2 className="mt-2 text-4xl font-bold text-gray-900">Everything you need for AI-powered triage</h2>
          <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
            Built on cutting-edge multimodal AI, grounded in clinical guidelines, and designed for real-world healthcare workflows.
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <FadeIn key={f.title} delay={i * 80}>
              <div className="group relative bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4", f.bg)}>
                  <div className={cn("w-full h-full rounded-xl bg-gradient-to-br flex items-center justify-center", f.color)}>
                    <f.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-b-2xl" />
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-br from-gray-50 to-teal-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center mb-16">
          <span className="text-sm font-semibold text-teal-600 uppercase tracking-wider">Process</span>
          <h2 className="mt-2 text-4xl font-bold text-gray-900">How MedTriage AI works</h2>
          <p className="mt-4 text-lg text-gray-500 max-w-xl mx-auto">From symptom input to clinical report in under 30 seconds.</p>
        </FadeIn>

        <div className="relative">
          <div className="hidden lg:block absolute top-16 left-1/2 -translate-x-1/2 w-2/3 h-0.5 bg-gradient-to-r from-teal-200 via-indigo-200 to-emerald-200" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <FadeIn key={step.num} delay={i * 120}>
                <div className="relative text-center group">
                  <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl shadow-lg mb-6 mx-auto transition-transform group-hover:scale-110 duration-300"
                    style={{ background: `linear-gradient(135deg, ${step.color.replace("bg-", "")}, transparent)` }}>
                    <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center", step.color)}>
                      <step.icon className="w-8 h-8 text-white" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border-2 border-gray-200 text-xs font-black text-gray-700 flex items-center justify-center shadow-sm">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">{step.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function DemoSection() {
  return (
    <section id="demo" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center mb-16">
          <span className="text-sm font-semibold text-teal-600 uppercase tracking-wider">Preview</span>
          <h2 className="mt-2 text-4xl font-bold text-gray-900">Sample Triage Report</h2>
          <p className="mt-4 text-lg text-gray-500 max-w-xl mx-auto">See what a real AI-generated clinical triage output looks like.</p>
        </FadeIn>

        <FadeIn>
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl overflow-hidden shadow-2xl border border-slate-700">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-700">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-3 text-xs text-slate-400 font-mono">MedTriage AI · Clinical Report</span>
                <span className="ml-auto text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full font-medium">● Live AI Output</span>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-4">
                  <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
                    <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Patient Input</div>
                    <div className="text-sm text-slate-200 leading-relaxed">"I have had chest pain for the past 2 hours, mostly on the left side. It's radiating to my arm. I'm also sweating a lot and feel short of breath."</div>
                  </div>
                  <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
                    <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Symptom Tags</div>
                    <div className="flex flex-wrap gap-2">
                      {["Chest pain", "Left arm radiation", "Diaphoresis", "Dyspnoea", "Acute onset"].map(t => (
                        <span key={t} className="text-xs bg-teal-500/20 text-teal-300 border border-teal-500/30 px-2.5 py-1 rounded-full">{t}</span>
                      ))}
                    </div>
                  </div>
                  <div className="bg-red-900/30 rounded-xl p-4 border border-red-500/40">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                      <span className="text-xs text-red-300 font-bold uppercase tracking-wider">Red Flags Detected</span>
                    </div>
                    <ul className="space-y-1">
                      {["Chest pain with left arm radiation", "Diaphoresis (sweating)", "Acute shortness of breath"].map(f => (
                        <li key={f} className="text-xs text-red-200 flex items-start gap-1.5">
                          <span className="text-red-400 mt-0.5">•</span>{f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
                    <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3">Severity</div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-slate-400">Severity Score</span>
                      <span className="text-sm font-black text-red-400">9 / 10</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500" style={{ width: "90%" }} />
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1 bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-semibold px-2.5 py-1 rounded-full">
                      🚨 EMERGENCY — Seek immediate care
                    </div>
                  </div>

                  <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
                    <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3">Possible Conditions</div>
                    <div className="space-y-2">
                      {[
                        { rank: 1, cond: "Acute Coronary Syndrome", conf: 91, color: "bg-red-500" },
                        { rank: 2, cond: "Unstable Angina", conf: 62, color: "bg-orange-500" },
                        { rank: 3, cond: "Pulmonary Embolism", conf: 35, color: "bg-yellow-500" },
                      ].map(d => (
                        <div key={d.rank} className="flex items-center gap-3">
                          <span className="text-xs text-slate-500 font-bold w-4">#{d.rank}</span>
                          <div className="flex-1">
                            <div className="flex justify-between items-center mb-0.5">
                              <span className="text-xs text-slate-200 font-medium">{d.cond}</span>
                              <span className="text-xs text-slate-400">{d.conf}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden">
                              <div className={cn("h-full rounded-full", d.color)} style={{ width: `${d.conf}%` }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
                    <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Recommendation</div>
                    <div className="space-y-1.5">
                      {["12-lead ECG immediately", "Troponin blood test", "Oxygen saturation monitoring", "Cardiology referral"].map(r => (
                        <div key={r} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle className="w-3.5 h-3.5 text-teal-400 mt-0.5 shrink-0" />
                          {r}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-5">
                <p className="text-xs text-slate-500 italic border-t border-slate-700 pt-4">
                  ⚕ Clinical decision support only. This output must be verified by a licensed physician before any clinical action is taken.
                </p>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Link href="/app" className="inline-flex items-center gap-2 bg-teal-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-teal-700 transition-colors shadow-lg shadow-teal-200">
                Try it yourself <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

function DashboardSection() {
  return (
    <section id="dashboard" className="py-24 bg-gradient-to-br from-teal-50/50 to-indigo-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <FadeIn>
            <span className="text-sm font-semibold text-teal-600 uppercase tracking-wider">Physician Interface</span>
            <h2 className="mt-2 text-4xl font-bold text-gray-900 mb-4">Doctor Dashboard</h2>
            <p className="text-lg text-gray-500 mb-6 leading-relaxed">
              Physicians get a real-time patient queue with AI-generated triage reports, priority flags, and suggested investigations — all in one clinical review panel.
            </p>
            <div className="space-y-4">
              {[
                { icon: Users, title: "Patient Queue", desc: "Real-time list of patients with status — Pending, Reviewed, Escalated." },
                { icon: TrendingUp, title: "Priority Flagging", desc: "Emergency cases are automatically surfaced to the top." },
                { icon: FileText, title: "Clinical Reports", desc: "Structured AI summaries ready for physician review and annotation." },
              ].map(f => (
                <div key={f.title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center shrink-0 mt-0.5">
                    <f.icon className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{f.title}</div>
                    <div className="text-sm text-gray-500">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/physician" className="inline-flex items-center gap-2 mt-8 bg-teal-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-teal-700 transition-colors text-sm">
              Open Dashboard <ChevronRight className="w-4 h-4" />
            </Link>
          </FadeIn>

          <FadeIn delay={150}>
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gray-50 border-b border-gray-100 px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-teal-600" />
                  <span className="text-sm font-semibold text-gray-700">Patient Queue</span>
                </div>
                <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">5 Total</span>
              </div>
              <div className="divide-y divide-gray-50">
                {[
                  { name: "Patient #1 · 54M", complaint: "Chest pain", time: "09:42 AM", status: "pending", urgent: true },
                  { name: "Patient #2 · 28F", complaint: "Severe headache", time: "09:55 AM", status: "pending", urgent: false },
                  { name: "Patient #3 · 67M", complaint: "Shortness of breath", time: "10:08 AM", status: "reviewed", urgent: false },
                  { name: "Patient #4 · 19F", complaint: "Rash on arms", time: "10:21 AM", status: "pending", urgent: false },
                  { name: "Patient #5 · 45M", complaint: "Abdominal pain", time: "10:33 AM", status: "escalated", urgent: true },
                ].map((p, i) => (
                  <div key={i} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50/80 transition-colors cursor-pointer">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-800">{p.name}</span>
                        {p.urgent && <span className="text-[10px] font-bold bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">URGENT</span>}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {p.time} · {p.complaint}
                      </div>
                    </div>
                    <span className={cn(
                      "text-xs font-semibold px-2 py-1 rounded-full",
                      p.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                      p.status === "reviewed" ? "bg-green-100 text-green-700" :
                      "bg-red-100 text-red-700"
                    )}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  const stats = [
    { value: "< 30s", label: "Average triage time" },
    { value: "GPT-4o", label: "Powered by" },
    { value: "10+", label: "Clinical guidelines" },
    { value: "3", label: "Input modalities" },
  ];
  return (
    <section className="py-16 bg-teal-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
          {stats.map((s, i) => (
            <FadeIn key={s.label} delay={i * 80}>
              <div className="text-3xl sm:text-4xl font-black mb-1">{s.value}</div>
              <div className="text-teal-200 text-sm font-medium">{s.label}</div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-lg">MedTriage <span className="text-teal-400">AI</span></span>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-400">Team Placeholder · Healthcare AI Research</div>
            <div className="mt-1 inline-flex items-center gap-1.5 text-xs bg-teal-900/50 text-teal-300 border border-teal-800 px-3 py-1 rounded-full font-medium">
              <Star className="w-3 h-3 fill-current" />
              Built for Hackathon
            </div>
          </div>
          <div className="text-xs text-gray-600 text-center md:text-right">
            <div>Clinical decision support only.</div>
            <div>Not a substitute for professional medical advice.</div>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-800 text-center text-xs text-gray-600">
          © 2026 MedTriage AI. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="font-sans antialiased">
      <style>{`
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <NavBar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <DemoSection />
      <StatsSection />
      <DashboardSection />
      <Footer />
    </div>
  );
}
