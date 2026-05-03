import { useState } from 'react'
import { ThumbsUp, ThumbsDown, CheckCircle, Loader } from 'lucide-react'
import axios from 'axios'

/**
 * FeedbackBar — shown after a result.
 * Props:
 *   endpoint: '/api/cult/feedback' | '/api/predator/feedback'
 *   textKey: 'text' | 'pitch_text'  (field name the backend expects)
 *   text: the analyzed text
 *   modelScore: the score the model gave (0-100)
 */
export default function FeedbackBar({ endpoint, textKey, text, modelScore }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(modelScore)
  const [status, setStatus] = useState('idle') // idle | loading | done

  const submit = async (score) => {
    setStatus('loading')
    try {
      await axios.post(endpoint, { [textKey]: text, correct_score: score })
      setStatus('done')
    } catch {
      setStatus('idle')
    }
  }

  if (status === 'done') {
    return (
      <div className="flex items-center gap-2 text-safe text-xs font-mono py-2">
        <CheckCircle size={13} /> Thanks — model updated with your feedback.
      </div>
    )
  }

  return (
    <div className="border-t border-border pt-4 mt-2">
      {!open ? (
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-muted">Was this score accurate?</span>
          <button onClick={() => submit(modelScore)}
            className="flex items-center gap-1 text-xs font-mono text-safe hover:text-safe/80 transition-colors">
            <ThumbsUp size={13} /> Yes
          </button>
          <button onClick={() => setOpen(true)}
            className="flex items-center gap-1 text-xs font-mono text-danger hover:text-danger/80 transition-colors">
            <ThumbsDown size={13} /> No, correct it
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-muted">What should the score be?</span>
            <span className="text-xs font-mono text-foreground font-700">{value}/100</span>
          </div>
          <input type="range" min={0} max={100} value={value}
            onChange={e => setValue(Number(e.target.value))}
            className="w-full accent-primary h-1.5 rounded-full cursor-pointer" />
          <div className="flex gap-2">
            <button onClick={() => submit(value)} disabled={status === 'loading'}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-xs font-mono rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-all">
              {status === 'loading' ? <Loader size={11} className="animate-spin" /> : null}
              Submit & Retrain
            </button>
            <button onClick={() => setOpen(false)}
              className="px-4 py-2 text-xs font-mono text-muted hover:text-foreground border border-border rounded-lg transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
