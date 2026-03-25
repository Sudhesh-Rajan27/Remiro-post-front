// src/components/IdentityPanel.jsx
import { X, CheckCircle2, Circle } from 'lucide-react'

export default function IdentityPanel({ open, onClose, identityData }) {
  const { completion, matrix } = identityData
  return (
    <div
      className={`tools-overlay ${open ? 'active' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="panel glass-card w-full max-w-3xl p-10 rounded-3xl relative shadow-2xl">
        <button onClick={onClose} className="absolute top-6 right-6 p-3 bg-white/60 rounded-full hover:bg-white text-text-sec transition-colors shadow-sm cursor-pointer z-50 border border-white/80">
          <X className="w-5 h-5" />
        </button>
        <div className="mb-8">
          <span className="ui-tag border-none bg-white/60 shadow-sm mb-3">Data Matrix</span>
          <h2 className="font-heading text-4xl font-bold text-text-prim mb-2">Identity Sync Status</h2>
          <p className="text-text-sec text-lg font-body font-light">Completion of your structural profile across all cognitive dimensions.</p>
        </div>
        <div className="mb-8">
          <div className="flex justify-between text-sm mb-2 font-bold">
            <span className="text-text-prim">Overall Completion</span>
            <span className="text-phoenix">{completion}%</span>
          </div>
          <div className="progress-bar h-3">
            <div className="progress-fill bg-phoenix" style={{ width: `${completion}%` }} />
          </div>
        </div>
        <div className="space-y-3">
          {matrix.map((item) => (
            <div key={item.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${item.completed ? 'bg-emerald-50/50 border-emerald-100' : 'bg-white/30 border-white/50'}`}>
              <div className="flex items-center gap-3">
                {item.completed
                  ? <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  : <Circle className="w-5 h-5 text-text-sec/40 flex-shrink-0" />
                }
                <span className={`text-sm font-bold ${item.completed ? 'text-text-prim' : 'text-text-sec'}`}>{item.name}</span>
              </div>
              <span className="ui-tag text-[10px] ml-4">{item.agent}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
