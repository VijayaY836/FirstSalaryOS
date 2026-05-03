import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, UploadCloud, Play, TrendingUp, AlertCircle, Sparkles } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts'
import { formatINR } from '../utils/calculations'

const DEMO_TRANSACTIONS = [
  { date: '2024-03-01', amount: 1200, category: 'Food', merchant: 'Swiggy', trigger: 'payday' },
  { date: '2024-03-02', amount: 800,  category: 'Food', merchant: 'Zomato', trigger: 'payday' },
  { date: '2024-03-03', amount: 3500, category: 'Shopping', merchant: 'Myntra', trigger: 'payday' },
  { date: '2024-03-04', amount: 2200, category: 'Shopping', merchant: 'Amazon', trigger: 'payday' },
  { date: '2024-03-05', amount: 900,  category: 'Entertainment', merchant: 'BookMyShow', trigger: 'payday' },
  { date: '2024-03-08', amount: 350,  category: 'Food', merchant: 'Swiggy' },
  { date: '2024-03-09', amount: 200,  category: 'Transport', merchant: 'Ola' },
  { date: '2024-03-10', amount: 450,  category: 'Food', merchant: 'Local restaurant' },
  { date: '2024-03-11', amount: 300,  category: 'Grocery', merchant: 'BigBasket' },
  { date: '2024-03-15', amount: 4500, category: 'Shopping', merchant: 'H&M', trigger: 'peer_event' },
  { date: '2024-03-16', amount: 2800, category: 'Shopping', merchant: 'Nykaa', trigger: 'peer_event' },
  { date: '2024-03-17', amount: 1600, category: 'Food', merchant: 'Taj restaurant', trigger: 'peer_event' },
  { date: '2024-03-18', amount: 1200, category: 'Entertainment', merchant: 'Netflix+OTT upgrade', trigger: 'peer_event' },
  { date: '2024-03-22', amount: 400,  category: 'Food', merchant: 'Zomato' },
  { date: '2024-03-23', amount: 250,  category: 'Transport', merchant: 'Metro' },
  { date: '2024-03-24', amount: 600,  category: 'Grocery', merchant: 'D-Mart' },
  { date: '2024-03-25', amount: 350,  category: 'Food', merchant: 'Swiggy' },
]

const CATEGORY_COLORS = { Food: '#F59E0B', Shopping: '#EF4444', Entertainment: '#primary', Transport: '#60A5FA', Grocery: '#34D399', Other: '#6B7280' }

export default function Module6_LifestyleInflation() {
  const [useDemo, setUseDemo] = useState(false)
  const [csvText, setCsvText] = useState('')
  const [analysis, setAnalysis] = useState(null)

  const runDemoAnalysis = () => {
    setUseDemo(true)
    analyzeTransactions(DEMO_TRANSACTIONS)
  }

  const analyzeTransactions = (txns) => {
    const weeks = {}
    txns.forEach(t => {
      const d = new Date(t.date)
      const weekNum = Math.floor((d.getDate() - 1) / 7) + 1
      const key = `W${weekNum}`
      if (!weeks[key]) weeks[key] = { total: 0, byCategory: {}, triggers: new Set(), txns: [] }
      weeks[key].total += t.amount
      weeks[key].byCategory[t.category] = (weeks[key].byCategory[t.category] || 0) + t.amount
      if (t.trigger) weeks[key].triggers.add(t.trigger)
      weeks[key].txns.push(t)
    })

    const weekData = Object.entries(weeks).map(([week, data]) => ({
      week, total: data.total, triggers: [...data.triggers],
    }))

    const avgSpend = weekData.reduce((s, w) => s + w.total, 0) / weekData.length

    const categoryTotals = {}
    txns.forEach(t => { categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount })

    const triggerSpend = { payday: 0, peer_event: 0, baseline: 0 }
    txns.forEach(t => {
      if (t.trigger === 'payday') triggerSpend.payday += t.amount
      else if (t.trigger === 'peer_event') triggerSpend.peer_event += t.amount
      else triggerSpend.baseline += t.amount
    })
    const baselineWeekAvg = triggerSpend.baseline / 2
    const paydayMultiplier = (triggerSpend.payday / (baselineWeekAvg || 1)).toFixed(1)
    const peerMultiplier = (triggerSpend.peer_event / (baselineWeekAvg || 1)).toFixed(1)

    setAnalysis({ weekData, avgSpend, categoryTotals, paydayMultiplier, peerMultiplier, total: txns.reduce((s, t) => s + t.amount, 0) })
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }} className="p-6 lg:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="signal-badge bg-rose-500/10 text-rose-500 border border-rose-500/20 mb-4">
          <Activity size={10} /> MOD-06 · LIFESTYLE INFLATION SENTINEL
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">Are you spending or reacting?</h2>
        <p className="text-muted">Upload your UPI transaction export. We detect when your spending spikes automatically after payday, peer events, or emotional triggers rather than true intentional living.</p>
      </div>

      {!analysis && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-6 border-dashed">
            <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Upload UPI Extract</div>
            <textarea className="w-full bg-white/50 border border-border rounded-xl px-4 py-3 text-foreground font-body text-sm focus:outline-none focus:border-rose-500/50 shadow-sm transition-all resize-none" rows={6} placeholder="Paste CSV data (date, merchant, amount)..." value={csvText} onChange={e => setCsvText(e.target.value)} />
            <button className="mt-4 w-full flex justify-center items-center gap-2 py-3 bg-foreground text-surface font-display font-700 rounded-xl shadow-md disabled:opacity-40" disabled={!csvText.trim()}>
              <UploadCloud size={16} /> Analyze Transactions
            </button>
          </div>
          
          <div className="space-y-6">
            <div className="glass-card p-6 bg-gradient-to-br from-surface to-rose-500/5">
              <div className="text-xs font-mono text-muted mb-3 tracking-widest uppercase flex items-center gap-2"><Sparkles size={12} className="text-rose-500" /> Instant Demo</div>
              <p className="text-sm font-body text-muted mb-4 leading-relaxed">Don't have your own CSV? Run our pre-loaded baseline model which tracks typical Indian first-jobber spending curves.</p>
              <button className="w-full flex justify-center items-center gap-2 py-3 bg-rose-500 text-white font-display font-700 rounded-xl shadow-md hover:bg-rose-400 transition-all" onClick={runDemoAnalysis}>
                <Play size={16} /> Run Demo Analysis
              </button>
            </div>
            
            {/* Privacy note */}
            <div className="glass-card p-4 bg-warn/5 border border-warn/20">
               <div className="flex gap-2 text-warn text-xs font-mono mb-1"><AlertCircle size={14} /> ZERO SERVER RISK</div>
               <div className="text-xs font-body text-muted">UPI data is strictly processed client-side within this browser instance. No data is stored or forwarded.</div>
            </div>
          </div>
        </div>
      )}

      {analysis && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {useDemo && (
             <div className="flex justify-between items-center bg-blue-500/10 border border-blue-500/20 text-blue-500 px-4 py-2 rounded-lg text-xs font-mono">
                <span>DEMO DATA INJECTED</span>
                <button className="hover:text-foreground" onClick={() => setAnalysis(null)}>Reset →</button>
             </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[ 
              { label: 'Monthly Spend', value: formatINR(analysis.total), color: 'text-foreground' },
              { label: 'Weekly Avg', value: formatINR(analysis.avgSpend), color: 'text-warn' },
              { label: 'Payday Spike', value: `${analysis.paydayMultiplier}x`, color: 'text-rose-500' },
              { label: 'Peer Spike', value: `${analysis.peerMultiplier}x`, color: 'text-purple-500' },
             ].map((k) => (
               <div key={k.label} className="glass-card p-5 hover:-translate-y-1 transition-transform">
                 <div className="text-xs font-mono text-muted mb-2">{k.label}</div>
                 <div className={`font-display font-800 text-2xl ${k.color}`}>{k.value}</div>
               </div>
             ))}
          </div>

          <div className="glass-card p-6">
            <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Temporal Spending Graph</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={analysis.weekData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="week" tick={{ fill: '#6B6B7A', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6B6B7A', fontSize: 11, fontFamily: 'JetBrains Mono' }} tickFormatter={v => `₹${v/1000}k`} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: 8, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} formatter={(val) => formatINR(val)} />
                <ReferenceLine y={analysis.avgSpend} stroke="#F59E0B" strokeDasharray="4 4" label={{ position: 'top', value: 'Baseline', fill: '#F59E0B', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                  {analysis.weekData.map((w, i) => (
                    <Cell key={i} fill={w.triggers.includes('payday') ? '#F43F5E' : w.triggers.includes('peer_event') ? '#A855F7' : '#E5E7EB'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex gap-4 justify-center mt-4 text-xs font-mono">
               <div className="flex items-center gap-1.5 text-muted"><div className="w-3 h-3 rounded-full bg-rose-500" /> Payday Event</div>
               <div className="flex items-center gap-1.5 text-muted"><div className="w-3 h-3 rounded-full bg-purple-500" /> Peer Event</div>
               <div className="flex items-center gap-1.5 text-muted"><div className="w-3 h-3 rounded-full bg-gray-200" /> Baseline</div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Breakdowns */}
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Category Bleed</div>
              <div className="space-y-4">
                {Object.entries(analysis.categoryTotals).sort((a,b) => b[1]-a[1]).map(([cat, amt]) => {
                  const pct = ((amt / analysis.total) * 100).toFixed(0);
                  const color = CATEGORY_COLORS[cat] || '#6B7280';
                  return (
                    <div key={cat}>
                       <div className="flex justify-between text-xs font-mono mb-1.5 text-muted">
                         <span>{cat}</span>
                         <span className="font-600" style={{color}}>{formatINR(amt)} ({pct}%)</span>
                       </div>
                       <div className="w-full bg-border/50 rounded-full h-1.5 overflow-hidden">
                         <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                       </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Insights */}
            <div className="space-y-4">
               <div className="glass-card p-5 border-l-4 border-rose-500 bg-rose-500/5">
                 <div className="font-mono text-xs text-rose-500 mb-2">PAYDAY INFLATION DIAGNOSIS</div>
                 <p className="text-sm font-body text-foreground/80 leading-relaxed">
                   You are spending <span className="font-bold text-rose-500">{analysis.paydayMultiplier}x more</span> the week your salary hits. This is classic "mental accounting" failure where arriving capital triggers emotional purchasing rather than intentional deployment.
                 </p>
               </div>
               
               <div className="glass-card p-5 border-l-4 border-purple-500 bg-purple-500/5">
                 <div className="font-mono text-xs text-purple-500 mb-2">PEER INDUCED SPENDING</div>
                 <p className="text-sm font-body text-foreground/80 leading-relaxed">
                   Social synchronization causes a <span className="font-bold text-purple-500">{analysis.peerMultiplier}x spike</span> in your baseline. Social comparison drives cascading purchases (e.g. buying new clothes to match the restaurant tier).
                 </p>
               </div>

               <div className="glass-card p-5 bg-foreground text-surface">
                  <div className="font-mono text-xs text-surface/70 mb-2">THE 48-HOUR FIX</div>
                  <p className="text-sm font-body leading-relaxed">
                    Set up an automated sweep. The moment your salary arrives, deploy 20% into investments BEFORE you "feel" rich. Force a 48-hour cool-down on any cart purchase over ₹1,000.
                  </p>
               </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}