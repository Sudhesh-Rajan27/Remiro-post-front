// src/components/GlobalSummaryPanel.jsx
import { X, BrainCircuit, Cpu } from 'lucide-react'

export default function GlobalSummaryPanel({ open, onClose, sessions, careerBrain, signals, synthText }) {
  const totalSessions = sessions.length
  const totalSignals = signals.length

  return (
    <div
      className={`tools-overlay ${open ? 'active' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="panel glass-card w-full max-w-5xl p-12 rounded-3xl relative overflow-y-auto max-h-[95vh] shadow-2xl">
        <button onClick={onClose} className="absolute top-8 right-8 p-4 bg-white/60 rounded-full hover:bg-white text-text-sec transition-colors shadow-sm cursor-pointer z-50 border border-white/80">
          <X className="w-6 h-6" />
        </button>
        <div className="mb-10 text-center">
          <span className="ui-tag border-none bg-white/60 shadow-sm mb-4">Memory Core</span>
          <h2 className="font-heading text-5xl font-bold text-text-prim mb-4">Global Session Summary</h2>
          <p className="text-text-sec text-xl font-body font-light">A synthesized overview of all interactions and the current state of your Career Brain.</p>
        </div>

        <div className="space-y-8 text-text-prim font-body leading-relaxed">
          <div className="grid md:grid-cols-2 gap-8">
            {/* System State */}
            <div className="glass-card p-10">
              <h3 className="font-heading font-bold text-3xl mb-6 text-text-prim border-b border-white/50 pb-4">System State</h3>
              <ul className="space-y-4 text-sm text-text-sec mb-8 font-light">
                {[
                  { label: 'Active Threads', value: totalSessions },
                  { label: 'Signals Processed', value: totalSignals },
                  { label: 'Current Archetype', value: careerBrain.identityStructure.archetype, className: 'text-phoenix' },
                  { label: 'Trajectory Health', value: `${careerBrain.trajectoryState.healthScore}%`, className: 'text-emerald-600' },
                ].map(({ label, value, className }) => (
                  <li key={label} className="flex justify-between items-center p-3 bg-white/30 rounded-xl border border-white/50">
                    <span>{label}</span>
                    <strong className={`text-lg ${className || 'text-text-prim'}`}>{value}</strong>
                  </li>
                ))}
              </ul>
              <h4 className="text-xs font-bold text-text-sec uppercase tracking-widest mb-4">Memory Nodes (Threads)</h4>
              <div>
                {sessions.length === 0
                  ? <span className="text-text-sec font-light italic">No active threads</span>
                  : sessions.map((s) => (
                    <span key={s.id} className="inline-block bg-white/60 border border-white shadow-sm rounded-lg px-3 py-2 text-xs mr-2 mb-2 font-bold text-text-sec">{s.title}</span>
                  ))
                }
              </div>
            </div>

            {/* Latest Signals */}
            <div className="glass-card p-10">
              <h3 className="font-heading font-bold text-3xl mb-6 text-text-prim border-b border-white/50 pb-4">Latest Signals</h3>
              <ul className="text-sm font-light space-y-4">
                {signals.length === 0
                  ? <li className="text-text-sec italic">No signals recorded yet in this OS session.</li>
                  : [...signals].reverse().slice(0, 5).map((sig, i) => (
                    <li key={i} className="mb-4 border-l-2 border-dawn pl-4">
                      <span className="text-text-sec/60 font-bold text-[10px] uppercase tracking-widest">{new Date(sig.date).toLocaleTimeString()}</span>
                      <br />
                      <span className="font-medium text-text-prim text-base">"{sig.text}"</span>
                      <br />
                      <span className="text-[10px] uppercase font-bold text-dawn tracking-widest bg-white/50 px-2 py-1 rounded mt-2 inline-block border border-white/60">{sig.analysis.category}</span>
                    </li>
                  ))
                }
              </ul>
            </div>
          </div>

          {/* Orchestrator Synthesis */}
          <div className="glass-card p-10 relative overflow-hidden bg-white/50 border-white">
            <div className="absolute -right-10 -top-10 opacity-20">
              <BrainCircuit className="w-48 h-48 text-dawn" />
            </div>
            <h3 className="font-heading font-bold text-3xl mb-4 text-text-prim relative z-10 flex items-center gap-3">
              <Cpu className="w-6 h-6 text-dawn" /> Orchestrator Synthesis
            </h3>
            <div
              className="text-lg text-text-sec leading-relaxed relative z-10 font-light bg-white/40 p-6 rounded-2xl border border-white/60 shadow-sm ai-content"
              dangerouslySetInnerHTML={{ __html: synthText || 'Synthesizing global context... <span class="animate-pulse font-bold text-phoenix">...</span>' }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
