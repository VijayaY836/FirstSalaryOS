import { NavLink } from 'react-router-dom'
import { Shield, IndianRupee, Zap, AlertTriangle, BarChart3, Menu, X, Users, DoorOpen, Target, Activity, ShieldCheck, AlertOctagon, BookOpen } from 'lucide-react'
import { useState } from 'react'
import { motion } from 'framer-motion'

const navItems = [
  { path: '/', label: 'Dashboard', icon: BarChart3 },
  { path: '/salary', label: 'Salary Reality', icon: IndianRupee },
  { path: '/obligation-mapper', label: 'Obligation Mapper', icon: Users },
  { path: '/predator-radar', label: 'Predator Radar', icon: Shield },
  { path: '/cult-detector', label: 'Cult Detector', icon: Zap },
  { path: '/mlm-escape', label: 'MLM Escape Map', icon: DoorOpen },
  { path: '/lifestyle-inflation', label: 'Lifestyle Inflation', icon: Activity },
  { path: '/goal-simulator', label: 'Goal Simulator', icon: Target },
  { path: '/community-trust', label: 'Community Trust', icon: ShieldCheck },
  { path: '/crash-simulator', label: 'Crash Simulator', icon: AlertOctagon },
  { path: '/learn', label: "Beginner's Corner", icon: BookOpen },
]

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      <div className="mesh-container">
        <div className="mesh-blob bg-primary/10 w-[500px] h-[500px] top-0 left-0"></div>
        <div className="mesh-blob bg-safe/10 w-[600px] h-[600px] top-1/2 right-0 animation-delay-2000"></div>
        <div className="mesh-blob bg-purple-500/10 w-[400px] h-[400px] bottom-0 left-1/3 animation-delay-4000"></div>
      </div>
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-surface border-r border-border
        transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="FirstSalary OS" className="h-8 w-auto" />
          </div>
        </div>

        {/* Nav */}
        <nav className="p-4 space-y-1">
          <div className="text-xs font-mono text-muted px-3 py-2 tracking-widest uppercase">Modules</div>
          {navItems.map(({ path, label, icon: Icon }, index) => (
            <motion.div
              key={path}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 + 0.1, duration: 0.3 }}
            >
              <NavLink
                to={path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-body font-medium
                  transition-all duration-200
                  ${isActive
                    ? 'bg-white shadow-sm border border-primary/20 text-primary'
                    : 'text-muted hover:text-foreground hover:bg-white/50'
                  }
                `}
              >
                <Icon size={16} />
                {label}
              </NavLink>
            </motion.div>
          ))}
        </nav>

        {/* Bottom tag */}
        <div className="absolute bottom-6 left-0 right-0 px-4">
          <div className="glass-card p-3 text-center border-white">
            <div className="text-xs text-muted font-mono">Built for India's</div>
            <div className="text-xs font-display font-600 text-foreground">First-Jobbers</div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between p-4 border-b border-border bg-surface">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="FirstSalary OS" className="h-6 w-auto" />
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="text-muted hover:text-foreground">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        <main
          className="flex-1 overflow-auto"
          style={{ backgroundImage: 'url(/bg.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'local' }}
        >
          {children}
        </main>
      </div>
    </div>
  )
}