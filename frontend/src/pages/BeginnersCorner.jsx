import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, ChevronRight, CheckCircle, RotateCcw, Lightbulb, TrendingUp, Shield, Landmark } from 'lucide-react'

// ─── Quiz ────────────────────────────────────────────────────────────────────
const QUIZ = [
  {
    q: "What does SIP stand for?",
    options: ["Systematic Investment Plan", "Savings Interest Plan", "Stock Index Portfolio", "I don't know"],
    correct: 0,
  },
  {
    q: "What is an expense ratio in a mutual fund?",
    options: ["The fund's annual return", "Annual fee charged by the fund as % of assets", "The ratio of equity to debt", "I don't know"],
    correct: 1,
  },
  {
    q: "What does CAGR mean?",
    options: ["Current Annual Growth Rate", "Compound Annual Growth Rate", "Capital Asset Growth Ratio", "I don't know"],
    correct: 1,
  },
  {
    q: "What is a term insurance plan?",
    options: ["Insurance + investment combined", "Pure life cover with no maturity benefit", "A fixed deposit with insurance", "I don't know"],
    correct: 1,
  },
  {
    q: "What is the 50-30-20 rule?",
    options: [
      "50% needs, 30% wants, 20% savings",
      "50% equity, 30% debt, 20% gold",
      "50% tax, 30% rent, 20% food",
      "I don't know",
    ],
    correct: 0,
  },
  {
    q: "What does SEBI stand for?",
    options: ["Securities and Exchange Board of India", "Stock Exchange Bureau of India", "Savings and Equity Board of India", "I don't know"],
    correct: 0,
  },
  {
    q: "What is an index fund?",
    options: [
      "A fund managed by an expert to beat the market",
      "A fund that tracks a market index like NIFTY 50",
      "A government savings scheme",
      "I don't know",
    ],
    correct: 1,
  },
]

// ─── Domains ─────────────────────────────────────────────────────────────────
const DOMAINS = {
  investing: {
    label: "Investing",
    icon: TrendingUp,
    color: "text-safe",
    bg: "bg-safe/10",
    border: "border-safe/20",
    keywords: [
      { term: "SIP", def: "Systematic Investment Plan — invest a fixed amount monthly into a mutual fund automatically." },
      { term: "CAGR", def: "Compound Annual Growth Rate — the rate at which an investment grows year-over-year." },
      { term: "NAV", def: "Net Asset Value — price of one unit of a mutual fund." },
      { term: "Expense Ratio", def: "Annual fee a mutual fund charges, expressed as % of your investment." },
      { term: "Index Fund", def: "A fund that passively tracks a market index (e.g. NIFTY 50). Low cost, no fund manager." },
      { term: "ELSS", def: "Equity Linked Savings Scheme — tax-saving mutual fund with 3-year lock-in under Section 80C." },
      { term: "Diversification", def: "Spreading investments across asset classes to reduce risk." },
      { term: "Rebalancing", def: "Adjusting your portfolio periodically to maintain your target asset allocation." },
      { term: "Compounding", def: "Earning returns on your returns — the longer you stay invested, the more powerful this becomes." },
      { term: "Liquidity", def: "How quickly you can convert an investment to cash without significant loss." },
    ],
  },
  protection: {
    label: "Financial Protection",
    icon: Shield,
    color: "text-warn",
    bg: "bg-warn/10",
    border: "border-warn/20",
    keywords: [
      { term: "Term Insurance", def: "Pure life cover. You pay a premium; your family gets a lump sum if you die. No maturity benefit." },
      { term: "ULIP", def: "Unit Linked Insurance Plan — combines insurance and investment. Usually high charges, avoid for first-jobbers." },
      { term: "IRR", def: "Internal Rate of Return — the actual return on an investment after all charges. Always ask for this." },
      { term: "Sum Assured", def: "The guaranteed amount your nominee receives on death in an insurance policy." },
      { term: "Surrender Value", def: "Amount you get if you exit an insurance policy before maturity. Usually much less than premiums paid." },
      { term: "IRDAI", def: "Insurance Regulatory and Development Authority of India — regulates all insurance companies." },
      { term: "Claim Settlement Ratio", def: "% of claims an insurer settles. Higher is better. Check before buying." },
      { term: "Endowment Plan", def: "Insurance + savings combo. Low returns (~4-5% IRR). Generally not recommended." },
      { term: "Critical Illness Rider", def: "Add-on to insurance that pays a lump sum on diagnosis of serious illness." },
      { term: "Premium", def: "The amount you pay periodically to keep an insurance policy active." },
    ],
  },
  tax: {
    label: "Tax & Savings",
    icon: Landmark,
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/20",
    keywords: [
      { term: "Section 80C", def: "Tax deduction up to ₹1.5L/year on investments like ELSS, PPF, EPF, life insurance premiums." },
      { term: "PPF", def: "Public Provident Fund — government-backed, 15-year lock-in, ~7.1% tax-free returns." },
      { term: "EPF", def: "Employee Provident Fund — mandatory retirement savings deducted from salary. Employer also contributes." },
      { term: "New Tax Regime", def: "Lower tax rates but no deductions. Better for those with few investments." },
      { term: "Old Tax Regime", def: "Higher rates but allows deductions (80C, HRA, etc.). Better if you invest heavily." },
      { term: "TDS", def: "Tax Deducted at Source — tax deducted by employer/bank before paying you." },
      { term: "HRA", def: "House Rent Allowance — part of salary that can be claimed as tax-exempt if you pay rent." },
      { term: "Standard Deduction", def: "Flat ₹50,000 deduction from salary income available to all salaried employees." },
      { term: "Capital Gains Tax", def: "Tax on profit from selling investments. Short-term (< 1 year equity) = 15%, Long-term = 10% above ₹1L." },
      { term: "Form 16", def: "Certificate from employer showing your salary and TDS deducted. Needed for filing ITR." },
    ],
  },
}

// ─── Roadmaps — 3 domains × 3 levels ─────────────────────────────────────────
const ROADMAPS = {
  beginner: {
    label: "Beginner",
    color: "text-safe",
    investing: [
      { week: "Week 1", title: "What is investing and why it beats saving", detail: "Money in a savings account loses value to inflation (~6% in India). Investing means putting money to work so it grows faster than inflation. Understand the difference between saving (preserving) and investing (growing)." },
      { week: "Week 2", title: "The magic of compounding", detail: "₹5,000/month at 12% CAGR for 20 years = ₹49 lakhs. The same amount in FD at 6% = ₹23 lakhs. Compounding means your returns earn returns. Time in market > timing the market." },
      { week: "Week 3", title: "What is a mutual fund?", detail: "A mutual fund pools money from thousands of investors and invests in stocks/bonds. You buy 'units'. A fund manager (or index) decides what to buy. You don't need to pick stocks yourself." },
      { week: "Week 4", title: "Index funds vs actively managed funds", detail: "Index funds track NIFTY 50 — they buy all 50 stocks in the same proportion. No fund manager. Expense ratio ~0.1%. Actively managed funds try to beat the index but 80% fail over 10 years. Start with index." },
      { week: "Month 2", title: "Start your first SIP", detail: "Open Zerodha Coin or Groww. Search 'NIFTY 50 Index Fund Direct'. Start ₹500/month SIP. Set auto-debit on salary day. Don't check it daily — check quarterly." },
      { week: "Month 3+", title: "Understand risk and asset classes", detail: "Equity (stocks) = high risk, high return over long term. Debt (bonds, FD) = low risk, low return. Gold = hedge against inflation. Your age and goals determine the mix." },
    ],
    protection: [
      { week: "Week 1", title: "Why insurance is not investment", detail: "Insurance exists to replace lost income, not to grow wealth. Mixing them (ULIP, endowment) gives you bad insurance AND bad returns. Keep them separate — always." },
      { week: "Week 2", title: "What is term insurance?", detail: "You pay ₹8,000–12,000/year. If you die, your family gets ₹1 crore. If you survive, you get nothing. That's the point — it's pure protection, not savings. It's the only life insurance a first-jobber needs." },
      { week: "Week 3", title: "How much life cover do you need?", detail: "Rule of thumb: 10–15× your annual income. If you earn ₹6L/year, get ₹60L–₹90L cover minimum. If you have dependents or loans, go higher. Buy online — 30–40% cheaper than agent." },
      { week: "Week 4", title: "Health insurance basics", detail: "Your employer's group health cover disappears when you leave the job. Get a personal health plan of ₹5–10 lakh. Check claim settlement ratio (>95% is good). Read exclusions — pre-existing conditions, waiting periods." },
      { week: "Month 2", title: "What to avoid: ULIPs and endowment plans", detail: "ULIP Year 1 charges can eat 15–20% of your premium. Endowment plans return 4–5% IRR — less than inflation. If an agent pitches 'insurance + investment', walk away. Buy term + index fund instead." },
      { week: "Month 3+", title: "Emergency fund before insurance", detail: "Before buying any insurance, build 3 months of expenses in a liquid fund. Insurance covers catastrophic events. Emergency fund covers job loss, medical bills, car repair. Both are essential, in that order." },
    ],
    tax: [
      { week: "Week 1", title: "How income tax works in India", detail: "India uses a slab system — you pay different rates on different portions of income. Under the new regime: 0% up to ₹3L, 5% from ₹3–6L, 10% from ₹6–9L, etc. You don't pay the highest rate on your entire income." },
      { week: "Week 2", title: "New regime vs old regime — which to choose?", detail: "New regime: lower rates, no deductions. Old regime: higher rates but allows 80C, HRA, etc. If you invest ₹1.5L in 80C + pay rent, old regime often saves more. If you invest nothing, new regime is better." },
      { week: "Week 3", title: "What is Section 80C?", detail: "You can reduce your taxable income by up to ₹1.5L by investing in ELSS, PPF, EPF, or paying life insurance premiums. At 20% tax bracket, this saves ₹30,000 in tax. ELSS is the best 80C option — market-linked, 3-year lock-in." },
      { week: "Week 4", title: "Understanding your salary slip", detail: "Basic salary, HRA, special allowance, PF deduction, TDS — know what each means. HRA can be claimed as tax-exempt if you pay rent. PF is forced savings at 8.15% interest. TDS is advance tax deducted by employer." },
      { week: "Month 2", title: "How to file ITR (Income Tax Return)", detail: "File by July 31 every year. Use the pre-filled ITR-1 on incometax.gov.in. Verify Form 26AS (tax credit statement) matches your Form 16. Filing is mandatory if income > ₹2.5L. Takes 15 minutes once you know how." },
      { week: "Month 3+", title: "PF and its tax benefits", detail: "Your EPF contribution (12% of basic) is tax-free under 80C. Employer's contribution is also tax-free. Interest earned is tax-free up to ₹2.5L/year contribution. Don't withdraw PF when switching jobs — let it compound." },
    ],
  },
  intermediate: {
    label: "Intermediate",
    color: "text-warn",
    investing: [
      { week: "Month 1", title: "Build a 3-fund portfolio", detail: "NIFTY 50 index (large cap, 50%) + NIFTY Next 50 (mid cap, 30%) + Short Duration Debt Fund (20%). This covers 100 companies, balances growth and stability, and needs rebalancing only once a year." },
      { week: "Month 1–2", title: "Direct vs regular mutual funds", detail: "Regular funds pay a commission to distributors — 0.5–1% extra expense ratio. Direct funds cut out the middleman. Same fund, lower cost. Over 20 years, 1% difference = 20–25% more corpus. Always buy direct." },
      { week: "Month 2", title: "Understanding CAGR vs absolute returns", detail: "A fund that 'doubled in 5 years' = 14.9% CAGR. A fund that 'gave 50% returns' in 1 year might have given -30% the next. Always compare funds on 5-year and 10-year CAGR, not point-to-point returns." },
      { week: "Month 2–3", title: "Asset allocation by age and goal", detail: "Rule of thumb: equity % = 100 − age. At 25, 75% equity. But goal timeline matters more — money needed in 2 years should be in debt, money for retirement in 30 years should be mostly equity." },
      { week: "Month 3–4", title: "Step-up SIP strategy", detail: "Increase your SIP by 10% every year (or every salary hike). ₹5,000/month growing 10% annually for 20 years = ₹1.2 crore vs ₹49L flat. This single habit is worth more than any stock pick." },
      { week: "Month 5+", title: "Rebalancing and when to exit", detail: "Rebalance annually — if equity grew to 85% of portfolio, sell some and buy debt to restore 75/25. Exit when your goal is 1–2 years away, not when markets fall. Systematic Withdrawal Plan (SWP) for goal-based exits." },
    ],
    protection: [
      { week: "Month 1", title: "Audit your existing insurance", detail: "List every policy you have. Calculate the IRR of each endowment/ULIP using an online calculator. If IRR < 6%, surrender it (after checking surrender charges). Replace with term + index fund." },
      { week: "Month 1–2", title: "How to calculate the right term cover", detail: "Human Life Value method: present value of all future income you'd earn. Income replacement method: 10–15× annual income. Liability method: all loans + dependents' needs. Take the highest of the three." },
      { week: "Month 2", title: "Riders — what's worth adding?", detail: "Critical illness rider: pays lump sum on diagnosis of cancer, heart attack, etc. Accidental death benefit: extra payout on accidental death. Waiver of premium: premiums waived if you become disabled. These are worth it. Return of premium is not." },
      { week: "Month 2–3", title: "Super top-up health insurance", detail: "Base health plan covers ₹5L. Super top-up kicks in after a deductible (e.g. ₹5L). Covers ₹20–50L at very low premium. Best value for money in health insurance. Get base plan + super top-up, not a single large plan." },
      { week: "Month 3–4", title: "Disability insurance — the forgotten cover", detail: "Your ability to earn is your biggest asset. Disability insurance replaces income if you can't work due to illness or injury. Rarely sold in India but critical. Check if your employer provides group disability cover." },
      { week: "Month 5+", title: "Review insurance annually", detail: "Life events that require insurance review: marriage, child, home loan, salary hike, job change. Increase term cover when you take a large loan. Add family floater health plan when you have dependents." },
    ],
    tax: [
      { week: "Month 1", title: "Max out 80C intelligently", detail: "EPF already counts toward 80C. Check how much is left. Fill the gap with ELSS (not LIC). ELSS has 3-year lock-in, market-linked returns, and the same tax benefit. Don't buy insurance just for 80C." },
      { week: "Month 1–2", title: "NPS for additional tax saving", detail: "Section 80CCD(1B) gives ₹50,000 additional deduction beyond 80C limit — only for NPS. At 30% bracket, this saves ₹15,000 extra. NPS has a 60% lump sum + 40% annuity structure at retirement. Good for long-term." },
      { week: "Month 2", title: "HRA calculation and claiming", detail: "HRA exemption = minimum of: actual HRA received, 50% of basic (metro) or 40% (non-metro), actual rent paid minus 10% of basic. Keep rent receipts. If rent > ₹1L/year, landlord's PAN is required." },
      { week: "Month 2–3", title: "Capital gains tax planning", detail: "LTCG on equity > ₹1L taxed at 10%. STCG at 15%. Harvest gains up to ₹1L every March — sell and rebuy to reset cost basis tax-free. Book losses before March 31 to offset gains. Don't let tax tail wag the investment dog." },
      { week: "Month 3–4", title: "Home loan tax benefits", detail: "Principal repayment: ₹1.5L under 80C. Interest: ₹2L deduction under Section 24(b) for self-occupied property. Under construction: interest deduction starts only after possession. Pre-EMI interest can be claimed in 5 equal installments." },
      { week: "Month 5+", title: "Advance tax and avoiding penalties", detail: "If tax liability > ₹10,000 after TDS, pay advance tax in 4 installments (June, Sept, Dec, March). Missing installments attracts 1% monthly interest. Freelancers and those with rental income must track this carefully." },
    ],
  },
  advanced: {
    label: "Advanced",
    color: "text-primary",
    investing: [
      { week: "Month 1", title: "Factor investing and smart beta", detail: "Beyond index funds: momentum (stocks with recent price strength), quality (high ROE, low debt), value (low P/E), low volatility. Factor funds/ETFs give systematic exposure. Combine 2–3 factors for diversification." },
      { week: "Month 1–2", title: "Goal-based portfolio construction", detail: "Separate mental accounts for each goal. Emergency fund (liquid), house down payment (3 years, debt-heavy), child education (10 years, balanced), retirement (30 years, equity-heavy). Different time horizons demand different allocations." },
      { week: "Month 2", title: "International diversification", detail: "Indian market = 3% of global market cap. US tech, European pharma, emerging markets — all uncorrelated to NIFTY. Invest via Motilal Oswal NASDAQ 100 ETF or international fund of funds. Cap at 20% of equity portfolio." },
      { week: "Month 2–3", title: "Debt instruments beyond FD", detail: "G-Secs (sovereign, zero credit risk), corporate bonds (higher yield, credit risk), liquid funds (better than savings account), arbitrage funds (equity taxation, debt-like returns). Each has a specific use case." },
      { week: "Month 3–4", title: "Tax-loss harvesting systematically", detail: "Every March, review unrealized losses. Book them to offset capital gains. Immediately reinvest in a similar (not identical) fund to maintain market exposure. Over 20 years, this can add 0.5–1% to net returns." },
      { week: "Month 5+", title: "Estate planning and nomination", detail: "Write a will — without one, assets go through intestate succession (slow, expensive). Nominate correctly in all accounts (nominee ≠ legal heir in most cases). Consider a trust for large assets. Review every 5 years." },
    ],
    protection: [
      { week: "Month 1", title: "Comprehensive insurance audit", detail: "Map all policies: term, health, vehicle, home. Check for gaps (disability, critical illness) and overlaps (duplicate health covers). Calculate total premium as % of income — should be 3–5%, not more." },
      { week: "Month 1–2", title: "Business/professional liability insurance", detail: "If you're a freelancer, consultant, or business owner: professional indemnity insurance covers claims from clients for errors. Directors & Officers (D&O) insurance for startup founders. Often overlooked until it's too late." },
      { week: "Month 2", title: "Keyman insurance for business owners", detail: "If your business depends on a key person (you or a partner), keyman insurance pays the business if that person dies or is disabled. Premium is a business expense. Critical for partnerships and small businesses." },
      { week: "Month 2–3", title: "Optimizing health insurance structure", detail: "Base floater (₹5L) + super top-up (₹20L deductible ₹5L) + critical illness (₹25L lump sum) = ₹50L effective cover at 40% of the cost of a single ₹50L plan. Structure matters more than the total sum insured." },
      { week: "Month 3–4", title: "Insurance in estate planning", detail: "Life insurance proceeds go directly to nominee, bypassing probate. Use this for estate planning — ensure nomination is updated. Consider irrevocable trust as nominee for large policies to protect from creditors." },
      { week: "Month 5+", title: "Annual insurance review framework", detail: "Every April: check if cover is still adequate (income grew? new loans? new dependents?). Compare premiums — portability is allowed in health insurance. Check claim settlement ratio trends. Cancel redundant policies." },
    ],
    tax: [
      { week: "Month 1", title: "Salary restructuring for tax efficiency", detail: "Negotiate with HR to restructure CTC: increase HRA, add meal vouchers (₹2,200/month tax-free), LTA (2 journeys in 4 years tax-free), phone/internet reimbursement. Same CTC, lower tax. Saves ₹20,000–50,000/year." },
      { week: "Month 1–2", title: "Presumptive taxation for freelancers", detail: "Section 44ADA: if professional income < ₹50L, declare 50% as profit without maintaining books. Pay tax only on 50% of gross receipts. Saves accounting costs and simplifies compliance. File ITR-4." },
      { week: "Month 2", title: "Indexation benefit on debt funds", detail: "Debt fund gains held > 3 years qualify for LTCG with indexation — adjusts cost for inflation, reducing taxable gain. At 20% tax with indexation vs 30% slab rate without, the saving is significant for high earners." },
      { week: "Month 2–3", title: "Gifts and family tax planning", detail: "Gifts to spouse are clubbed with your income (anti-avoidance). Gifts to adult children are not clubbed — income from gifted amount is taxed in child's hands. HUF (Hindu Undivided Family) can be used for additional tax slab." },
      { week: "Month 3–4", title: "ESOP taxation — the hidden trap", detail: "ESOPs are taxed twice: as perquisite at exercise (income tax on FMV − exercise price) and as capital gains at sale. Plan exercise timing to minimize tax. Hold > 1 year after exercise for LTCG treatment. Model the tax before exercising." },
      { week: "Month 5+", title: "Advance tax, TDS reconciliation, and ITR audit", detail: "Reconcile Form 26AS, AIS, and TIS before filing. Claim all TDS credits. If advance tax was underpaid, pay before March 31. For income > ₹50L, ITR requires Schedule AL (assets and liabilities). Consider a CA for complex situations." },
    ],
  },
}

function getLevel(score) {
  if (score <= 2) return 'beginner'
  if (score <= 5) return 'intermediate'
  return 'advanced'
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function BeginnersCorner() {
  const [phase, setPhase] = useState('intro') // intro | quiz | results
  const [qIdx, setQIdx] = useState(0)
  const [answers, setAnswers] = useState([])
  const [activeDomain, setActiveDomain] = useState('investing')
  const [expandedKeyword, setExpandedKeyword] = useState(null)

  const score = answers.filter((a, i) => a === QUIZ[i].correct).length
  const level = getLevel(score)
  const roadmap = ROADMAPS[level]

  const handleAnswer = (idx) => {
    const next = [...answers, idx]
    setAnswers(next)
    if (qIdx + 1 < QUIZ.length) {
      setQIdx(qIdx + 1)
    } else {
      setPhase('results')
    }
  }

  const reset = () => {
    setPhase('intro')
    setQIdx(0)
    setAnswers([])
  }

  const domain = DOMAINS[activeDomain]
  const DomainIcon = domain.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="p-6 lg:p-10 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="mb-8">
        <div className="signal-badge bg-primary/10 text-primary border border-primary/20 mb-4">
          <BookOpen size={10} /> BEGINNER'S CORNER
        </div>
        <h2 className="font-display font-800 text-3xl lg:text-4xl text-foreground mb-2">Learn Finance. Actually.</h2>
        <p className="text-muted font-body">Take a quick quiz, get your proficiency level, and follow a personalized roadmap. No jargon, no fluff.</p>
      </div>

      {/* ── INTRO ── */}
      {phase === 'intro' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="glass-card p-6">
            <div className="text-xs font-mono text-muted mb-4 tracking-widest uppercase">What you'll get</div>
            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              {Object.values(DOMAINS).map(d => {
                const Icon = d.icon
                return (
                  <div key={d.label} className={`p-4 rounded-xl border ${d.bg} ${d.border}`}>
                    <Icon size={16} className={`${d.color} mb-2`} />
                    <div className={`font-display font-700 text-sm ${d.color}`}>{d.label}</div>
                    <div className="text-xs text-muted mt-1">{d.keywords.length} key terms + roadmap</div>
                  </div>
                )
              })}
            </div>
            <button onClick={() => setPhase('quiz')}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-display font-700 rounded-xl hover:bg-primary/90 transition-all shadow-md">
              Take the Proficiency Quiz <ChevronRight size={16} />
            </button>
          </div>
        </motion.div>
      )}

      {/* ── QUIZ ── */}
      {phase === 'quiz' && (
        <AnimatePresence mode="wait">
          <motion.div key={qIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="text-xs font-mono text-muted">Question {qIdx + 1} of {QUIZ.length}</div>
                <div className="w-32 bg-border rounded-full h-1.5">
                  <div className="h-1.5 rounded-full bg-primary transition-all" style={{ width: `${((qIdx) / QUIZ.length) * 100}%` }} />
                </div>
              </div>
              <h3 className="font-display font-700 text-xl text-foreground mb-6">{QUIZ[qIdx].q}</h3>
              <div className="space-y-3">
                {QUIZ[qIdx].options.map((opt, i) => (
                  <button key={i} onClick={() => handleAnswer(i)}
                    className="w-full text-left px-4 py-3 rounded-xl border border-border bg-white hover:border-primary/40 hover:bg-primary/5 text-sm font-body text-foreground transition-all">
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* ── RESULTS ── */}
      {phase === 'results' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Score card */}
          <div className="glass-card p-6 flex items-center justify-between">
            <div>
              <div className="text-xs font-mono text-muted mb-1 tracking-widest uppercase">Your Level</div>
              <div className={`font-display font-800 text-3xl ${roadmap.color}`}>{roadmap.label}</div>
              <div className="text-sm text-muted mt-1">{score}/{QUIZ.length} correct</div>
            </div>
            <button onClick={reset} className="flex items-center gap-1.5 text-xs font-mono text-muted hover:text-foreground border border-border px-3 py-2 rounded-lg transition-colors">
              <RotateCcw size={12} /> Retake
            </button>
          </div>

          {/* Domain tabs */}
          <div>
            <div className="text-xs font-mono text-muted mb-3 tracking-widest uppercase">Choose a Learning Path</div>
            <div className="flex gap-2 mb-4">
              {Object.entries(DOMAINS).map(([key, d]) => {
                const Icon = d.icon
                return (
                  <button key={key} onClick={() => setActiveDomain(key)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono border transition-all ${activeDomain === key ? `${d.bg} ${d.border} ${d.color}` : 'border-border text-muted hover:text-foreground bg-white'}`}>
                    <Icon size={12} /> {d.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Roadmap for selected domain */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <DomainIcon size={14} className={domain.color} />
              <div className="text-xs font-mono text-muted tracking-widest uppercase">{domain.label} Roadmap — {roadmap.label} Level</div>
            </div>
            <div className="space-y-4">
              {roadmap[activeDomain].map((step, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex gap-4 items-start">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-mono font-700 ${roadmap.color}`}
                    style={{ backgroundColor: 'transparent', border: '1.5px currentColor solid' }}>
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-mono text-muted">{step.week}</span>
                    </div>
                    <div className="font-display font-700 text-sm text-foreground">{step.title}</div>
                    <div className="text-xs font-body text-muted leading-relaxed mt-0.5">{step.detail}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Keywords for selected domain */}
          <div className="glass-card p-4">
            <div className="text-xs font-mono text-muted mb-3 tracking-widest uppercase">{domain.label} — Key Terms</div>
            <div className="grid sm:grid-cols-2 gap-2">
              {domain.keywords.map((kw, i) => (
                <button key={i} onClick={() => setExpandedKeyword(expandedKeyword === i ? null : i)}
                  className={`text-left p-3 rounded-xl border transition-all ${expandedKeyword === i ? `${domain.bg} ${domain.border}` : 'border-border bg-white hover:border-primary/20'}`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-mono font-700 text-sm ${expandedKeyword === i ? domain.color : 'text-foreground'}`}>{kw.term}</span>
                    <ChevronRight size={12} className={`text-muted transition-transform ${expandedKeyword === i ? 'rotate-90' : ''}`} />
                  </div>
                  <AnimatePresence>
                    {expandedKeyword === i && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        className="text-xs font-body text-muted leading-relaxed mt-2 overflow-hidden">
                        {kw.def}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              ))}
            </div>
          </div>

          {/* Tip */}
          <div className="flex gap-3 p-4 bg-safe/5 border border-safe/20 rounded-xl">
            <Lightbulb size={14} className="text-safe flex-shrink-0 mt-0.5" />
            <p className="text-xs font-body text-muted leading-relaxed">
              <span className="text-foreground font-600">Remember:</span> Financial literacy is not about memorizing terms. It's about making one good decision at a time. Start with the first step in your roadmap this week.
            </p>
          </div>
        </motion.div>
      )}

      {/* Keywords always visible on intro */}
      {phase === 'intro' && (
        <div className="mt-6 space-y-4">
          <div className="text-xs font-mono text-muted tracking-widest uppercase">Browse Key Terms</div>
          <div className="flex gap-2 mb-4">
            {Object.entries(DOMAINS).map(([key, d]) => {
              const Icon = d.icon
              return (
                <button key={key} onClick={() => { setActiveDomain(key); setExpandedKeyword(null) }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono border transition-all ${activeDomain === key ? `${d.bg} ${d.border} ${d.color}` : 'border-border text-muted hover:text-foreground bg-white'}`}>
                  <Icon size={12} /> {d.label}
                </button>
              )
            })}
          </div>
          <div className="glass-card p-4">
            <div className="grid sm:grid-cols-2 gap-2">
              {domain.keywords.map((kw, i) => (
                <button key={i} onClick={() => setExpandedKeyword(expandedKeyword === i ? null : i)}
                  className={`text-left p-3 rounded-xl border transition-all ${expandedKeyword === i ? `${domain.bg} ${domain.border}` : 'border-border bg-white hover:border-primary/20'}`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-mono font-700 text-sm ${expandedKeyword === i ? domain.color : 'text-foreground'}`}>{kw.term}</span>
                    <ChevronRight size={12} className={`text-muted transition-transform ${expandedKeyword === i ? 'rotate-90' : ''}`} />
                  </div>
                  <AnimatePresence>
                    {expandedKeyword === i && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        className="text-xs font-body text-muted leading-relaxed mt-2 overflow-hidden">
                        {kw.def}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}
