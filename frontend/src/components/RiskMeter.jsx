import React from 'react'

export default function RiskMeter({ score, label, showBreakdown, breakdown }) {
  const color = score >= 70 ? '#EF4444' : score >= 40 ? '#F59E0B' : '#22C55E'
  
  return (
    <div className="glass-card p-5">
      <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">{label}</div>
      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1 w-full bg-border/50 rounded-full h-3 overflow-hidden">
          <div 
            className="h-3 shadow-lg transition-all duration-1000 ease-out" 
            style={{ width: `${score}%`, backgroundColor: color }} 
          />
        </div>
        <div className="font-display font-800 text-2xl" style={{ color }}>
          {score}
        </div>
      </div>
      
      {showBreakdown && breakdown && (
        <div className="space-y-4 mt-6 border-t border-border pt-4">
          {breakdown.map((b, i) => {
            const bColor = b.score >= 70 ? '#EF4444' : b.score >= 40 ? '#F59E0B' : '#22C55E'
            return (
              <div key={i}>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted">{b.label}</span>
                  <span className="font-600" style={{ color: bColor }}>{b.score}/100</span>
                </div>
                <div className="w-full bg-border/30 rounded-full h-1.5 overflow-hidden">
                  <div className="h-1.5 transition-all" style={{ width: `${b.score}%`, backgroundColor: bColor }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
