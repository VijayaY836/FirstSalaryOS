import { useState } from 'react'
import { IndianRupee, MapPin, Home, ChevronRight, TrendingDown, TrendingUp, AlertCircle, Loader, Lightbulb, Navigation, Utensils, Building2 } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, RadialBarChart, RadialBar } from 'recharts'
import { motion } from 'framer-motion'
import axios from 'axios'

const CITIES = ['Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Coimbatore']
const LIVING = ['With Parents', 'PG / Hostel', 'Shared Flat', 'Own Flat']

const PIE_COLORS = ['#FF4D1C', '#FFB800', '#4F46E5', '#059669', '#EC4899', '#8B5CF6', '#00C896']

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 text-xs font-mono shadow-lg">
        <div className="text-muted mb-1">{payload[0].name}</div>
        <div className="text-foreground font-600">₹{payload[0].value?.toLocaleString('en-IN')}</div>
      </div>
    )
  }
  return null
}

function SalaryMeter({ gross, benchmarks }) {
  if (!benchmarks) return null
  const { survival, comfortable, thriving } = benchmarks
  const max = thriving * 1.2
  const pct = Math.min((gross / max) * 100, 100)
  const survivalPct = (survival / max) * 100
  const comfortPct = (comfortable / max) * 100
  const thrivingPct = (thriving / max) * 100

  const label = gross < survival ? 'Below Survival' : gross < comfortable ? 'Survival Zone' : gross < thriving ? 'Comfortable' : 'Thriving'
  const color = gross < survival ? 'text-danger' : gross < comfortable ? 'text-warn' : gross < thriving ? 'text-safe' : 'text-primary'

  return (
    <div className="glass-card p-6">
      <div className="text-xs font-mono text-muted mb-3 tracking-widest uppercase">Salary Position — {gross > 0 ? label : '—'}</div>
      <div className="relative h-4 bg-border rounded-full overflow-hidden mb-3">
        <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-danger via-warn via-safe to-primary opacity-30" style={{ width: '100%' }} />
        <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-danger via-warn to-safe" style={{ width: `${pct}%`, transition: 'width 1s ease' }} />
        {[{ pct: survivalPct, label: 'Survival' }, { pct: comfortPct, label: 'Comfortable' }, { pct: thrivingPct, label: 'Thriving' }].map(m => (
          <div key={m.label} className="absolute top-0 bottom-0 w-0.5 bg-white/60" style={{ left: `${m.pct}%` }} />
        ))}
      </div>
      <div className="flex justify-between text-[10px] font-mono text-muted">
        <span>₹{survival?.toLocaleString('en-IN')}<br />Survival</span>
        <span className="text-center">₹{comfortable?.toLocaleString('en-IN')}<br />Comfortable</span>
        <span className="text-right">₹{thriving?.toLocaleString('en-IN')}<br />Thriving</span>
      </div>
      {gross > 0 && <div className={`text-center font-display font-700 text-lg mt-3 ${color}`}>{label}</div>}
    </div>
  )
}

export default function SalaryCheck() {
  const [form, setForm] = useState({ salary: '', city: '', living: '' })
  const [result, setResult] = useState(null)
  const [cityCtx, setCityCtx] = useState(null)
  const [cityCtxLoading, setCityCtxLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    if (!form.salary || !form.city || !form.living) return
    setLoading(true)
    setError(null)
    setCityCtx(null)
    setCityCtxLoading(false)

    try {
      const res = await axios.post('/api/salary/analyze', form)
      setResult(res.data)
    } catch (e) {
      setError('Could not connect to server. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  // Pie data from breakdown (expenses only)
  const pieData = result?.breakdown
    ?.filter(b => b.type === 'expense' && b.amount > 0)
    .map(b => ({ name: b.category, value: b.amount })) || []

  const foodPieData = cityCtx?.food_breakdown ? [
    { name: 'Home Cooked', value: cityCtx.food_breakdown.home_cooked },
    { name: 'Office Canteen', value: cityCtx.food_breakdown.office_canteen },
    { name: 'Zomato/Swiggy', value: cityCtx.food_breakdown.zomato_swiggy },
    { name: 'Eating Out', value: cityCtx.food_breakdown.eating_out_weekend },
  ] : []

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="p-6 lg:p-10 max-w-5xl mx-auto"
    >
      {/* Header */}
      <div className="mb-8">
        <div className="signal-badge bg-safe/10 text-safe border border-safe/20 mb-4">
          <IndianRupee size={10} /> MOD-01 · SALARY REALITY CHECK
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">Your salary, brutally honest.</h2>
        <p className="text-muted font-body">No "save 30%" generic advice. Real numbers for your actual city and life.</p>
      </div>

      {/* Input */}
      <div className="glass-card p-6 mb-8">
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">Monthly Salary (₹)</label>
            <div className="relative">
              <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input type="number" placeholder="40000" value={form.salary}
                onChange={e => setForm({ ...form, salary: e.target.value })}
                className="w-full bg-white border border-border rounded-xl pl-9 pr-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-safe/50 focus:ring-2 focus:ring-safe/20 transition-all" />
            </div>
          </div>
          <div>
            <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">City</label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <select value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                className="w-full bg-white border border-border rounded-xl pl-9 pr-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-safe/50 focus:ring-2 focus:ring-safe/20 appearance-none cursor-pointer">
                <option value="">Select city</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-mono text-muted mb-2 block tracking-widest uppercase">Living Situation</label>
            <div className="relative">
              <Home size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <select value={form.living} onChange={e => setForm({ ...form, living: e.target.value })}
                className="w-full bg-white border border-border rounded-xl pl-9 pr-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-safe/50 focus:ring-2 focus:ring-safe/20 appearance-none cursor-pointer">
                <option value="">Select situation</option>
                {LIVING.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={!form.salary || !form.city || !form.living || loading}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-safe text-white font-display font-700 rounded-xl hover:bg-safe/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md">
          {loading ? <><Loader size={15} className="animate-spin" /> Analyzing...</> : <>Run Reality Check <ChevronRight size={16} /></>}
        </button>
        {error && <div className="mt-4 flex items-center gap-2 text-danger text-sm font-mono"><AlertCircle size={14} />{error}</div>}
      </div>

      {result && (
        <div className="space-y-6">
          {/* Key numbers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Gross Salary', value: result.gross_salary, color: 'text-foreground' },
              { label: 'Take Home', value: result.take_home, color: 'text-safe' },
              { label: 'Total Expenses', value: result.total_expenses, color: 'text-warn' },
              { label: 'Actual Savings', value: result.savings, color: result.savings > 0 ? 'text-safe' : 'text-danger' },
            ].map(({ label, value, color }) => (
              <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
                <div className="text-xs font-mono text-muted mb-2">{label}</div>
                <div className={`font-display font-700 text-xl ${color}`}>₹{value?.toLocaleString('en-IN')}</div>
              </motion.div>
            ))}
          </div>

          {/* Savings rate */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-xs font-mono text-muted mb-1">SAVINGS RATE</div>
                <div className={`font-display font-800 text-3xl ${result.savings_rate > 15 ? 'text-safe' : result.savings_rate > 0 ? 'text-warn' : 'text-danger'}`}>
                  {result.savings_rate?.toFixed(1)}%
                </div>
              </div>
              <div className="text-right">
                {result.savings_rate > 15
                  ? <div className="text-safe text-sm flex items-center gap-1"><TrendingUp size={14} /> Healthy</div>
                  : result.savings_rate > 0
                  ? <div className="text-warn text-sm flex items-center gap-1"><AlertCircle size={14} /> Tight</div>
                  : <div className="text-danger text-sm flex items-center gap-1"><TrendingDown size={14} /> Deficit</div>}
                <div className="text-xs text-muted font-mono mt-1">Target: 20%+</div>
              </div>
            </div>
            <div className="w-full bg-border rounded-full h-2">
              <div className={`h-2 rounded-full transition-all duration-1000 ${result.savings_rate > 15 ? 'bg-safe' : result.savings_rate > 0 ? 'bg-warn' : 'bg-danger'}`}
                style={{ width: `${Math.max(0, Math.min(100, result.savings_rate))}%` }} />
            </div>
          </div>

          {/* Charts row */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Pie chart */}
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Where your money goes</div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-muted">{d.name}</span>
                    </div>
                    <span className="text-foreground">₹{d.value?.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bar chart */}
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Expense Breakdown</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={result.breakdown} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#6B6B7A', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                    {result.breakdown?.map((entry, i) => (
                      <Cell key={i} fill={entry.type === 'income' ? '#059669' : entry.type === 'savings' ? '#059669' : '#FF4D1C'} opacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Salary position meter — uses city context benchmarks if available */}
          <SalaryMeter gross={result.gross_salary} benchmarks={cityCtx?.salary_benchmarks || result.city_context} />

          {/* City context panel */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="text-xs font-mono text-muted tracking-widest uppercase flex items-center gap-2">
                <MapPin size={12} /> {form.city} — Local Intelligence
              </div>
              {cityCtxLoading && (
                <div className="flex items-center gap-1.5 text-xs font-mono text-primary">
                  <Loader size={11} className="animate-spin" /> AI analyzing...
                </div>
              )}
            </div>

            {cityCtxLoading && !cityCtx && (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-4 bg-border/50 rounded animate-pulse" />)}
              </div>
            )}

            {cityCtx && (
              <div className="space-y-6">
                {/* City vibe */}
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                  <p className="text-sm font-body text-foreground/80 leading-relaxed">{cityCtx.city_vibe}</p>
                </div>

                {/* Neighbourhood picks */}
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-muted mb-3 tracking-widest uppercase">
                    <Building2 size={12} /> Best Areas for First-Jobbers
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {cityCtx.neighbourhood_picks?.map((n, i) => (
                      <div key={i} className="p-3 bg-surface border border-border rounded-xl">
                        <div className="font-display font-700 text-sm text-foreground mb-1">{n.name}</div>
                        {n.rent_1bhk > 0 && <div className="text-xs font-mono text-safe mb-1">1BHK ~₹{n.rent_1bhk?.toLocaleString('en-IN')}/mo</div>}
                        <div className="text-xs font-body text-muted">{n.why}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Food breakdown pie + commute */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-muted mb-3 tracking-widest uppercase">
                      <Utensils size={12} /> Food Cost Breakdown
                    </div>
                    <ResponsiveContainer width="100%" height={160}>
                      <PieChart>
                        <Pie data={foodPieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
                          {foodPieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1 mt-1">
                      {foodPieData.map((d, i) => (
                        <div key={d.name} className="flex items-center justify-between text-xs font-mono">
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                            <span className="text-muted">{d.name}</span>
                          </div>
                          <span className="text-foreground">₹{d.value?.toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Commute */}
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-muted mb-2 tracking-widest uppercase">
                        <Navigation size={12} /> Commute Reality
                      </div>
                      <div className="p-3 bg-surface border border-border rounded-xl text-sm font-body text-foreground/80 leading-relaxed">
                        {cityCtx.commute_reality}
                      </div>
                    </div>

                    {/* Hidden costs */}
                    <div>
                      <div className="text-xs font-mono text-muted mb-2 tracking-widest uppercase">Hidden Costs</div>
                      <div className="space-y-2">
                        {cityCtx.hidden_costs?.map((h, i) => (
                          <div key={i} className="flex items-start justify-between gap-2 p-2 bg-warn/5 border border-warn/20 rounded-lg">
                            <div>
                              <div className="text-xs font-mono text-foreground">{h.item}</div>
                              <div className="text-[10px] font-body text-muted">{h.note}</div>
                            </div>
                            <div className="text-xs font-mono text-warn flex-shrink-0">₹{h.monthly?.toLocaleString('en-IN')}/mo</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pro tip */}
                <div className="flex gap-3 p-4 bg-safe/5 border border-safe/20 rounded-xl">
                  <Lightbulb size={14} className="text-safe flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-mono text-safe mb-1 tracking-widest uppercase">Local Tip</div>
                    <p className="text-sm font-body text-foreground/80">{cityCtx.one_tip}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* AI Insights */}
          {result.insights && (
            <div className="glass-card p-6">
              <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">Insights</div>
              <div className="space-y-3">
                {result.insights.map((insight, i) => (
                  <div key={i} className={`flex gap-3 p-3 rounded-xl ${insight.type === 'warning' ? 'bg-warn/5 border border-warn/20' : insight.type === 'danger' ? 'bg-danger/5 border border-danger/20' : 'bg-safe/5 border border-safe/20'}`}>
                    <AlertCircle size={14} className={`mt-0.5 flex-shrink-0 ${insight.type === 'warning' ? 'text-warn' : insight.type === 'danger' ? 'text-danger' : 'text-safe'}`} />
                    <div className="text-sm font-body text-foreground/80">{insight.message}</div>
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
