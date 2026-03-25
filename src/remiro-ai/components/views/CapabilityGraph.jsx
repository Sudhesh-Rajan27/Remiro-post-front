// src/components/views/CapabilityGraph.jsx
import { Radar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import { analyzeCapabilityGap } from '../../store/appStore'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

export default function CapabilityGraph({ careerBrain }) {
  const { capabilityStructure } = careerBrain
  const labels = Object.keys(capabilityStructure)
  const current = Object.values(capabilityStructure)

  const data = {
    labels,
    datasets: [
      {
        label: 'Current Profile',
        data: current,
        backgroundColor: 'rgba(214, 90, 90, 0.1)',
        borderColor: 'rgba(214, 90, 90, 0.8)',
        borderWidth: 2,
        pointBackgroundColor: '#D65A5A',
      },
      {
        label: 'Target Requirements',
        data: [70, 60, 85, 80, 90],
        backgroundColor: 'rgba(255,255,255,0.4)',
        borderColor: 'rgba(30,41,59,0.5)',
        borderWidth: 2,
        borderDash: [5, 5],
        pointBackgroundColor: '#1E293B',
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      r: {
        min: 0, max: 100,
        ticks: { stepSize: 25, font: { size: 10 }, color: '#475569' },
        grid: { color: 'rgba(255,255,255,0.5)' },
        angleLines: { color: 'rgba(255,255,255,0.4)' },
        pointLabels: { font: { size: 11, family: 'Lato', weight: '700' }, color: '#1E293B' },
      },
    },
    plugins: { legend: { position: 'bottom', labels: { font: { family: 'Lato', size: 11 } } } },
  }

  const gaps = analyzeCapabilityGap('Product Manager', capabilityStructure)

  return (
    <div className="view-section active px-4 sm:px-8 md:px-12 pt-8" style={{ display: 'block' }}>
      <div className="max-w-6xl mx-auto">
        <h2 className="font-heading text-5xl font-bold text-text-prim mb-2">Capability Architecture</h2>
        <p className="text-text-sec font-light text-lg mb-8">Visualizing the structural network of your skills, anchors, and gaps.</p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Radar */}
          <div className="glass-card p-10 flex flex-col items-center justify-center">
            <h3 className="text-xs font-bold text-text-sec uppercase tracking-widest mb-6 self-start border-b border-white/40 pb-4 w-full">Gap Analysis Map</h3>
            <div className="w-full max-w-[400px] aspect-square">
              <Radar data={data} options={options} />
            </div>
          </div>

          {/* Capability gap bars */}
          <div className="glass-card p-10">
            <h3 className="text-xs font-bold text-text-sec uppercase tracking-widest mb-6 border-b border-white/40 pb-4">Structural Gaps: Product Manager</h3>
            <div className="space-y-5">
              {Object.entries(gaps.missingCapabilities).map(([skill, gap]) => (
                <div key={skill}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-bold text-phoenix">{skill}</span>
                    <span className="text-phoenix font-bold">Gap: {gap}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${100 - gap}%`, background: '#D65A5A' }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 glass-card p-6 border-l-4 border-l-dawn">
              <h4 className="text-xs font-bold text-text-sec uppercase tracking-widest mb-4">Learning Pathway: Bridge to GTM Strategy</h4>
              <div className="flex items-center gap-3 flex-wrap">
                {gaps.learningPathway.map((step, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="ui-tag bg-white/60 text-text-prim border-white">{i + 1}. {step}</span>
                    {i < gaps.learningPathway.length - 1 && <span className="text-text-sec/40 text-xs">→</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Identity Node Network */}
        <div className="glass-card p-10 mt-8 relative overflow-hidden min-h-[320px]">
          <h3 className="text-xs font-bold text-text-sec uppercase tracking-widest mb-6 relative z-20 border-b border-white/40 pb-4">Identity Node Network</h3>
          <div className="absolute inset-0 pt-16">
            <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
              <line x1="47%" y1="48%" x2="72%" y2="28%" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
              <line x1="47%" y1="48%" x2="22%" y2="68%" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
              <line x1="47%" y1="48%" x2="67%" y2="72%" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
            </svg>
            <div className="node node-main" style={{ top: '38%', left: '43%' }}>Strategic<br />Builder</div>
            <div className="node" style={{ top: '18%', left: '68%', borderColor: '#FAB073', color: '#b35d14' }}>System<br />Design</div>
            <div className="node" style={{ top: '58%', left: '18%', borderColor: '#5C5F66', color: '#5C5F66' }}>Frontend<br />Arch</div>
            <div className="node" style={{ top: '68%', left: '63%', borderColor: '#F5C369', color: '#826738', borderStyle: 'dashed' }}>GTM<br />Strategy</div>
          </div>
          <div className="absolute bottom-6 left-6 bg-white/70 backdrop-blur-md p-4 rounded-xl border border-white/90 text-xs text-text-sec shadow-lg z-20 font-bold">
            <span className="inline-block w-2.5 h-2.5 bg-phoenix rounded-full mr-2" /> Core Anchor<br />
            <span className="inline-block w-2.5 h-2.5 bg-slate-300 rounded-full mr-2 mt-2" /> Verified Skill<br />
            <span className="inline-block w-2.5 h-2.5 border-2 border-slate-400 border-dashed rounded-full mr-2 mt-2" /> Required Gap
          </div>
        </div>
      </div>
    </div>
  )
}
