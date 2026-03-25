// src/components/views/TrajectorySandbox.jsx
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { simulateTrajectory } from '../../store/appStore'

function TrajectoryNode({ node }) {
  const colors = {
    current: { dot: 'bg-text-prim', border: 'border-text-prim/30', text: 'text-text-prim' },
    transition: { dot: 'bg-dawn', border: 'border-dawn/30', text: 'text-dawn' },
    target: { dot: 'bg-phoenix', border: 'border-phoenix/30', text: 'text-phoenix' },
  }
  const c = colors[node.type] || colors.current
  return (
    <div className="relative pl-8 -ml-[9px]">
      <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-2 ${c.dot} border-white shadow-md`} />
      <div className={`glass-card p-6 border ${c.border} ml-4`}>
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-bold uppercase tracking-widest ${c.text}`}>{node.type}</span>
          <span className="ui-tag">Month {node.month}</span>
        </div>
        <h4 className="font-heading text-xl font-bold text-text-prim mb-1">{node.title}</h4>
        <p className="text-sm text-text-sec font-light">{node.desc}</p>
      </div>
    </div>
  )
}

export default function TrajectorySandbox({ careerBrain }) {
  const [target, setTarget] = useState('Product Manager')
  const [risk, setRisk] = useState(60)
  const [horizon, setHorizon] = useState(36)
  const [result, setResult] = useState(null)

  function runSim() {
    const r = simulateTrajectory(target, parseInt(horizon), risk, careerBrain)
    setResult(r)
  }

  return (
    <div className="view-section active px-4 sm:px-8 md:px-12 pt-8" style={{ display: 'block' }}>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="font-heading text-5xl font-bold text-text-prim mb-2">Trajectory Sandbox</h2>
            <p className="text-text-sec font-light text-lg">Simulate and map probable outcomes of career decisions.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Timeline */}
          <div className="md:col-span-2 glass-card p-10">
            <h3 className="text-xs font-bold text-text-sec uppercase tracking-widest mb-8 border-b border-white/40 pb-4">
              Vector Projection: <span className="text-phoenix">{horizon} Months</span>
            </h3>
            {result ? (
              <div className="relative border-l-2 border-white/60 ml-4 space-y-12 pb-4">
                {result.nodes.map((node, i) => <TrajectoryNode key={i} node={node} />)}
              </div>
            ) : (
              <p className="text-text-sec font-light italic">Run a simulation to see your projected trajectory.</p>
            )}
          </div>

          {/* Controls */}
          <div className="glass-card p-8 flex flex-col">
            <h3 className="text-xs font-bold text-text-sec uppercase tracking-widest mb-6 border-b border-white/40 pb-4">Decision Engine</h3>
            <div className="space-y-6 flex-1">
              <div>
                <label className="block text-xs font-bold text-text-prim mb-2">Target Vector</label>
                <select
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="w-full bg-white/50 border border-white/80 rounded-xl p-3 text-sm outline-none shadow-sm"
                >
                  <option>Product Manager</option>
                  <option>Staff Engineer</option>
                  <option>Founder</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-text-prim mb-2">Risk Tolerance</label>
                <input
                  type="range" min="1" max="100" value={risk}
                  onChange={(e) => setRisk(Number(e.target.value))}
                  className="w-full accent-phoenix cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-bold text-text-sec mt-2 uppercase tracking-widest opacity-70">
                  <span>Conservative</span><span>Aggressive</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-text-prim mb-2">Time Horizon</label>
                <select
                  value={horizon}
                  onChange={(e) => setHorizon(e.target.value)}
                  className="w-full bg-white/50 border border-white/80 rounded-xl p-3 text-sm outline-none shadow-sm"
                >
                  <option value="18">18 Months</option>
                  <option value="36">3 Years</option>
                  <option value="60">5 Years</option>
                </select>
              </div>
            </div>
            <button
              onClick={runSim}
              className="w-full bg-text-prim text-white py-4 rounded-xl font-bold text-sm shadow-lg hover:bg-phoenix transition-all mt-8 group flex items-center justify-center gap-2"
            >
              ✨ Run Simulation
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
