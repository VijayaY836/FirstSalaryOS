import { useState } from 'react'
import { Shield, AlertTriangle, CheckCircle, XCircle, ChevronRight, FileText } from 'lucide-react'
import { motion } from 'framer-motion'
import axios from 'axios'
import FeedbackBar from '../components/FeedbackBar'

const PRODUCT_TYPES = ['LIC / Traditional Insurance', 'ULIP', 'Mutual Fund', 'NPS / Pension', 'Fixed Deposit', 'Chit Fund', 'Other Investment']

const EXAMPLE_PITCH = `Sir, this is a very good plan. You pay only ₹50,000 per year for 20 years. 
After maturity you get ₹20 lakhs guaranteed plus bonuses. 
It's insurance + investment both in one plan. Very safe, government-backed. 
Tax benefits under 80C also you get. 
Returns are around 7-8% guaranteed. 
My many clients have taken this plan. Very popular. 
You should take it before the offer ends this month.`

function PredatorScore({ score }) {
  const color = score >= 70 ? '#FF2D55' : score >= 40 ? '#FFB800' : '#00C896'
  const label = score >= 70 ? 'PREDATORY' : score >= 40 ? 'SUSPICIOUS' : 'REASONABLE'
  const emoji = score >= 70 ? '🚨' : score >= 40 ? '⚠️' : '✅'

  return (
    <div className="flex flex-col items-center py-4">
      <div className="text-5xl mb-2">{emoji}</div>
      <div className="font-display font-800 text-6xl mb-1" style={{ color }}>{score}</div>
      <div className="font-mono text-xs text-muted mb-1">/100 PREDATORY SCORE</div>
      <div className="signal-badge border" style={{ color, borderColor: `${color}30`, backgroundColor: `${color}10` }}>
        {label}
      </div>
    </div>
  )
}

function FlagItem({ flag }) {
  const severityColors = {
    high: { bg: 'bg-danger/5', border: 'border-danger/20', text: 'text-danger', icon: <XCircle size={14} /> },
    medium: { bg: 'bg-warn/5', border: 'border-warn/20', text: 'text-warn', icon: <AlertTriangle size={14} /> },
    low: { bg: 'bg-safe/5', border: 'border-safe/20', text: 'text-safe', icon: <CheckCircle size={14} /> },
  }
  const c = severityColors[flag.severity] || severityColors.medium

  return (
    <div className={`flex gap-3 p-4 rounded-xl border ${c.bg} ${c.border}`}>
      <span className={`${c.text} flex-shrink-0 mt-0.5`}>{c.icon}</span>
      <div className="flex-1 min-w-0">
        <div className={`font-display font-700 text-sm ${c.text} mb-1`}>{flag.title}</div>
        <div className="text-muted text-sm font-body leading-relaxed">{flag.explanation}</div>
        {flag.comparison && (
          <div className="mt-2 p-2 bg-white shadow-sm rounded-lg border border-border">
            <div className="text-xs font-mono text-muted">Better alternative: <span className="text-safe font-semibold">{flag.comparison}</span></div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PredatorRadar() {
  const [form, setForm] = useState({ product_type: '', pitch_text: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleAnalyze = async () => {
    if (!form.pitch_text.trim() || !form.product_type) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.post('/api/predator/analyze', form)
      setResult(res.data)
    } catch (e) {
      setError('Could not connect to backend. Make sure FastAPI server is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="p-6 lg:p-10 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="mb-8">
        <div className="signal-badge bg-warn/10 text-warn border border-warn/20 mb-4">
          <Shield size={10} /> MOD-03 · PREDATOR RADAR
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">
          Is your advisor your enemy?
        </h2>
        <p className="text-muted">Paste any financial product pitch. We detect hidden charges, lock-in traps, and commission-inflated returns.</p>
      </div>

      {/* Input */}
      <div className="glass-card p-6 mb-8">
        <div className="mb-4">
          <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">Product Type</label>
          <div className="flex flex-wrap gap-2">
            {PRODUCT_TYPES.map(type => (
              <button
                key={type}
                onClick={() => setForm({ ...form, product_type: type })}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                  form.product_type === type
                    ? 'bg-warn/10 border-warn/30 text-warn'
                    : 'border-border text-muted hover:border-primary/20 hover:text-foreground hover:shadow-sm bg-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-mono text-muted tracking-widest uppercase">Pitch or Product Description</label>
            <button
              onClick={() => setForm({ ...form, pitch_text: EXAMPLE_PITCH })}
              className="text-xs font-mono text-primary hover:text-primary/80 flex items-center gap-1"
            >
              <FileText size={10} /> Load example
            </button>
          </div>
          <textarea
            value={form.pitch_text}
            onChange={e => setForm({ ...form, pitch_text: e.target.value })}
            placeholder="Describe or paste what the agent told you, product brochure text, or WhatsApp pitch..."
            rows={7}
            className="w-full bg-white border border-border rounded-xl p-4 text-foreground font-body text-sm resize-none focus:outline-none focus:border-warn/50 focus:ring-2 focus:ring-warn/20 shadow-sm transition-all placeholder-muted/40 leading-relaxed"
          />
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!form.pitch_text.trim() || !form.product_type || loading}
          className="flex items-center gap-2 px-6 py-3 bg-warn text-white font-display font-700 rounded-xl hover:bg-warn/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Scanning...
            </>
          ) : (
            <>
              <Shield size={15} /> Run Predator Scan
            </>
          )}
        </button>

        {error && (
          <div className="mt-3 text-danger text-sm font-mono flex items-center gap-2">
            <XCircle size={14} /> {error}
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="animate-slide-up space-y-6">
          {/* Score */}
          <div className="glass-card p-6">
            <PredatorScore score={result.predatory_score} />
            {result.summary && (
              <p className="text-foreground/80 font-body text-center leading-relaxed mt-4 max-w-lg mx-auto">{result.summary}</p>
            )}
            <div className="max-w-lg mx-auto mt-4">
              <FeedbackBar
                endpoint="/api/predator/feedback"
                textKey="pitch_text"
                text={form.pitch_text}
                modelScore={result.predatory_score}
              />
            </div>
          </div>

          {/* What they claimed vs reality */}
          {result.claim_vs_reality && result.claim_vs_reality.length > 0 && (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Claim vs Reality</div>
              <div className="space-y-4">
                {result.claim_vs_reality.map((item, i) => (
                  <div key={i} className="grid sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-danger/5 border border-danger/20">
                      <div className="text-xs font-mono text-danger mb-1.5 flex items-center gap-1.5">
                        <XCircle size={10} /> WHAT THEY SAID
                      </div>
                      <div className="text-sm font-body text-foreground/80">{item.claim}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-safe/5 border border-safe/20">
                      <div className="text-xs font-mono text-safe mb-1.5 flex items-center gap-1.5">
                        <CheckCircle size={10} /> THE REALITY
                      </div>
                      <div className="text-sm font-body text-foreground/80">{item.reality}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Flags */}
          {result.flags && result.flags.length > 0 && (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">
                Red Flags Detected ({result.flags.length})
              </div>
              <div className="space-y-3">
                {result.flags.map((flag, i) => <FlagItem key={i} flag={flag} />)}
              </div>
            </div>
          )}

          {/* What to ask */}
          {result.questions_to_ask && (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Questions to ask your advisor</div>
              <div className="space-y-2">
                {result.questions_to_ask.map((q, i) => (
                  <div key={i} className="flex gap-3 items-start py-2 border-b border-border last:border-0">
                    <span className="text-xs font-mono text-primary font-600 mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-sm font-body text-muted">{q}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  )
}