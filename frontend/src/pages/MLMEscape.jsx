import { useState } from 'react'
import { DoorOpen, AlertTriangle, CheckCircle, XCircle, ChevronRight, FileText, IndianRupee, MessageCircle, ShieldAlert } from 'lucide-react'
import { motion } from 'framer-motion'
import axios from 'axios'

const RELATIONSHIPS = [
  { value: 'friend', label: 'Close Friend' },
  { value: 'family', label: 'Family Member' },
  { value: 'colleague', label: 'Colleague / Coworker' },
  { value: 'acquaintance', label: 'Acquaintance' },
  { value: 'stranger', label: 'Stranger / Online' },
]

export default function MLMEscape() {
  const [form, setForm] = useState({ company: '', pitch: '', relationship: 'friend', invested: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleAnalyze = async () => {
    if (!form.company.trim() || !form.pitch.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.post('/api/mlm/analyze', {
        ...form,
        invested: form.invested ? parseFloat(form.invested) : 0
      })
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
        <div className="signal-badge bg-danger/10 text-danger border border-danger/20 mb-4">
          <DoorOpen size={10} /> MOD-05 · MLM ESCAPE MAP
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">
          Get out of the pyramid trap.
        </h2>
        <p className="text-muted">Analyze network marketing pitches, see real income disclosures, and generate scripts to safely exit.</p>
      </div>

      {/* Input Form */}
      <div className="glass-card p-6 mb-8">
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">Company Name</label>
            <input
              type="text"
              placeholder="e.g. Amway, Herbalife, QNet..."
              value={form.company}
              onChange={e => setForm({ ...form, company: e.target.value })}
              className="w-full bg-white border border-border rounded-xl px-4 py-3 text-foreground font-body text-sm focus:outline-none focus:border-danger/50 focus:ring-2 focus:ring-danger/20 shadow-sm transition-all placeholder-muted/40"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">Amount Invested (₹)</label>
            <input
              type="number"
              placeholder="0 (if none)"
              value={form.invested}
              onChange={e => setForm({ ...form, invested: e.target.value })}
              className="w-full bg-white border border-border rounded-xl px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-danger/50 focus:ring-2 focus:ring-danger/20 shadow-sm transition-all placeholder-muted/40"
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">Who recruited you?</label>
          <div className="flex flex-wrap gap-2">
            {RELATIONSHIPS.map(rel => (
              <button
                key={rel.value}
                onClick={() => setForm({ ...form, relationship: rel.value })}
                className={`px-4 py-2 rounded-xl text-xs font-mono border transition-all shadow-sm ${
                  form.relationship === rel.value
                    ? 'bg-danger/10 border-danger/30 text-danger'
                    : 'border-border text-muted hover:border-danger/20 hover:text-foreground bg-white'
                }`}
              >
                {rel.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">The Pitch / Message</label>
          <textarea
            value={form.pitch}
            onChange={e => setForm({ ...form, pitch: e.target.value })}
            placeholder="Paste what they told you, WhatsApp message, or description of the business model..."
            rows={5}
            className="w-full bg-white border border-border rounded-xl p-4 text-foreground font-body text-sm resize-none focus:outline-none focus:border-danger/50 focus:ring-2 focus:ring-danger/20 shadow-sm transition-all placeholder-muted/40 leading-relaxed"
          />
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!form.company.trim() || !form.pitch.trim() || loading}
          className="flex items-center gap-2 px-6 py-3 bg-danger text-white font-display font-700 rounded-xl hover:bg-danger/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Scanning Model...
            </>
          ) : (
            <>
              <DoorOpen size={15} /> Analyze & Create Escape Plan
            </>
          )}
        </button>

        {error && (
          <div className="mt-4 text-danger text-sm font-mono flex items-center gap-2">
            <XCircle size={14} /> {error}
          </div>
        )}
      </div>

      {/* Results Section */}
      {result && (
        <div className="animate-slide-up space-y-6">
          {/* Verdict Card */}
          <div className={`glass-card p-6 border-l-4 ${result.is_mlm ? 'border-l-danger' : 'border-l-warn'}`}>
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${result.is_mlm ? 'bg-danger/10 text-danger' : 'bg-warn/10 text-warn'}`}>
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="font-display font-700 text-xl text-foreground mb-1">{result.verdict_title}</h3>
                <p className="text-foreground/80 font-body leading-relaxed">{result.verdict_body}</p>
              </div>
            </div>
          </div>

          {/* Dual Column: Flags & Reality */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Pyramid Flags */}
            {result.pyramid_flags && result.pyramid_flags.length > 0 && (
              <div className="glass-card p-6">
                <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase flex items-center gap-2">
                  <ShieldAlert size={14} /> Red Flags Detected
                </div>
                <div className="space-y-3">
                  {result.pyramid_flags.map((flag, i) => (
                    <div key={i} className="flex gap-3 items-start p-3 rounded-xl bg-danger/5 border border-danger/20">
                      <XCircle size={14} className="text-danger flex-shrink-0 mt-0.5" />
                      <span className="text-sm font-body text-foreground/80 leading-relaxed">{flag}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Reality */}
            {result.financial_reality && result.financial_reality.length > 0 && (
              <div className="glass-card p-6">
                <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase flex items-center gap-2">
                  <IndianRupee size={14} /> Financial Reality
                </div>
                <div className="space-y-3">
                  {result.financial_reality.map((item, i) => (
                    <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                      <span className="text-sm font-body text-muted">{item.label}</span>
                      <span className={`font-mono font-700 ${item.positive ? 'text-safe' : 'text-danger'}`}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Exit Scripts */}
          {result.exit_scripts && result.exit_scripts.length > 0 && (
            <div className="glass-card p-6 border-t-2 border-primary/20">
              <div className="flex items-center justify-between mb-4">
                <div className="text-xs font-mono text-muted tracking-widest uppercase flex items-center gap-2">
                  <MessageCircle size={14} /> Exit Scripts
                </div>
                <div className="signal-badge bg-safe/10 text-safe border border-safe/20 text-xs">AI GENERATED</div>
              </div>
              <p className="text-sm text-muted mb-4 font-body">Use these gentle but firm boundaries to exit without ruining relationships.</p>
              
              <div className="space-y-4">
                {result.exit_scripts.map((script, i) => (
                  <div key={i} className="p-4 rounded-xl bg-surface border border-border">
                    <div className="text-xs font-mono font-600 text-primary mb-2 uppercase">{script.scenario}</div>
                    <div className="text-sm font-body text-foreground/90 italic border-l-2 border-border pl-3">
                      "{script.message}"
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recovery Steps */}
          {result.recovery_steps && result.recovery_steps.length > 0 && (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Action Plan</div>
              <div className="space-y-4">
                {result.recovery_steps.map((step, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-mono text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div>
                      <div className="font-display font-700 text-foreground mb-1">{step.title}</div>
                      <div className="text-sm font-body text-muted leading-relaxed">{step.detail}</div>
                    </div>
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
