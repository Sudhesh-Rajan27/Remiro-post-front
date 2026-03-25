// src/components/CmdKPalette.jsx
import { Search, Layers, GitMerge } from 'lucide-react'

export default function CmdKPalette({ open, onClose, onAction }) {
  return (
    <div
      className={`cmdk-overlay ${open ? 'active' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="panel glass-card w-full max-w-lg p-0 overflow-hidden">
        <div className="p-5 border-b border-white/60 flex items-center gap-4 bg-white/30">
          <Search className="w-5 h-5 text-text-sec" />
          <input
            type="text"
            autoFocus={open}
            placeholder="Search commands, tools, or memory..."
            className="w-full bg-transparent border-none outline-none text-text-prim text-lg font-light"
          />
          <span className="text-xs font-bold text-text-sec bg-white/50 px-2 py-1 rounded border border-white/80 shadow-sm">ESC</span>
        </div>
        <div className="p-3 max-h-64 overflow-y-auto bg-white/20">
          <div className="text-xs font-bold text-text-sec uppercase tracking-widest px-4 py-2 opacity-70">Quick Actions</div>
          <button onClick={() => { onAction('summary'); onClose() }} className="w-full text-left px-4 py-3 hover:bg-white/40 rounded-xl flex items-center gap-3 text-sm text-text-prim transition-colors">
            <Layers className="w-4 h-4 text-dawn" /> ✨ View Global Summary
          </button>
          <button onClick={() => { onAction('map'); onClose() }} className="w-full text-left px-4 py-3 hover:bg-white/40 rounded-xl flex items-center gap-3 text-sm text-text-prim transition-colors">
            <GitMerge className="w-4 h-4" /> Open Scenario Sandbox
          </button>
        </div>
      </div>
    </div>
  )
}
