import { useState, useRef } from 'react'
import { TrendingUp, Upload, FileText, ChevronRight, AlertTriangle, Loader, Info } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, ReferenceLine } from 'recharts'
import axios from 'axios'

const SAMPLE_CSV = `Date,Description,Amount,Type
2024-01-05,Swiggy Food Order,450,debit
2024-01-08,Amazon Purchase,1200,debit
2024-01-10,Salary Credit,38000,credit
2024-01-15,Zomato Food Order,380,debit
2024-01-18,Myntra Shopping,3200,debit
2024-02-05,Swiggy Food Order,520,debit
2024-02-10,Salary Credit,38000,credit
2024-02-12,BigBasket,890,debit
2024-02-20,Amazon Purchase,4500,debit
2024-02-25,Zomato Food Order,650,debit
2024-03-01,Swiggy Food Order,780,debit
2024-03-10,Salary Credit,38000,credit
2024-03-15,Myntra Shopping,5600,debit
2024-03-18,Amazon Purchase,2300,debit
2024-03-28,Zomato Food Order,920,debit`

export default function InflationSentinel() {
  const [file, setFile] = useState(null)
  const [csvText, setCsvText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef()

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    const reader = new FileReader()
    reader.onload = (e) => setCsvText(e.target.result)
    reader.readAsText(f)
  }

  const handleAnalyze = async () => {
    const data = csvText || SAMPLE_CSV
    setLoading(true)
    setError(null)
    try {
      const res = await axios.post('/api/inflation/analyze', { csv_data: data })
      setResult(res.data)
    } catch (e) {
      setError('Backend error. Make sure FastAPI is running.')
    } finally {
      setLoading(false)
    }
  }

  const loadSample = () => {
    setCsvText(SAMPLE_CSV)
    setFile({ name: 'sample_transactions.csv' })
  }

  const BAR_COLOR = (value, avg) => value > avg * 1.3 ? '#FF2D55' : value > avg * 1.1 ? '#FFB800' : '#00C896'

  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="glass-card p-3 text-xs font-mono">
          <div className="text-muted mb-1">{label}</div>
          <div className="text-paper">₹{payload[0].value?.toLocaleString('en-IN')}</div>
        </div>
      )
    }
    return null
  }

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="signal-badge bg-pink-500/10 text-pink-400 border border-pink-500/20 mb-4">
          <TrendingUp size={10} /> MOD-06 · LIFESTYLE INFLATION SENTINEL
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-paper mb-2">
          Are you spending more each month?
        </h2>
        <p className="text-muted">Upload your UPI / bank statement CSV. We detect lifestyle inflation, payday spikes, and social media spending triggers.</p>
      </div>

      {/* CSV format info */}
      <div className="flex gap-3 p-4 bg-surface/50 border border-border rounded-xl mb-6">
        <Info size={14} className="text-pink-400 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-muted font-body">
          Upload a CSV with columns: <span className="text-paper font-mono">Date, Description, Amount, Type</span>. 
          Export from any UPI app (Google Pay, PhonePe) or net banking. Or{' '}
          <button onClick={loadSample} className="text-pink-400 hover:text-pink-300 underline">load sample data</button> to try it out.
        </div>
      </div>

      {/* Upload zone */}
      <div className="glass-card p-6 mb-8">
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
          onClick={() => fileRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all mb-4 ${
            dragOver ? 'border-pink-500/50 bg-pink-500/5' : file ? 'border-safe/30 bg-safe/5' : 'border-border hover:border-white/20'
          }`}
        >
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => handleFile(e.target.files[0])} />
          {file ? (
            <div className="flex flex-col items-center gap-2">
              <FileText size={24} className="text-safe" />
              <div className="text-paper font-mono text-sm">{file.name}</div>
              <div className="text-muted text-xs">{csvText.split('\n').length - 1} transactions loaded</div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload size={24} className="text-muted" />
              <div className="text-muted text-sm font-body">Drop CSV here or click to upload</div>
              <div className="text-muted/50 text-xs font-mono">Google Pay · PhonePe · Net Banking export</div>
            </div>
          )}
        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-pink-600 text-white font-display font-700 rounded-xl hover:bg-pink-500 disabled:opacity-40 transition-all"
        >
          {loading
            ? <><Loader size={15} className="animate-spin" /> Analyzing patterns...</>
            : <><TrendingUp size={15} /> {file ? 'Analyze My Spending' : 'Analyze Sample Data'}</>
          }
          {!loading && <ChevronRight size={16} />}
        </button>
        {error && <div className="mt-3 text-danger text-sm font-mono">{error}</div>}
      </div>

      {/* Results */}
      {result && (
        <div className="animate-slide-up space-y-6">
          {/* Key metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Inflation Rate', value: `${result.inflation_rate > 0 ? '+' : ''}${result.inflation_rate}%/mo`, color: result.inflation_rate > 10 ? 'text-danger' : result.inflation_rate > 5 ? 'text-warn' : 'text-safe' },
              { label: 'Payday Spike', value: `+${result.payday_spike_pct}%`, color: result.payday_spike_pct > 50 ? 'text-danger' : 'text-warn' },
              { label: 'Avg Monthly Spend', value: `₹${result.avg_monthly?.toLocaleString('en-IN')}`, color: 'text-paper' },
              { label: 'Months Analyzed', value: result.months_analyzed, color: 'text-muted' },
            ].map(({ label, value, color }) => (
              <div key={label} className="glass-card p-4">
                <div className="text-xs font-mono text-muted mb-2">{label}</div>
                <div className={`font-display font-700 text-xl ${color}`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Monthly spend trend */}
          <div className="glass-card p-6">
            <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Monthly Spend Trend</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={result.monthly_totals}>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6B6B7A', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<CustomBarTooltip />} />
                <ReferenceLine y={result.avg_monthly} stroke="#ffffff15" strokeDasharray="4 4" />
                <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                  {result.monthly_totals?.map((entry, i) => (
                    <Cell key={i} fill={BAR_COLOR(entry.total, result.avg_monthly)} opacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Category breakdown */}
          {result.category_trends && result.category_trends.length > 0 && (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Fastest Growing Categories</div>
              <div className="space-y-3">
                {result.category_trends.map((cat, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs font-mono mb-1.5">
                      <span className="text-muted">{cat.category}</span>
                      <span className={cat.growth > 20 ? 'text-danger' : cat.growth > 10 ? 'text-warn' : 'text-safe'}>
                        {cat.growth > 0 ? '+' : ''}{cat.growth}% trend
                      </span>
                    </div>
                    <div className="w-full bg-border rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all duration-1000 ${cat.growth > 20 ? 'bg-danger' : cat.growth > 10 ? 'bg-warn' : 'bg-safe'}`}
                        style={{ width: `${Math.min(100, Math.abs(cat.growth))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payday week analysis */}
          {result.payday_analysis && (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Payday Spending Pattern</div>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={result.payday_analysis}>
                  <XAxis dataKey="day_label" tick={{ fontSize: 10, fill: '#6B6B7A', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Line type="monotone" dataKey="avg_spend" stroke="#FF4D1C" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-xs text-muted font-body mt-2">Average daily spend relative to payday (Day 0)</p>
            </div>
          )}

          {/* Behavior insights from Ollama */}
          {result.behavior_insights && result.behavior_insights.length > 0 && (
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="text-xs font-mono text-muted tracking-widest uppercase">Behavioral Patterns</div>
                <div className="signal-badge bg-safe/10 text-safe border border-safe/20 text-xs">AI</div>
              </div>
              <div className="space-y-3">
                {result.behavior_insights.map((insight, i) => (
                  <div key={i} className={`flex gap-3 p-4 rounded-xl border ${
                    insight.severity === 'high' ? 'bg-danger/5 border-danger/20'
                    : insight.severity === 'medium' ? 'bg-warn/5 border-warn/20'
                    : 'bg-safe/5 border-safe/20'
                  }`}>
                    <AlertTriangle size={14} className={`flex-shrink-0 mt-0.5 ${
                      insight.severity === 'high' ? 'text-danger' : insight.severity === 'medium' ? 'text-warn' : 'text-safe'
                    }`} />
                    <div>
                      <div className="text-sm font-display font-600 text-paper mb-1">{insight.title}</div>
                      <div className="text-xs text-muted font-body">{insight.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ollama narrative */}
          {result.ai_narrative && (
            <div className="glass-card p-6 border-pink-500/20">
              <div className="flex items-center gap-2 mb-3">
                <div className="text-xs font-mono text-muted tracking-widest uppercase">Your Spending Story</div>
                <div className="signal-badge bg-pink-500/10 text-pink-400 border border-pink-500/20 text-xs">AI</div>
              </div>
              <p className="text-paper/80 font-body text-sm leading-relaxed">{result.ai_narrative}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}