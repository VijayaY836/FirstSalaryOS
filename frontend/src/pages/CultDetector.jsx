import { useState } from 'react'
import { Zap, AlertTriangle, CheckCircle, XCircle, ChevronRight, Info } from 'lucide-react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'
import axios from 'axios'
import FeedbackBar from '../components/FeedbackBar'

const PLACEHOLDERS = [
  `🚀 Join our EXCLUSIVE Telegram group — only 500 spots left! 
Our guru predicted 10x returns BEFORE anyone else did. 
The mainstream financial media DOESN'T WANT YOU TO KNOW this.
Members are already up 400%. Don't be left behind while others get rich.
This is YOUR chance to escape the 9-5 rat race forever.`,
  `Diamond hands only 💎 If you can't handle -80% drops you don't deserve the gains.
Real believers HOLD. Paper hands get REKT. 
Our community has turned ₹10,000 into ₹10L in 6 months.
Screenshot proof available. DM for the secret alpha group.`,
]

const INDICATOR_LABELS = {
  urgency: 'Urgency Manufacturing',
  exclusivity: 'Exclusivity Framing',
  guru_worship: 'Guru Worship',
  anti_establishment: 'Anti-Establishment',
  fake_scarcity: 'Fake Scarcity',
  loss_suppression: 'Loss Suppression',
}

function ScoreGauge({ score }) {
  const color = score >= 70 ? '#FF2D55' : score >= 40 ? '#FFB800' : '#00C896'
  const label = score >= 70 ? 'HIGH RISK' : score >= 40 ? 'MODERATE' : 'LOW RISK'

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 130" className="w-48">
        {/* Track */}
        <path d="M 20 110 A 80 80 0 0 1 180 110" fill="none" stroke="#1E1E2E" strokeWidth="14" strokeLinecap="round" />
        {/* Fill */}
        <path
          d="M 20 110 A 80 80 0 0 1 180 110"
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * 251.2} 251.2`}
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)' }}
        />
        {/* Score text */}
        <text x="100" y="95" textAnchor="middle" fill={color} fontSize="36" fontFamily="Syne" fontWeight="800">
          {score}
        </text>
        <text x="100" y="115" textAnchor="middle" fill="#6B6B7A" fontSize="10" fontFamily="JetBrains Mono">
          /100 MANIPULATION SCORE
        </text>
      </svg>
      <div className="font-display font-800 text-lg mt-1" style={{ color }}>{label}</div>
    </div>
  )
}

export default function CultDetector() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [placeholder] = useState(PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)])

  const handleAnalyze = async () => {
    if (!text.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.post('/api/cult/analyze', { text })
      setResult(res.data)
    } catch (e) {
      setError('Could not connect to backend. Start the FastAPI server.')
    } finally {
      setLoading(false)
    }
  }

  const radarData = result ? Object.entries(result.indicators || {}).map(([key, value]) => ({
    indicator: INDICATOR_LABELS[key] || key,
    score: Math.round(value * 100),
  })) : []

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
        <div className="signal-badge bg-primary/10 text-primary border border-primary/20 mb-4">
          <Zap size={10} /> MOD-04 · CRYPTO CULT DETECTOR
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">
          Is this a cult or a community?
        </h2>
        <p className="text-muted">Paste any message, Telegram forward, or group description. We score it for cult radicalization patterns.</p>
      </div>

      {/* Academic basis note */}
      <div className="flex gap-3 p-4 bg-surface/50 border border-border rounded-xl mb-6 text-sm">
        <Info size={14} className="text-primary flex-shrink-0 mt-0.5" />
        <div className="text-muted font-body">
          Analysis is based on <span className="text-foreground font-600">Robert Cialdini's influence framework</span> + the <span className="text-foreground font-600">BITE model of cult control</span> (Behavior, Information, Thought, Emotional control), adapted for financial communities.
        </div>
      </div>

      {/* Text input */}
      <div className="glass-card p-6 mb-8">
        <label className="text-xs font-mono text-muted mb-3 block tracking-widest uppercase">
          Paste Content to Analyze
        </label>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={placeholder}
          rows={7}
          className="w-full bg-white border border-border rounded-xl p-4 text-foreground font-body text-sm resize-none focus:outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/20 transition-all shadow-sm placeholder-muted/40 leading-relaxed"
        />
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-mono text-muted">{text.length} chars</span>
          <button
            onClick={handleAnalyze}
            disabled={!text.trim() || loading}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-display font-700 rounded-xl hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Zap size={15} /> Analyze Text
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-3 text-danger text-sm font-mono flex items-center gap-2">
            <XCircle size={14} /> {error}
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="animate-slide-up space-y-6">
          {/* Score + Verdict */}
          <div className="glass-card p-6 grid sm:grid-cols-2 gap-8 items-center">
            <ScoreGauge score={result.score} />
            <div>
              <div className="text-xs font-mono text-muted mb-3 tracking-widest uppercase">Verdict</div>
              <p className="text-foreground font-body leading-relaxed mb-4">{result.verdict}</p>
              
              {result.ai_verdict && (
                <div className="mb-4 flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="signal-badge bg-primary/10 text-primary border border-primary/20 mt-0.5 whitespace-nowrap">AI</div>
                  <p className="text-sm font-body text-foreground/90 leading-relaxed">
                    {result.ai_verdict}
                  </p>
                </div>
              )}
              <div className="space-y-2">
                {result.top_flags?.map((flag, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <AlertTriangle size={12} className="text-warn flex-shrink-0 mt-1" />
                    <span className="text-muted font-body">{flag}</span>
                  </div>
                ))}
              </div>
              <FeedbackBar
                endpoint="/api/cult/feedback"
                textKey="text"
                text={text}
                modelScore={result.score}
              />
            </div>
          </div>

          {/* Radar chart */}
          {radarData.length > 0 && (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Manipulation Fingerprint</div>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1E1E2E" />
                  <PolarAngleAxis
                    dataKey="indicator"
                    tick={{ fontSize: 10, fill: '#6B6B7A', fontFamily: 'JetBrains Mono' }}
                  />
                  <Radar
                    dataKey="score"
                    stroke="#4F46E5"
                    fill="#4F46E5"
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Indicator breakdown */}
          <div className="glass-card p-6">
            <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Indicator Breakdown</div>
            <div className="space-y-3">
              {Object.entries(result.indicators || {}).map(([key, value]) => {
                const score = Math.round(value * 100)
                const color = score >= 70 ? 'bg-danger' : score >= 40 ? 'bg-warn' : 'bg-safe'
                const textColor = score >= 70 ? 'text-danger' : score >= 40 ? 'text-warn' : 'text-safe'
                return (
                  <div key={key}>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-muted">{INDICATOR_LABELS[key] || key}</span>
                      <span className={textColor}>{score}/100</span>
                    </div>
                    <div className="w-full bg-border rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${color} transition-all duration-1000`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* What to do */}
          <div className="glass-card p-6">
            <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">What to do</div>
            <div className="space-y-3">
              {result.actions?.map((action, i) => (
                <div key={i} className={`flex gap-3 items-start p-3 rounded-xl ${action.safe ? 'bg-safe/5 border border-safe/20' : 'bg-danger/5 border border-danger/20'}`}>
                  {action.safe
                    ? <CheckCircle size={14} className="text-safe flex-shrink-0 mt-0.5" />
                    : <XCircle size={14} className="text-danger flex-shrink-0 mt-0.5" />
                  }
                  <span className="text-sm font-body text-foreground/80">{action.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}