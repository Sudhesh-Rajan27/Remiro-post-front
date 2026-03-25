// src/components/ToolsPanel.jsx
import { X, FileText, Mail, Search, GitMerge, Mic } from 'lucide-react'

const TOOLS = [
  { key: 'resume', label: '✨ Resume Builder', desc: 'Career CMO reconstructs historical trajectory data to align with target vectors.', Icon: FileText, color: 'text-phoenix', hover: 'hover:border-phoenix' },
  { key: 'cover-letter', label: '✨ Narrative Builder', desc: 'Career CMO generates precise narratives bridging Identity Structure to constraints.', Icon: Mail, color: 'text-dawn', hover: 'hover:border-dawn' },
  { key: 'gap', label: 'Skill Gap Analyser', desc: 'Capability Engineer quantifies delta between Capability Structure and required state.', Icon: Search, color: 'text-dusty', hover: 'hover:border-dusty' },
  { key: 'trajectory', label: 'Career Path Generator', desc: 'Strategy Director models multi-step probabilistic outcomes in the Sandbox.', Icon: GitMerge, color: 'text-text-prim', hover: 'hover:border-text-prim' },
  { key: 'interview', label: '✨ Mock Interview', desc: 'Career CMO simulates validation scenarios based on identified weaknesses.', Icon: Mic, color: 'text-emerald-600', hover: 'hover:border-emerald-600' },
]

export default function ToolsPanel({ open, onClose, onTriggerTool }) {
  return (
    <div
      className={`tools-overlay ${open ? 'active' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="panel glass-card w-full max-w-6xl p-12 rounded-3xl relative overflow-y-auto max-h-[95vh] shadow-2xl">
        <button onClick={onClose} className="absolute top-8 right-8 p-4 bg-white/60 rounded-full hover:bg-white text-text-sec transition-colors shadow-sm cursor-pointer z-50 border border-white/80">
          <X className="w-6 h-6" />
        </button>
        <div className="mb-12 pr-12 text-center">
          <span className="ui-tag border-none bg-white/60 shadow-sm mb-4">Execution Layer</span>
          <h2 className="font-heading text-5xl font-bold text-text-prim mb-4">Deterministic Engines</h2>
          <p className="text-text-sec text-xl font-body font-light">Translate your validated structural intelligence into actionable formats without fabrication.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {TOOLS.map(({ key, label, desc, Icon, color, hover }) => (
            <div
              key={key}
              onClick={() => { onTriggerTool(key); onClose() }}
              className={`glass-card p-8 group cursor-pointer ${hover}`}
            >
              <div className={`w-16 h-16 rounded-2xl bg-white/80 border border-white shadow-sm ${color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <Icon className="w-8 h-8" />
              </div>
              <h3 className="font-heading font-bold text-2xl text-text-prim mb-3">{label}</h3>
              <p className="text-sm text-text-sec font-light leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
