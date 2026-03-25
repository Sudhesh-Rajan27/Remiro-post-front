// src/components/views/CareerBrainDashboard.jsx
import { Activity, Fingerprint, TrendingUp, AlertTriangle, ArrowDownRight, ArrowUpRight } from 'lucide-react'

function ProgressBar({ value, color }) {
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${value}%`, background: color || '#1E293B' }} />
    </div>
  )
}

export default function CareerBrainDashboard({ careerBrain }) {
  const { identityStructure, capabilityStructure, motivationDrivers, environmentAlignment, strategicCoherence, trajectoryState } = careerBrain

  return (
    <div className="view-section active px-4 sm:px-8 md:px-12 pt-8" style={{ display: 'block' }}>
      <div className="max-w-6xl mx-auto">
        <h2 className="font-heading text-5xl font-bold text-text-prim mb-2 drop-shadow-sm">Career Brain</h2>
        <p className="text-text-sec mb-10 font-light text-lg">Real-time telemetry of your structural professional identity.</p>

        {/* Metric cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Health */}
          <div className="glass-card p-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-text-sec uppercase tracking-widest">Career Health</h3>
              <div className="bg-white/50 p-2 rounded-full shadow-sm"><Activity className="w-5 h-5 text-emerald-600" /></div>
            </div>
            <div className="text-6xl font-heading font-bold text-text-prim mb-2">
              {trajectoryState.healthScore}<span className="text-3xl text-text-sec opacity-50">%</span>
            </div>
            <p className="text-sm text-text-sec font-light border-t border-white/40 pt-4 mt-4">
              Trajectory velocity is stable, but Burnout Risk is elevating.
            </p>
          </div>

          {/* Archetype */}
          <div className="glass-card p-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-text-sec uppercase tracking-widest">Identity Archetype</h3>
              <div className="bg-white/50 p-2 rounded-full shadow-sm"><Fingerprint className="w-5 h-5 text-phoenix" /></div>
            </div>
            <div className="text-4xl font-heading font-bold text-phoenix mb-2 leading-tight">{identityStructure.archetype}</div>
            <p className="text-sm text-text-sec font-light border-t border-white/40 pt-4 mt-4">
              High alignment with execution. Low alignment with commercial politicking.
            </p>
          </div>

          {/* Market Signals */}
          <div className="glass-card p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-bold text-text-sec uppercase tracking-widest">Market Signals</h3>
              <div className="bg-white/50 p-2 rounded-full shadow-sm"><TrendingUp className="w-5 h-5 text-dawn" /></div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm p-3 bg-white/40 rounded-xl border border-white/60 shadow-sm">
                <span className="text-text-sec font-bold">Frontend Roles</span>
                <span className="text-red-500 font-bold flex items-center bg-red-50 px-2 py-1 rounded-lg border border-red-100">
                  <ArrowDownRight className="w-3 h-3 mr-1" /> -12%
                </span>
              </div>
              <div className="flex justify-between items-center text-sm p-3 bg-white/40 rounded-xl border border-white/60 shadow-sm">
                <span className="text-text-sec font-bold">Technical PM</span>
                <span className="text-emerald-600 font-bold flex items-center bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                  <ArrowUpRight className="w-3 h-3 mr-1" /> +28%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Structural Matrix */}
        <div className="glass-card p-10 mb-6">
          <h3 className="font-heading text-3xl font-bold text-text-prim mb-8">Structural Matrix</h3>
          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-8">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold text-text-prim">Identity Structure Stability</span>
                  <span className="text-text-sec font-bold">{identityStructure.stabilityIndex}%</span>
                </div>
                <ProgressBar value={identityStructure.stabilityIndex} />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold text-text-prim">Capability Alignment</span>
                  <span className="text-text-sec font-bold">65%</span>
                </div>
                <ProgressBar value={65} color="#D65A5A" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold text-text-prim">Motivation Drivers (Intrinsic)</span>
                  <span className="text-text-sec font-bold">{motivationDrivers.intrinsicScore}%</span>
                </div>
                <ProgressBar value={motivationDrivers.intrinsicScore} color="#FAB073" />
              </div>
            </div>
            <div className="space-y-8">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold text-text-prim">Environment Compatibility</span>
                  <span className="text-text-sec font-bold">{environmentAlignment.compatibility}%</span>
                </div>
                <ProgressBar value={environmentAlignment.compatibility} color="#D65A5A" />
                <div className="flex items-center gap-2 mt-2 text-xs text-phoenix bg-red-50/50 p-2 rounded-lg border border-red-100/50">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{environmentAlignment.warning}</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold text-text-prim">Strategic Coherence</span>
                  <span className="text-text-sec font-bold">{strategicCoherence.score}%</span>
                </div>
                <ProgressBar value={strategicCoherence.score} color="#F5C369" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
