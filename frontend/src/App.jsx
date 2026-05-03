import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Layout from './components/Layout'
import ChatBot from './components/ChatBot'
import Dashboard from './pages/Dashboard'
import SalaryCheck from './pages/SalaryCheck'
import CultDetector from './pages/CultDetector'
import PredatorRadar from './pages/PredatorRadar'
import ObligationMapper from './pages/ObligationMapper'
import MLMEscape from './pages/MLMEscape'
import GoalSimulator from './pages/GoalSimulator'
import BeginnersCorner from './pages/BeginnersCorner'
import LifestyleInflation from './pages/LifestyleInflation'
import CommunityTrust from './pages/CommunityTrust'
import CrashSimulator from './pages/CrashSimulator'

export default function App() {
  const location = useLocation();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/salary" element={<SalaryCheck />} />
          <Route path="/cult-detector" element={<CultDetector />} />
          <Route path="/predator-radar" element={<PredatorRadar />} />
          <Route path="/obligation-mapper" element={<ObligationMapper />} />
          <Route path="/mlm-escape" element={<MLMEscape />} />
          <Route path="/goal-simulator" element={<GoalSimulator />} />
          <Route path="/lifestyle-inflation" element={<LifestyleInflation />} />
          <Route path="/community-trust" element={<CommunityTrust />} />
          <Route path="/crash-simulator" element={<CrashSimulator />} />
          <Route path="/learn" element={<BeginnersCorner />} />
        </Routes>
      </AnimatePresence>
      <ChatBot />
    </Layout>
  )
}