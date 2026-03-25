// src/components/TopBar.jsx
import { Cpu, Coins } from 'lucide-react'

export default function TopBar({ agentName, tokens, integrityScore, activeAgents }) {
  return (
    <div className="glass-header h-12 flex items-center justify-between px-6 z-30">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-bold text-text-sec">
          <Cpu className="w-4 h-4 text-phoenix" />
          <span className="uppercase tracking-widest">
            {agentName} <span className="text-phoenix ml-1 animate-pulse">Active</span>
          </span>
        </div>
        {activeAgents.map((ag) => (
          <div key={ag.id} className="flex items-center gap-2 text-xs font-bold text-text-sec animate-enter bg-white/40 px-3 py-1 rounded-full border border-white/60 shadow-sm">
            <span className="uppercase tracking-widest">
              {ag.name} <span className="text-dawn ml-1 animate-pulse">Computing</span>
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-xs font-bold text-text-sec bg-white/40 px-3 py-1 rounded-full border border-white/80 shadow-sm">
          <Coins className="w-3.5 h-3.5 text-dusty" />
          <span className="uppercase tracking-widest">
            Tokens: <span className="text-text-prim">{tokens.toFixed(2)}</span>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs font-bold text-text-sec uppercase tracking-widest">
          Structural Integrity: <span className="text-emerald-600">{integrityScore}%</span>
        </div>
      </div>
    </div>
  )
}
