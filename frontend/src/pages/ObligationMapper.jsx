import { useState } from 'react'
import { Users, Plus, Trash2, ChevronRight, AlertCircle, Heart } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { motion } from 'framer-motion'
import axios from 'axios'

const OBLIGATION_TYPES = [
  'Monthly transfer home',
  'Parent EMI co-signed',
  'Sibling education',
  'Wedding fund',
  'Medical expenses',
  'Home loan contribution',
  'Other',
]

const COLORS = ['#FF4D1C', '#FFB800', '#FF2D55', '#FF6B35', '#FFD166', '#EF476F', '#F78C6B']

export default function ObligationMapper() {
  const [salary, setSalary] = useState('')
  const [takehome, setTakehome] = useState('')
  const [obligations, setObligations] = useState([
    { id: 1, type: 'Monthly transfer home', amount: '', frequency: 'monthly', notes: '' }
  ])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const addObligation = () => {
    setObligations([...obligations, {
      id: Date.now(), type: 'Monthly transfer home', amount: '', frequency: 'monthly', notes: ''
    }])
  }

  const removeObligation = (id) => {
    setObligations(obligations.filter(o => o.id !== id))
  }

  const updateObligation = (id, field, value) => {
    setObligations(obligations.map(o => o.id === id ? { ...o, [field]: value } : o))
  }

  const handleAnalyze = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.post('/api/obligations/analyze', {
        gross_salary: parseFloat(salary),
        take_home: parseFloat(takehome) || null,
        obligations: obligations.filter(o => o.amount).map(o => ({
          type: o.type,
          amount: parseFloat(o.amount),
          frequency: o.frequency,
          notes: o.notes,
        }))
      })
      setResult(res.data)
    } catch (e) {
      setError('Could not connect to backend.')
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
      <div className="mb-8">
        <div className="signal-badge bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-4">
          <Heart size={10} /> MOD-02 · OBLIGATION MAPPER
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">
          Your real disposable income.
        </h2>
        <p className="text-muted">Family financial obligations most apps ignore. Know what you actually have left.</p>
      </div>

      <div className="glass-card p-6 mb-6">
        <div className="grid sm:grid-cols-2 gap-4 mb-2">
          <div>
            <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">Gross Monthly Salary (₹)</label>
            <input
              type="number"
              placeholder="40000"
              value={salary}
              onChange={e => setSalary(e.target.value)}
              className="w-full bg-white border border-border rounded-xl px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 shadow-sm transition-all"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">Take-home (if known, else leave blank)</label>
            <input
              type="number"
              placeholder="Auto-calculated"
              value={takehome}
              onChange={e => setTakehome(e.target.value)}
              className="w-full bg-white border border-border rounded-xl px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 shadow-sm transition-all"
            />
          </div>
        </div>
      </div>

      {/* Obligations list */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-mono text-muted tracking-widest uppercase">Family Obligations</div>
          <button onClick={addObligation} className="flex items-center gap-1.5 text-xs font-mono text-purple-400 hover:text-purple-300">
            <Plus size={12} /> Add
          </button>
        </div>

        <div className="space-y-3">
          {obligations.map((ob) => (
            <div key={ob.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-4">
                <select
                  value={ob.type}
                  onChange={e => updateObligation(ob.id, 'type', e.target.value)}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 shadow-sm transition-all appearance-none"
                >
                  {OBLIGATION_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="col-span-3">
                <input
                  type="number"
                  placeholder="Amount ₹"
                  value={ob.amount}
                  onChange={e => updateObligation(ob.id, 'amount', e.target.value)}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 shadow-sm transition-all"
                />
              </div>
              <div className="col-span-3">
                <select
                  value={ob.frequency}
                  onChange={e => updateObligation(ob.id, 'frequency', e.target.value)}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 shadow-sm transition-all appearance-none"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="annually">Annually</option>
                </select>
              </div>
              <div className="col-span-2 flex justify-end">
                <button onClick={() => removeObligation(ob.id)} className="text-muted hover:text-danger transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!salary || loading}
          className="mt-6 flex items-center gap-2 px-6 py-3 bg-purple-600 text-white font-display font-700 rounded-xl hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
        >
          {loading ? 'Calculating...' : <><Users size={15} /> Map My Obligations</>}
          <ChevronRight size={16} />
        </button>
        {error && <div className="mt-3 text-danger text-sm font-mono flex items-center gap-2"><AlertCircle size={14} />{error}</div>}
      </div>

      {result && (
        <div className="animate-slide-up space-y-6">
          {/* Key numbers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Take Home', value: result.take_home, color: 'text-foreground' },
              { label: 'Total Obligations', value: result.total_obligations, color: 'text-danger' },
              { label: 'Obligation %', value: `${result.obligation_pct}%`, color: result.obligation_pct > 30 ? 'text-danger' : 'text-warn', raw: true },
              { label: 'Real Disposable', value: result.real_disposable, color: result.real_disposable > 5000 ? 'text-safe' : 'text-danger' },
            ].map(({ label, value, color, raw }) => (
              <div key={label} className="glass-card p-4">
                <div className="text-xs font-mono text-muted mb-2">{label}</div>
                <div className={`font-display font-700 text-xl ${color}`}>
                  {raw ? value : `₹${value?.toLocaleString('en-IN')}`}
                </div>
              </div>
            ))}
          </div>

          {/* Pie chart */}
          <div className="glass-card p-6 grid sm:grid-cols-2 gap-6 items-center">
            <div>
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Where your money goes</div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={result.pie_data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {result.pie_data?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `₹${v?.toLocaleString('en-IN')}`} contentStyle={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, fontFamily: 'JetBrains Mono', fontSize: 11, color: '#0F172A' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {result.pie_data?.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-muted font-body">{item.name}</span>
                  </div>
                  <span className="font-mono text-foreground">₹{item.value?.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Insights */}
          {result.insights?.map((ins, i) => (
            <div key={i} className={`flex gap-3 p-4 rounded-xl border ${ins.type === 'danger' ? 'bg-danger/5 border-danger/20' : ins.type === 'warning' ? 'bg-warn/5 border-warn/20' : 'bg-safe/5 border-safe/20'}`}>
              <AlertCircle size={14} className={`flex-shrink-0 mt-0.5 ${ins.type === 'danger' ? 'text-danger' : ins.type === 'warning' ? 'text-warn' : 'text-safe'}`} />
              <span className="text-sm font-body text-foreground/80">{ins.message}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}