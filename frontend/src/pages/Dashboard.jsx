import { Link } from 'react-router-dom'
import { IndianRupee, Zap, Shield, TrendingUp, AlertOctagon, Users, DoorOpen, Target, Activity, ShieldCheck, ArrowRight, AlertTriangle } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

const THREATS = [
  { text: 'ULIP mis-selling up 34% in Q1 2025 — agents targeting first-jobbers', color: 'text-danger' },
  { text: 'New crypto Telegram groups using AI-generated "proof of returns" screenshots', color: 'text-warn' },
  { text: 'QNet & Mi Lifestyle active in Bengaluru, Hyderabad tech corridors', color: 'text-danger' },
  { text: 'Finfluencer accounts with 0 SEBI registration growing 2x on Instagram', color: 'text-warn' },
  { text: 'Payday loan apps charging 180%+ APR targeting ₹20K–₹40K salary bracket', color: 'text-danger' },
]

const QUICK_ACTIONS = [
  { label: 'Check my salary reality', sub: 'Take-home, savings rate, city costs', path: '/salary', icon: IndianRupee, color: 'bg-safe/10 text-safe border-safe/20' },
  { label: 'Scan a suspicious pitch', sub: 'Insurance, ULIP, investment product', path: '/predator-radar', icon: Shield, color: 'bg-warn/10 text-warn border-warn/20' },
  { label: 'Analyze a Telegram group', sub: 'Cult score, manipulation fingerprint', path: '/cult-detector', icon: Zap, color: 'bg-primary/10 text-primary border-primary/20' },
  { label: 'Escape an MLM', sub: 'Exit scripts, income reality check', path: '/mlm-escape', icon: DoorOpen, color: 'bg-danger/10 text-danger border-danger/20' },
  { label: 'Map family obligations', sub: 'Real disposable income', path: '/obligation-mapper', icon: Users, color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
  { label: 'Simulate my goals', sub: 'Monte Carlo — will I get there?', path: '/goal-simulator', icon: Target, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
]

const STATS = [
  { label: 'Scams Flagged', value: '2,847', icon: AlertOctagon, color: 'text-danger' },
  { label: 'Users Protected', value: '1,204', icon: Shield, color: 'text-safe' },
  { label: 'Avg Savings Found', value: '₹8.4K/mo', icon: TrendingUp, color: 'text-primary' },
]

function ThreatTicker() {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % THREATS.length), 4000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-danger/5 border border-danger/20 rounded-xl overflow-hidden">
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" />
        <span className="text-[10px] font-mono text-danger tracking-widest uppercase">Live Threat</span>
      </div>
      <motion.p
        key={idx}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.4 }}
        className={`text-xs font-mono truncate ${THREATS[idx].color}`}
      >
        {THREATS[idx].text}
      </motion.p>
    </div>
  )
}

export default function Dashboard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="p-6 lg:p-10 max-w-5xl mx-auto"
    >
      {/* Hero */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-mono text-primary">9 modules active — OS v1.0</span>
        </div>
        <h1 className="font-display font-800 text-4xl lg:text-5xl text-foreground tracking-tight leading-none mb-3">
          Your Financial<br />
          <span className="text-muted">Defense System</span>
        </h1>
        <p className="text-muted font-body text-base max-w-lg leading-relaxed">
          Built for India's first-jobbers. Not budgeting advice — active <span className="text-foreground font-500">protection</span> from scams, cults, predatory products, and exploitation.
        </p>
      </div>

      {/* Threat ticker */}
      <div className="mb-8">
        <ThreatTicker />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {STATS.map(({ label, value, icon: Icon, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            className="glass-card p-4 hover:-translate-y-1 transition-transform"
          >
            <Icon size={13} className={`${color} mb-2`} />
            <div className={`font-display font-700 text-xl ${color}`}>{value}</div>
            <div className="text-xs text-muted font-mono mt-0.5">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* What do you need today */}
      <div className="mb-10">
        <div className="text-xs font-mono text-muted tracking-widest uppercase mb-4">What do you need today?</div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {QUICK_ACTIONS.map(({ label, sub, path, icon: Icon, color }, i) => (
            <motion.div
              key={path}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.06 }}
            >
              <Link
                to={path}
                className="group glass-card p-4 flex items-start gap-3 hover:shadow-xl transition-all duration-200 border-white/60 hover:-translate-y-0.5"
              >
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 ${color}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-700 text-sm text-foreground leading-tight mb-0.5">{label}</div>
                  <div className="text-xs text-muted font-body">{sub}</div>
                </div>
                <ArrowRight size={14} className="text-muted/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-1 flex-shrink-0" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Threat level panel */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-6 mb-6"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="text-xs font-mono text-muted tracking-widest uppercase">Current Threat Landscape</div>
          <div className="signal-badge bg-danger/10 text-danger border border-danger/20 flex items-center gap-1">
            <AlertTriangle size={10} /> HIGH ALERT
          </div>
        </div>
        <div className="space-y-3">
          {[
            { threat: 'Predatory Insurance Agents', level: 82, color: 'bg-danger' },
            { threat: 'Crypto / Telegram Cults', level: 74, color: 'bg-danger' },
            { threat: 'MLM Recruitment', level: 68, color: 'bg-warn' },
            { threat: 'Unregistered Finfluencers', level: 61, color: 'bg-warn' },
            { threat: 'Payday Loan Apps', level: 55, color: 'bg-warn' },
          ].map(({ threat, level, color }) => (
            <div key={threat}>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-muted">{threat}</span>
                <span className={level > 70 ? 'text-danger' : 'text-warn'}>{level}/100</span>
              </div>
              <div className="w-full bg-border rounded-full h-1.5">
                <motion.div
                  className={`h-1.5 rounded-full ${color}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${level}%` }}
                  transition={{ duration: 1, delay: 0.6 }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Bottom tip */}
      <div className="glass-card p-4 border-dashed flex items-start gap-3">
        <Shield size={14} className="text-safe mt-0.5 flex-shrink-0" />
        <p className="text-xs font-body text-muted leading-relaxed">
          <span className="text-foreground font-600">Rule #1:</span> Any financial product that can't clearly explain its charges, lock-in period, and IRR in under 60 seconds is designed to confuse you. Use Predator Radar before signing anything.
        </p>
      </div>
    </motion.div>
  )
}
