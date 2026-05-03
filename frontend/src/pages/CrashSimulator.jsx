import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertOctagon, TrendingDown, Zap, ShieldAlert, Bomb, RefreshCw } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceDot, ReferenceLine } from 'recharts'
import { formatINR } from '../utils/calculations'
import axios from 'axios'

const SCENARIOS = [
  { id: '2008_CRISIS', name: '2008 Housing Crisis', desc: 'Slow, agonzing 55% bleed followed by structural recovery', color: '#EF4444' },
  { id: '2020_COVID', name: '2020 COVID Flash Crash', desc: 'Terrifying 38% immediate vertical drop, massive stimulus bounce', color: '#F97316' },
  { id: 'DOT_COM', name: '2000 Dot-Com Bubble', desc: 'Savage 78% nuke taking half a decade to recover', color: '#B91C1C' }
]

export default function Module9_CrashSimulator() {
  const [portfolio, setPortfolio] = useState(500000)
  const [sip, setSip] = useState(15000)
  const [scenarioId, setScenarioId] = useState('2008_CRISIS')
  
  const [status, setStatus] = useState('IDLE') // IDLE, LOCKDOWN, REVEAL
  const [result, setResult] = useState(null)

  const executeCrash = async () => {
    setStatus('LOCKDOWN')
    
    try {
      const { data } = await axios.post('/api/crash/simulate', {
        portfolio, sip, scenario: scenarioId
      })
      
      // Artificial delay to build psychological tension
      setTimeout(() => {
        setResult(data)
        setStatus('REVEAL')
      }, 3500)
      
    } catch (e) {
      console.error(e)
      setStatus('IDLE')
    }
  }

  const reset = () => {
    setStatus('IDLE')
    setResult(null)
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className={`min-h-full transition-colors duration-1000 ${status === 'LOCKDOWN' ? 'bg-danger/5' : ''}`}
    >
      <div className="p-6 lg:p-10 max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="mb-10 text-center max-w-3xl mx-auto flex flex-col items-center">
          <motion.div 
             animate={status === 'LOCKDOWN' ? { scale: [1, 1.1, 1], color: '#EF4444', borderColor: 'rgba(239, 68, 68, 0.5)' } : {}} 
             transition={{ repeat: status === 'LOCKDOWN' ? Infinity : 0, duration: 1 }}
             className="signal-badge bg-rose-500/10 text-rose-500 border border-rose-500/20 mb-6 transition-colors"
          >
            <AlertOctagon size={10} /> {status === 'LOCKDOWN' ? 'SYSTEM OVERRIDE ACTIVE' : 'MOD-09 · MARKET CRASH SIMULATOR'}
          </motion.div>
          <h2 className="font-display font-800 text-4xl lg:text-5xl text-foreground mb-4 leading-tight">
            Psychological Stress Test
          </h2>
          <p className="text-muted leading-relaxed">
            First-time investors panic because they have never felt a `-50%` blow. Lock in your portfolio, detonate a historical financial crisis, and algorithmically visualize the permanent destruction of panic-selling versus the geometric power of Diamond Hands.
          </p>
        </div>

        {/* Setup Phase */}
        <AnimatePresence mode="wait">
          {status === 'IDLE' && (
            <motion.div key="setup" initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} exit={{opacity:0, y:-20}} className="max-w-3xl mx-auto space-y-6">
              
              <div className="glass-card p-8 bg-surface">
                 <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <div className="text-xs font-mono text-muted mb-2 tracking-widest uppercase">Current Portfolio (₹)</div>
                      <input 
                         type="number"
                         className="w-full bg-white/50 border border-border rounded-xl px-4 py-3 text-foreground font-display font-700 text-xl focus:outline-none focus:border-rose-500/50 transition-all font-mono" 
                         value={portfolio} onChange={e => setPortfolio(Number(e.target.value))} 
                      />
                    </div>
                    <div>
                      <div className="text-xs font-mono text-muted mb-2 tracking-widest uppercase">Monthly SIP (₹)</div>
                      <input 
                         type="number"
                         className="w-full bg-white/50 border border-border rounded-xl px-4 py-3 text-foreground font-display font-700 text-xl focus:outline-none focus:border-rose-500/50 transition-all font-mono" 
                         value={sip} onChange={e => setSip(Number(e.target.value))} 
                      />
                    </div>
                 </div>
              </div>

              <div className="glass-card p-8">
                <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase border-b border-border/50 pb-3">Select Calamity</div>
                <div className="grid md:grid-cols-3 gap-4">
                  {SCENARIOS.map(s => (
                     <button 
                        key={s.id} 
                        onClick={() => setScenarioId(s.id)}
                        className={`text-left p-4 rounded-xl border transition-all ${scenarioId === s.id ? 'bg-danger/10 border-danger shadow-[0_0_20px_rgba(239,68,68,0.15)]' : 'bg-surface border-border hover:border-danger/40'}`}
                     >
                        <div className="font-display font-800 text-foreground mb-1">{s.name}</div>
                        <div className="text-xs font-body text-muted leading-relaxed">{s.desc}</div>
                     </button>
                  ))}
                </div>
              </div>

              <button 
                 className="w-full flex justify-center items-center gap-3 py-5 bg-danger text-white border border-danger/50 font-display font-800 text-xl rounded-2xl hover:bg-danger/90 transition-all shadow-lg hover:shadow-danger/30 group"
                 onClick={executeCrash}
              >
                 <Bomb size={24} className="group-hover:scale-110 transition-transform" /> INITIATE CRASH SEQUENCE
              </button>
            </motion.div>
          )}

          {/* Lockdown / Panic Phase */}
          {status === 'LOCKDOWN' && (
            <motion.div key="lockdown" initial={{opacity:0}} animate={{opacity:1}} className="max-w-2xl mx-auto flex flex-col items-center justify-center py-20 text-center">
               <motion.div animate={{ rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.5 }}>
                 <ShieldAlert size={80} className="text-danger mb-8" />
               </motion.div>
               <h3 className="font-display font-900 text-5xl text-danger mb-4 tracking-tight">MARKET COLLAPSE IMMINENT</h3>
               <p className="font-mono text-sm text-danger/80 uppercase tracking-widest mb-8">
                 Liquidating assets... Bleeding NAV... Extrapolating panic sell vectors...
               </p>
               <div className="w-full max-w-md h-2 bg-danger/20 rounded-full overflow-hidden">
                 <motion.div className="h-full bg-danger" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 3.5 }} />
               </div>
            </motion.div>
          )}

          {/* Reveal Phase */}
          {status === 'REVEAL' && result && (
             <motion.div key="reveal" initial={{opacity:0, y:50}} animate={{opacity:1, y:0}} className="space-y-6">
                
                {/* Scoreboard */}
                <div className="grid md:grid-cols-3 gap-6">
                   <div className="glass-card p-6 border-l-4 border-l-danger">
                      <div className="text-xs font-mono text-muted mb-2 tracking-widest uppercase">The Floor (Drawdown)</div>
                      <div className="font-display font-900 text-4xl text-danger">-{result.max_drawdown_pct}%</div>
                      <div className="text-sm text-muted mt-2">Agonizing drop before recovery</div>
                   </div>
                   <div className="glass-card p-6 border-l-4 border-l-safe">
                      <div className="text-xs font-mono text-muted mb-2 tracking-widest uppercase">Diamond Hands Result</div>
                      <div className="font-display font-900 text-4xl text-safe">{formatINR(result.final_hold)}</div>
                      <div className="text-sm text-muted mt-2">DCA'd into the abyss & held</div>
                   </div>
                   <div className="glass-card p-6 border-l-4 border-l-warn">
                      <div className="text-xs font-mono text-muted mb-2 tracking-widest uppercase">Paper Hands Result</div>
                      <div className="font-display font-900 text-4xl text-warn">{formatINR(result.final_panic)}</div>
                      <div className="text-sm text-muted mt-2">Panic sold at bottom, hid in FD</div>
                   </div>
                </div>

                {/* Massive Chart */}
                <div className="glass-card p-6 md:p-8">
                   <div className="flex justify-between items-end mb-6">
                      <div>
                        <div className="font-display font-800 text-2xl text-foreground">5-Year Psychological Timeline</div>
                        <div className="font-body text-sm text-muted">Notice how the panic-seller completely misses the parabolic wealth creation arc.</div>
                      </div>
                      <div className="hidden sm:flex gap-4 font-mono text-xs">
                         <div className="flex items-center gap-2 text-safe"><div className="w-3 h-3 bg-safe rounded-sm" /> Hold & DCA</div>
                         <div className="flex items-center gap-2 text-warn"><div className="w-3 h-3 bg-warn rounded-sm" /> Panic Sell</div>
                      </div>
                   </div>

                   <div className="w-full h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={result.timeline} margin={{ top: 20, right: 0, left: 10, bottom: 0 }}>
                           <defs>
                             <linearGradient id="colorHold" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                               <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                             </linearGradient>
                             <linearGradient id="colorPanic" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3}/>
                               <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                             </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                           <XAxis dataKey="label" tick={{ fill: '#6B6B7A', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} minTickGap={20} />
                           <YAxis tick={{ fill: '#6B6B7A', fontSize: 11, fontFamily: 'JetBrains Mono' }} tickFormatter={v => `₹${(v/100000).toFixed(1)}L`} axisLine={false} tickLine={false} domain={['dataMin - 100000', 'dataMax + 100000']} />
                           <Tooltip 
                              contentStyle={{ background: '#11111A', border: '1px solid #232338', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }} 
                              itemStyle={{ fontFamily: 'JetBrains Mono', fontSize: '13px' }}
                              labelStyle={{ color: '#808092', marginBottom: '8px', fontSize: '11px', textTransform: 'uppercase', tracking: 'widest' }}
                              formatter={(value, name) => [formatINR(value), name === 'holdValue' ? 'Hold & Buy Dip' : 'Panic Sell & FD']}
                           />
                           <Area type="monotone" dataKey="holdValue" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorHold)" activeDot={{ r: 6, fill: '#10B981', stroke: '#fff', strokeWidth: 2 }} />
                           <Area type="monotone" dataKey="panicValue" stroke="#F59E0B" strokeWidth={3} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorPanic)" />
                         </AreaChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                {/* Verdict Block */}
                <div className="glass-card p-8 bg-blue-500/5 border border-blue-500/20 text-center max-w-4xl mx-auto">
                   <div className="font-mono text-xs text-blue-400 mb-2 uppercase tracking-widest">Opportunity Loss Detected</div>
                   <div className="font-display font-900 text-3xl lg:text-5xl text-foreground mb-4">
                      {formatINR(result.opportunity_loss)}
                   </div>
                   <p className="text-muted leading-relaxed font-body max-w-2xl mx-auto">
                      By letting fear control your hands and locking in a loss at the absolute bottom, you forfeited massive unit accumulation. The math proves it: the fastest wealth is generated by buying the asset while everyone else is screaming on TV.
                   </p>
                   <button onClick={reset} className="mt-8 px-6 py-2 border border-blue-500/30 text-blue-400 font-mono text-sm rounded-full hover:bg-blue-500/10 transition-all flex items-center gap-2 mx-auto">
                      <RefreshCw size={14} /> Run Another Scenario
                   </button>
                </div>

             </motion.div>
          )}
        </AnimatePresence>
        
      </div>
    </motion.div>
  )
}
