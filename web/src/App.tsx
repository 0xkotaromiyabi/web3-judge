import { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Zap,
  Coins,
  Target,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Terminal,
  Cpu,
  Search,
  TrendingDown,
  Globe,
  Wallet,
  BrainCircuit,
  Settings2
} from 'lucide-react';
import type { EvaluationReport, Verdict } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const API_BASE = 'http://localhost:3000';

export default function App() {
  const [ideaText, setIdeaText] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [report, setReport] = useState<EvaluationReport | null>(null);
  const [activeTab, setActiveTab] = useState<'scores' | 'ontology' | 'rec' | 'flags'>('scores');
  const [scanStep, setScanStep] = useState(0);

  const scanSteps = [
    "Initializing Neural Parser...",
    "Extracting Intent Claims...",
    "Assessing Network Necessity...",
    "Modeling Economic Incentive Flow...",
    "Analyzing Ontological Impact Domains...",
    "Finalizing System Synthesis..."
  ];

  const handleJudge = async () => {
    if (!ideaText.trim()) return;

    setIsEvaluating(true);
    setReport(null);
    setScanStep(0);

    // Simulate progress
    const interval = setInterval(() => {
      setScanStep(s => (s < scanSteps.length - 1 ? s + 1 : s));
    }, 1500);

    try {
      const response = await axios.post(`${API_BASE}/evaluate`, { idea_text: ideaText });
      if (response.data.success) {
        setReport(response.data.report);
      } else {
        throw new Error(response.data.error || "Evaluation failed");
      }
    } catch (error) {
      console.error("Evaluation failed:", error);
      alert("System connection lost. Ensure backend is running.");
    } finally {
      setIsEvaluating(false);
      clearInterval(interval);
    }
  };

  const ScoreBar = ({ label, score, icon: Icon }: { label: string, score: number, icon: any }) => (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-solana-purple" />
          <span className="text-xs font-mono uppercase tracking-widest text-gray-400">{label}</span>
        </div>
        <span className="font-mono text-solana-green">{score}/100</span>
      </div>
      <div className="h-1.5 bg-industrial-border w-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-solana-purple to-solana-green"
        />
      </div>
    </div>
  );

  const getVerdictStyles = (verdict: Verdict) => {
    switch (verdict) {
      case 'Strong Idea': return 'text-solana-green border-solana-green bg-solana-green/10';
      case 'Needs Refinement': return 'text-yellow-400 border-yellow-400 bg-yellow-400/10';
      case 'Weak / Overengineered': return 'text-orange-500 border-orange-500 bg-orange-500/10';
      case 'Red Flag': return 'text-red-500 border-red-500 bg-red-500/10';
      default: return 'text-gray-400 border-gray-400';
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Cpu className="w-6 h-6 text-solana-green" />
            <h1 className="text-2xl font-mono font-bold tracking-tighter text-white">WEB3-JUDGE_PROT[V1.0]</h1>
          </div>
          <p className="text-xs font-mono text-gray-500 uppercase tracking-widest">Generalized Web3 Audit Node</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 border border-industrial-border bg-industrial-gray/50">
            <div className="w-2 h-2 rounded-full bg-solana-green animate-pulse" />
            <span className="text-[10px] font-mono text-solana-green uppercase tracking-tighter">System Live</span>
          </div>
        </div>
      </header>

      {/* Main Analysis Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 border-white/5 glow-purple">
            <div className="scanline" />
            <div className="flex items-center gap-2 mb-4">
              <Terminal className="w-4 h-4 text-solana-purple" />
              <h2 className="text-sm font-mono uppercase text-gray-400">Input Stream</h2>
            </div>
            <textarea
              value={ideaText}
              onChange={(e) => setIdeaText(e.target.value)}
              placeholder="Paste Web3 project description or forum text here..."
              className="w-full h-80 bg-transparent border-none focus:ring-0 text-sm font-mono text-solana-green placeholder:text-gray-700 resize-none"
            />
            <div className="mt-4 pt-4 border-t border-industrial-border flex justify-between items-center">
              <span className="text-[10px] font-mono text-gray-600 uppercase">Buffer: {ideaText.length} chars</span>
              <button
                onClick={handleJudge}
                disabled={isEvaluating || !ideaText.trim()}
                className={cn(
                  "px-6 py-2 bg-solana-purple text-white font-mono text-sm uppercase tracking-widest disabled:opacity-30 disabled:cursor-not-allowed hover:glow-purple transition-all",
                  isEvaluating && "animate-pulse"
                )}
              >
                {isEvaluating ? "Processing..." : "Initiate Judge"}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {isEvaluating && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass-panel p-4 border-solana-green/20"
              >
                <div className="flex items-center gap-3">
                  <Search className="w-4 h-4 text-solana-green animate-spin" />
                  <span className="text-xs font-mono text-solana-green uppercase tracking-wider">{scanSteps[scanStep]}</span>
                </div>
                <div className="mt-2 progress-container">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 10, ease: "linear" }}
                    className="progress-bar"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Output */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!report && !isEvaluating ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[500px] border border-dashed border-industrial-border flex flex-col items-center justify-center text-center p-8"
              >
                <Settings2 className="w-12 h-12 text-industrial-border mb-4" />
                <h3 className="text-xl font-mono text-gray-600">AWAITING INPUT...</h3>
                <p className="max-w-xs text-xs font-mono text-gray-700 mt-2">SYSTEM READY FOR ONTOLOGICAL ASSESSMENT AND MULTI-DIMENSIONAL SCORING</p>
              </motion.div>
            ) : report ? (
              <motion.div
                key="report"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Result Header */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className={cn("flex-1 p-6 border-2 flex items-center justify-center", getVerdictStyles(report.verdict))}>
                    <div className="text-center">
                      <div className="text-[10px] font-mono uppercase tracking-tighter opacity-70 mb-1">System Verdict</div>
                      <div className="text-2xl font-mono font-bold uppercase">{report.verdict}</div>
                    </div>
                  </div>
                  <div className="p-6 border border-industrial-border bg-industrial-gray/50 flex items-center justify-center min-w-[140px]">
                    <div className="text-center">
                      <div className="text-[10px] font-mono uppercase tracking-tighter text-gray-500 mb-1">Overall Core</div>
                      <div className="text-4xl font-mono font-bold text-solana-green">{report.scores.overall}</div>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-industrial-border">
                  {[
                    { id: 'scores', label: 'Core Scores', icon: Target },
                    { id: 'ontology', label: 'Impact Ontology', icon: BrainCircuit },
                    { id: 'rec', label: 'Directives', icon: Settings2 },
                    { id: 'flags', label: 'System Logs', icon: AlertTriangle }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={cn(
                        "flex items-center gap-2 px-6 py-3 text-[10px] font-mono uppercase tracking-widest transition-all",
                        activeTab === tab.id ? "text-solana-green border-b-2 border-solana-green bg-solana-green/5" : "text-gray-500 hover:text-gray-300"
                      )}
                    >
                      <tab.icon className="w-3 h-3" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="min-h-[400px]">
                  {activeTab === 'scores' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                      <ScoreBar label="Use Case Validity" score={report.scores.use_case} icon={Target} />
                      <ScoreBar label="Web3 Necessity" score={report.scores.web3_necessity} icon={Zap} />
                      <ScoreBar label="Tokenomics Integrity" score={report.scores.tokenomics} icon={Coins} />
                      <ScoreBar label="Security & Trust" score={report.scores.security} icon={Shield} />
                      <ScoreBar label="Ecosystem Fit" score={report.scores.ecosystem_fit} icon={Layers} />

                      <div className="mt-8 grid grid-cols-2 gap-4">
                        <div className="p-4 bg-industrial-gray border border-industrial-border">
                          <h4 className="text-[10px] font-mono text-gray-500 uppercase mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-3 h-3 text-solana-green" /> System Strengths
                          </h4>
                          <ul className="space-y-2">
                            {report.strengths.map((s, i) => (
                              <li key={i} className="text-[11px] font-mono text-gray-300 flex gap-2">
                                <span className="text-solana-green">»</span> {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-4 bg-industrial-gray border border-industrial-border">
                          <h4 className="text-[10px] font-mono text-gray-500 uppercase mb-3 flex items-center gap-2">
                            <TrendingDown className="w-3 h-3 text-orange-500" /> Structural Weakness
                          </h4>
                          <ul className="space-y-2">
                            {report.weaknesses.map((w, i) => (
                              <li key={i} className="text-[11px] font-mono text-gray-300 flex gap-2">
                                <span className="text-orange-500">»</span> {w}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'ontology' && report.impact_ontology && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                      <div className="p-4 bg-solana-purple/5 border border-solana-purple/20 mb-6">
                        <div className="text-[10px] font-mono uppercase text-solana-purple tracking-widest mb-2 flex items-center gap-2">
                          <BrainCircuit className="w-3 h-3" /> Meta-Synthesis
                        </div>
                        <p className="text-sm font-mono leading-relaxed text-gray-300 italic italic font-light">"{report.impact_ontology.meta.synthesis}"</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="glass-panel p-4 border-solana-green/10">
                          <div className="flex items-center gap-2 mb-3">
                            <Globe className="w-3 h-3 text-solana-green" />
                            <span className="text-[10px] font-mono uppercase tracking-tighter text-gray-400">Social Domain</span>
                          </div>
                          <div className="text-xs font-mono mb-2">
                            <span className="text-gray-600 mr-2">POWERSHIFT:</span>
                            <span className="text-solana-green uppercase">{report.impact_ontology.domains.social.powerShift.direction}</span>
                          </div>
                          <div className="text-[10px] font-mono text-gray-500 leading-tight">
                            Locus: {report.impact_ontology.domains.social.powerShift.locus}
                          </div>
                        </div>

                        <div className="glass-panel p-4 border-yellow-400/10">
                          <div className="flex items-center gap-2 mb-3">
                            <Wallet className="w-3 h-3 text-yellow-400" />
                            <span className="text-[10px] font-mono uppercase tracking-tighter text-gray-400">Economic Domain</span>
                          </div>
                          <div className="text-xs font-mono mb-2">
                            <span className="text-gray-600 mr-2">MODEL:</span>
                            <span className="text-yellow-400 uppercase">{report.impact_ontology.domains.economic.valueModel.type}</span>
                          </div>
                          <div className="text-[10px] font-mono text-gray-500 leading-tight">
                            Source: {report.impact_ontology.domains.economic.valueModel.source?.join(', ')}
                          </div>
                        </div>

                        <div className="glass-panel p-4 border-solana-purple/10">
                          <div className="flex items-center gap-2 mb-3">
                            <Settings2 className="w-3 h-3 text-solana-purple" />
                            <span className="text-[10px] font-mono uppercase tracking-tighter text-gray-400">Philo Domain</span>
                          </div>
                          <div className="text-xs font-mono mb-2">
                            <span className="text-gray-600 mr-2">AGENT:</span>
                            <span className="text-solana-purple uppercase">{report.impact_ontology.domains.philosophical.humanModel.assumedAgent}</span>
                          </div>
                          <div className="text-[10px] font-mono text-gray-500 leading-tight">
                            Ethics: {report.impact_ontology.domains.philosophical.moralFrame.implicitEthic?.join(', ')}
                          </div>
                        </div>
                      </div>

                      <div className="p-4 border border-industrial-border">
                        <h4 className="text-[10px] font-mono text-gray-500 uppercase mb-3">Foundational Assumptions</h4>
                        <div className="flex flex-wrap gap-2">
                          {report.impact_ontology.meta.assumptions.map((a, i) => (
                            <span key={i} className="text-[9px] font-mono bg-industrial-border px-2 py-1 text-gray-400">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'rec' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                      {report.recommendations.map((rec, i) => (
                        <div key={i} className="group p-4 bg-industrial-gray border border-industrial-border hover:border-solana-green/50 transition-colors flex items-start gap-4">
                          <div className="mt-1 w-6 h-6 flex items-center justify-center bg-solana-green/10 text-solana-green font-mono text-xs">
                            {i + 1}
                          </div>
                          <div>
                            <p className="text-xs font-mono text-gray-300 group-hover:text-white transition-colors">{rec}</p>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {activeTab === 'flags' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                      {report.flags.length === 0 ? (
                        <div className="p-8 border border-dashed border-solana-green/20 text-center">
                          <CheckCircle2 className="w-8 h-8 text-solana-green mx-auto mb-2 opacity-50" />
                          <p className="text-xs font-mono text-solana-green">NO CRITICAL BREACHES DETECTED</p>
                        </div>
                      ) : (
                        report.flags.map((flag, i) => (
                          <div key={i} className={cn(
                            "p-4 border",
                            flag.severity === 'critical' ? "bg-red-500/5 border-red-500/30" : "bg-orange-500/5 border-orange-500/30"
                          )}>
                            <div className="flex items-center gap-2 mb-2">
                              {flag.severity === 'critical' ? (
                                <AlertTriangle className="w-4 h-4 text-red-500" />
                              ) : (
                                <AlertTriangle className="w-4 h-4 text-orange-500" />
                              )}
                              <span className={cn(
                                "text-[10px] font-mono uppercase font-bold",
                                flag.severity === 'critical' ? "text-red-500" : "text-orange-500"
                              )}>{flag.severity} ALERT: {flag.type}</span>
                            </div>
                            <p className="text-[11px] font-mono text-gray-400">{flag.description}</p>
                          </div>
                        ))
                      )}
                    </motion.div>
                  )}
                </div>

                <div className="pt-4 border-t border-industrial-border flex justify-between items-center text-[10px] font-mono text-gray-600">
                  <span>Report ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
                  <span>Timestamp: {new Date(report.generated_at).toLocaleString()}</span>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <footer className="mt-auto pt-8 border-t border-industrial-border text-center">
        <p className="text-[9px] font-mono text-gray-600 uppercase tracking-widest">
          Securing the Web3 Ecosystem through Ontological Analysis & Heuristic Auditing
        </p>
      </footer>
    </div>
  );
}
