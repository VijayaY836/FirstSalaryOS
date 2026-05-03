import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck, AlertTriangle, CheckCircle, SearchCode, AlertCircle, Loader, Globe } from 'lucide-react'
import axios from 'axios'

const SEVERITY_STYLE = {
  critical: 'text-danger bg-danger/5 border-danger/20',
  high:     'text-danger bg-danger/5 border-danger/20',
  medium:   'text-warn bg-warn/5 border-warn/20',
  low:      'text-muted bg-border/20 border-border',
}

const VERDICT_STYLE = {
  DANGEROUS:     { text: 'text-danger', border: 'border-danger/30', bg: 'bg-danger/5', color: '#DC2626' },
  SUSPICIOUS:    { text: 'text-warn',   border: 'border-warn/30',   bg: 'bg-warn/5',   color: '#D97706' },
  'LIKELY SAFE': { text: 'text-safe',   border: 'border-safe/30',   bg: 'bg-safe/5',   color: '#059669' },
}

const EXAMPLES = [
  'http://sebi-india-official.xyz',
  'http://zerodha-login-secure.com',
  'https://groww.in',
  'http://guaranteed-returns-invest.top',
  'https://nseindia.com',
]

export default function CommunityTrust() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const check = async (target) => {
    const u = (target || url).trim()
    if (!u) return
    setUrl(u)
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await axios.post('/api/trust/check-url', { url: u })
      setResult(res.data)
    } catch {
      setError('Could not reach backend. Make sure the server is running.')
    } finally {
      setLoading(false)
    }
  }

  const v = result ? VERDICT_STYLE[result.verdict] || VERDICT_STYLE['LIKELY SAFE'] : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="p-6 lg:p-10 max-w-3xl mx-auto"
    >
      {/* Header */}
      <div className="mb-8">
        <div className="signal-badge bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-4">
          <ShieldCheck size={10} /> MOD-08 · URL SAFETY CHECKER
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">
          Is this URL safe?
        </h2>
        <p className="text-muted font-body">
          Paste any URL — investment site, Telegram link, WhatsApp forward, financial advisor website. The ML model checks for phishing patterns, fake domains, and financial scam signals instantly.
        </p>
      </div>

      {/* Input */}
      <div className="glass-card p-6 mb-6">
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={url}
              onChange={e => { setUrl(e.target.value); setResult(null) }}
              onKeyDown={e => e.key === 'Enter' && check()}
              placeholder="Paste URL here..."
              className="w-full bg-white border border-border rounded-xl pl-9 pr-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all"
            />
          </div>
          <button
            onClick={() => check()}
            disabled={!url.trim() || loading}
            className="flex items-center gap-2 px-5 py-3 bg-primary text-white font-display font-700 rounded-xl hover:bg-primary/90 disabled:opacity-40 transition-all"
          >
            {loading ? <Loader size={14} className="animate-spin" /> : <SearchCode size={14} />}
            Check
          </button>
        </div>

        {/* Example URLs */}
        <div>
          <div className="text-xs font-mono text-muted mb-2">Try an example:</div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map(ex => (
              <button key={ex} onClick={() => check(ex)}
                className="text-xs font-mono px-2 py-1 rounded-lg border border-border text-muted hover:text-foreground hover:border-primary/30 bg-white transition-all truncate max-w-[200px]">
                {ex.replace('https://', '').replace('http://', '')}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-3 text-danger text-xs font-mono flex items-center gap-1">
            <AlertCircle size={12} /> {error}
          </div>
        )}
      </div>

      {/* Result */}
      {result && v && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Verdict card */}
          <div className={`glass-card p-6 border-l-4`} style={{ borderLeftColor: v.color }}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className={`font-display font-800 text-2xl ${v.text}`}>{result.verdict}</div>
                <div className="text-xs font-mono text-muted mt-0.5 truncate">{result.url}</div>
              </div>
              <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-display font-800 text-lg ${v.text}`}
                style={{ borderColor: v.color }}>
                {result.suspicion_score}
              </div>
            </div>
            <p className="text-sm font-body text-foreground/80 leading-relaxed">{result.summary}</p>
          </div>

          {/* Score bar */}
          <div className="glass-card p-4">
            <div className="flex justify-between text-xs font-mono mb-2">
              <span className="text-muted">Suspicion Score</span>
              <span className={v.text}>{result.suspicion_score}/100</span>
            </div>
            <div className="w-full bg-border rounded-full h-2">
              <motion.div
                className="h-2 rounded-full"
                style={{ backgroundColor: v.color }}
                initial={{ width: 0 }}
                animate={{ width: `${result.suspicion_score}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-muted mt-1">
              <span>Safe</span><span>Suspicious</span><span>Dangerous</span>
            </div>
          </div>

          {/* Flags */}
          {result.flags?.length > 0 ? (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">
                Red Flags Detected ({result.flags.length})
              </div>
              <div className="space-y-3">
                {result.flags.map((f, i) => (
                  <div key={i} className={`flex gap-3 p-3 rounded-xl border text-xs ${SEVERITY_STYLE[f.severity] || SEVERITY_STYLE.low}`}>
                    <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-mono font-700 mb-0.5">{f.flag}</div>
                      <div className="font-body opacity-80 leading-relaxed">{f.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex gap-2 p-4 rounded-xl border border-safe/20 bg-safe/5 text-xs text-safe font-mono">
              <CheckCircle size={13} className="mt-0.5 flex-shrink-0" />
              No structural red flags detected. Still verify the domain is exactly correct before entering any sensitive information.
            </div>
          )}

          {/* SEBI link */}
          <a href="https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpi=yes&intmId=13"
            target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 p-4 border border-blue-500/30 bg-blue-500/5 rounded-xl text-blue-400 font-mono text-xs hover:bg-blue-500/10 transition-all">
            Verify SEBI registration of any financial advisor →
          </a>
        </motion.div>
      )}
    </motion.div>
  )
}
