import { useState } from 'react'
import { Target, Plus, Trash2, ChevronRight, TrendingUp, Loader } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { motion } from 'framer-motion'
import axios from 'axios'

const GOAL_PRESETS = [
  { label: 'Emergency Fund', amount: 100000, months: 12 },
  { label: 'Move Out', amount: 60000, months: 6 },
  { label: 'Japan Trip', amount: 150000, months: 18 },
  { label: 'New Laptop', amount: 80000, months: 8 },
  { label: 'Wedding Fund', amount: 500000, months: 36 },
]

const SCENARIO_COLORS = ['#00C896', '#FFB800', '#FF4D1C']
const SCENARIO_LABELS = ['Optimistic', 'Realistic', 'Pessimistic']

export default function GoalSimulator() {
  const [form, setForm] = useState({
    monthly_income: '',
    monthly_expenses: '',
    current_savings: '',
    monthly_savings_rate: '',
  })
  const [goals, setGoals] = useState([
    { id: 1, name: 'Emergency Fund', target_amount: 100000, priority: 1 }
  ])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeGoal, setActiveGoal] = useState(0)

  const addGoal = (preset = null) => {
    setGoals([...goals, {
      id: Date.now(),
      name: preset?.label || 'New Goal',
      target_amount: preset?.amount || 50000,
      priority: goals.length + 1,
    }])
  }

  const updateGoal = (id, field, value) => {
    setGoals(goals.map(g => g.id === id ? { ...g, [field]: value } : g))
  }

  const handleSimulate = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.post('/api/goals/simulate', {
        ...form,
        monthly_income: parseFloat(form.monthly_income),
        monthly_expenses: parseFloat(form.monthly_expenses),
        current_savings: parseFloat(form.current_savings || 0),
        monthly_savings_rate: parseFloat(form.monthly_savings_rate || 0),
        goals: goals.map(g => ({ ...g, target_amount: parseFloat(g.target_amount) })),
      })
      setResult(res.data)
      setActiveGoal(0)
    } catch (e) {
      setError('Backend error. Make sure FastAPI is running.')
    } finally {
      setLoading(false)
    }
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="glass-card p-3 text-xs font-mono">
          <div className="text-muted mb-1">Month {label}</div>
          {payload.map((p, i) => (
            <div key={i} style={{ color: p.color }}>
              {SCENARIO_LABELS[i]}: ₹{p.value?.toLocaleString('en-IN')}
            </div>
          ))}
        </div>
      )
    }
    return null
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
        <div className="signal-badge bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
          <Target size={10} /> MOD-06 · GOAL SIMULATOR
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">
          Will you actually get there?
        </h2>
        <p className="text-muted">Monte Carlo simulation across 3 scenarios — optimistic, realistic, pessimistic — with AI plain-language explanation.</p>
      </div>

      {/* Financial profile */}
      <div className="glass-card p-6 mb-6">
        <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Your Financial Profile</div>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { key: 'monthly_income', label: 'Monthly Take-home (₹)', placeholder: '35000' },
            { key: 'monthly_expenses', label: 'Monthly Expenses (₹)', placeholder: '25000' },
            { key: 'current_savings', label: 'Current Savings (₹)', placeholder: '0' },
            { key: 'monthly_savings_rate', label: 'Expected Monthly SIP/Investment (₹)', placeholder: '5000' },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">{label}</label>
              <input type="number" placeholder={placeholder} value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                className="w-full bg-white border border-border rounded-xl px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition-all" />
            </div>
          ))}
        </div>
      </div>

      {/* Goals */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-mono text-muted tracking-widest uppercase">Goals (up to 3)</div>
          <div className="flex gap-2">
            {GOAL_PRESETS.slice(0, 3).map(p => (
              <button key={p.label} onClick={() => goals.length < 3 && addGoal(p)}
                className="text-xs font-mono text-emerald-400 hover:text-emerald-300 border border-emerald-500/20 px-2 py-1 rounded-lg">
                + {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {goals.map((goal) => (
            <div key={goal.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-5">
                <input value={goal.name} onChange={e => updateGoal(goal.id, 'name', e.target.value)}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-foreground text-xs font-body focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition-all" />
              </div>
              <div className="col-span-5">
                <input type="number" placeholder="Target ₹" value={goal.target_amount}
                  onChange={e => updateGoal(goal.id, 'target_amount', e.target.value)}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition-all" />
              </div>
              <div className="col-span-2 flex justify-end">
                <button onClick={() => setGoals(goals.filter(g => g.id !== goal.id))} className="text-muted hover:text-danger">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button onClick={handleSimulate} disabled={!form.monthly_income || !form.monthly_expenses || loading}
          className="mt-6 flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white font-display font-700 rounded-xl hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg">
          {loading ? <><Loader size={15} className="animate-spin" /> Running simulations...</> : <><TrendingUp size={15} /> Run Monte Carlo Simulation</>}
          {!loading && <ChevronRight size={16} />}
        </button>
        {error && <div className="mt-3 text-danger text-sm font-mono">{error}</div>}
      </div>

      {/* Results */}
      {result && (
        <div className="animate-slide-up space-y-6">
          {/* Goal tabs */}
          <div className="flex gap-2">
            {result.goal_results?.map((g, i) => (
              <button key={i} onClick={() => setActiveGoal(i)}
                className={`px-4 py-2 rounded-xl text-sm font-mono border transition-all ${activeGoal === i ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'border-border text-muted hover:text-foreground hover:bg-white'} bg-white`}>
                {g.goal_name}
              </button>
            ))}
          </div>

          {result.goal_results?.[activeGoal] && (() => {
            const g = result.goal_results[activeGoal]
            return (
              <>
                {/* Scenario cards */}
                <div className="grid grid-cols-3 gap-4">
                  {g.scenarios?.map((s, i) => (
                    <div key={i} className="glass-card p-4 text-center">
                      <div className="text-xs font-mono text-muted mb-2">{SCENARIO_LABELS[i]}</div>
                      <div className="font-display font-800 text-lg mb-1" style={{ color: SCENARIO_COLORS[i] }}>
                        {s.achievable ? `${s.months_to_goal}mo` : 'Unlikely'}
                      </div>
                      <div className="text-xs font-mono text-muted">{s.probability}% chance</div>
                    </div>
                  ))}
                </div>

                {/* Chart */}
                <div className="glass-card p-6">
                  <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Savings Trajectory</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={g.chart_data}>
                      <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6B6B7A', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine y={g.target_amount} stroke="#ffffff20" strokeDasharray="4 4" />
                      {['optimistic', 'realistic', 'pessimistic'].map((key, i) => (
                        <Line key={key} type="monotone" dataKey={key} stroke={SCENARIO_COLORS[i]} strokeWidth={2} dot={false} />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                  <div className="flex gap-4 mt-2 justify-center">
                    {SCENARIO_LABELS.map((label, i) => (
                      <div key={label} className="flex items-center gap-1.5 text-xs font-mono text-muted">
                        <div className="w-3 h-0.5 rounded" style={{ backgroundColor: SCENARIO_COLORS[i] }} />
                        {label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI explanation */}
                {g.ai_explanation && (
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="text-xs font-mono text-muted tracking-widest uppercase">What this means for you</div>
                      <div className="signal-badge bg-safe/10 text-safe border border-safe/20 text-xs">AI</div>
                    </div>
                    <p className="text-foreground/80 font-body text-sm leading-relaxed">{g.ai_explanation}</p>
                  </div>
                )}
              </>
            )
          })()}

          {/* Overall summary */}
          {result.overall_summary && (
            <div className="glass-card p-6 border-emerald-500/20">
              <div className="text-xs font-mono text-muted mb-3 tracking-widest uppercase">Overall Financial Health</div>
              <p className="text-foreground/80 font-body text-sm leading-relaxed">{result.overall_summary}</p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  )
}