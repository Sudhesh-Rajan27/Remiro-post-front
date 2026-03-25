// src/App.jsx
import { useState, useEffect, useCallback, useRef } from 'react'
import * as LucideIcons from 'lucide-react'

import Background from './components/Background'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Omnibar from './components/Omnibar'
import Toast from './components/Toast'
import ObservationToast from './components/ObservationToast'
import CmdKPalette from './components/CmdKPalette'
import ToolsPanel from './components/ToolsPanel'
import GlobalSummaryPanel from './components/GlobalSummaryPanel'
import IdentityPanel from './components/IdentityPanel'

import IntelligenceFeed from './components/views/IntelligenceFeed'
import TrajectorySandbox from './components/views/TrajectorySandbox'
import ResumeBuilderView from './components/views/ResumeBuilderView'

import {
  initialCareerBrain,
  initialSystemState,
  interpretSignal,
  analyzeCapabilityGap,
  callGemini,
} from './store/appStore'

function getIcon(name) {
  return LucideIcons[name] || LucideIcons.Cpu
}

let msgIdCounter = 0
function makeId() { return `msg-${++msgIdCounter}` }

// Build tool template HTML (static parts – AI enrichment added after)
function gapTemplate(capabilityStructure) {
  const gaps = analyzeCapabilityGap('Product Manager', capabilityStructure)
  let html = `<div class="glass-card p-8 mt-4 border-l-4 border-l-dusty border-white/60"><h4 class="font-bold text-text-prim mb-6 text-lg">Capability Gap: Product Manager</h4><div class="space-y-5">`
  for (const skill in gaps.missingCapabilities) {
    html += `<div><div class="flex justify-between text-sm mb-2"><span class="font-bold text-phoenix">${skill}</span><span class="text-phoenix font-bold">Gap: ${gaps.missingCapabilities[skill]}%</span></div><div class="progress-bar"><div class="progress-fill" style="width:${100 - gaps.missingCapabilities[skill]}%;background:#D65A5A"></div></div></div>`
  }
  html += `</div></div>`
  return html
}

function trajectoryTemplate() {
  return `<div class="glass-card p-8 mt-4 border border-white/60"><h5 class="font-bold text-text-prim mb-4 text-lg">Path Generator Active</h5><p class="text-text-sec font-light mb-6">I have analyzed your trajectory against your Identity Structure. I recommend simulating a pivot in the Trajectory Map.</p></div>`
}

export default function App() {
  // ---- Core state ----
  const [careerBrain, setCareerBrain] = useState(initialCareerBrain)
  const [systemState] = useState(initialSystemState)
  const [tokens, setTokens] = useState(initialSystemState.tokens)

  // ---- View ----
  const [activeView, setActiveView] = useState('feed')

  // ---- Session state ----
  const [sessions, setSessions] = useState([{ id: 'sess-init', title: 'Diagnostic Overview', messages: [] }])
  const [currentSessionId, setCurrentSessionId] = useState('sess-init')

  // ---- Signals memory ----
  const [careerSignals, setCareerSignals] = useState([])

  // ---- Agent activity ----
  const [topAgentName, setTopAgentName] = useState('Orchestrator Node')
  const [activeAgents, setActiveAgents] = useState([])

  // ---- Overlay flags ----
  const [cmdkOpen, setCmdkOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [identityOpen, setIdentityOpen] = useState(false)
  const [synthText, setSynthText] = useState('')

  // ---- Toast ----
  const [toastMsg, setToastMsg] = useState('')
  const [toastShow, setToastShow] = useState(false)
  const [obsMsg, setObsMsg] = useState('Your trajectory velocity has slowed in the last 18 months. Consider capability acquisition.')
  const [obsShow, setObsShow] = useState(false)

  const toastTimerRef = useRef(null)
  const obsTimerRef = useRef(null)

  // Randomise initial agent on mount + trigger observation
  useEffect(() => {
    const agents = initialSystemState.coreAgents
    const rand = agents[Math.floor(Math.random() * agents.length)]
    setTopAgentName(rand.name)

    const obsTimer = setTimeout(() => {
      setObsShow(true)
      obsTimerRef.current = setTimeout(() => setObsShow(false), 8000)
    }, 4000)
    return () => { clearTimeout(obsTimer); clearTimeout(obsTimerRef.current) }
  }, [])

  // Keyboard shortcut Cmd/Ctrl+K
  useEffect(() => {
    function handler(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdkOpen((v) => !v) }
      if (e.key === 'Escape') {
        setCmdkOpen(false)
        setToolsOpen(false)
        setSummaryOpen(false)
        setIdentityOpen(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // ---- Helpers ----
  function showToast(msg) {
    setToastMsg(msg)
    setToastShow(true)
    clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToastShow(false), 3000)
  }

  function getCurrentMessages() {
    return sessions.find((s) => s.id === currentSessionId)?.messages || []
  }

  function updateSessionMessages(id, updater) {
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, messages: updater(s.messages) } : s))
  }

  function addMessage(msg) {
    updateSessionMessages(currentSessionId, (msgs) => [...msgs, msg])
  }

  function updateLastAIMessage(updater) {
    updateSessionMessages(currentSessionId, (msgs) => {
      const idx = [...msgs].reverse().findIndex((m) => m.type === 'ai')
      if (idx === -1) return msgs
      const realIdx = msgs.length - 1 - idx
      return msgs.map((m, i) => i === realIdx ? updater(m) : m)
    })
  }

  // ---- Session management ----
  function newSession() {
    const id = 'sess-' + Date.now()
    setSessions((prev) => [{ id, title: 'New Session', messages: [] }, ...prev])
    setCurrentSessionId(id)
    setActiveView('feed')
  }

  function switchSession(id) {
    setCurrentSessionId(id)
    setActiveView('feed')
  }

  // ---- Brain evolution ----
  function evolveBrain(signalObj, rawText) {
    setCareerSignals((prev) => [...prev, { date: new Date(), text: rawText, analysis: signalObj }])
    setCareerBrain((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      if (signalObj.category === 'environment') {
        next.motivationDrivers.burnoutRisk += 5
        next.environmentAlignment.compatibility = Math.max(0, next.environmentAlignment.compatibility - 5)
      }
      if (signalObj.category === 'capability') {
        next.strategicCoherence.score = Math.min(100, next.strategicCoherence.score + 2)
      }
      return next
    })
  }

  // ---- Main input handler ----
  async function handleSend(text) {
    const cost = 0.05 + text.length * 0.002
    if (tokens - cost < 0) { showToast('Insufficient Cognitive Tokens'); return }
    setTokens((t) => parseFloat((t - cost).toFixed(2)))

    // Update session title
    setSessions((prev) => prev.map((s) => {
      if (s.id === currentSessionId && s.title === 'New Session') {
        return { ...s, title: text.length > 22 ? text.slice(0, 22) + '...' : text }
      }
      return s
    }))

    setActiveView('feed')
    addMessage({ id: makeId(), type: 'user', text })

    const thinkId = makeId()
    addMessage({ id: thinkId, type: 'ai', isThinking: true, agentName: 'Cognitive Core', icon: 'Cpu', content: '' })

    const signal = interpretSignal(text)
    evolveBrain(signal, text)

    // Show agent in top bar
    setActiveAgents((prev) => [...prev, { id: thinkId, name: signal.agent }])
    setTopAgentName(signal.agent)

    let content = ''
    if (signal.category === 'tool_trigger') {
      content = await runTool(signal.tool)
    } else {
      const ctx = `System State:\n${JSON.stringify(careerBrain)}\nRecent History:\n${careerSignals.slice(-5).map((s) => s.text).join('\n')}`
      const sysPrompt = `You are ${signal.agent} within Remiro AI, a strict, humanist Cognitive Career OS. Speak with calm, authoritative precision. No filler. Use the following user context to personalise your answer deeply: ${ctx}. Format your output strictly using HTML tags like <p>, <strong>, <ul>, <li>. Do not use markdown. Wrap your entire text response inside <div class="glass-card p-6 border border-white/60 shadow-sm mb-4 text-text-prim leading-relaxed font-light">`
      content = await callGemini(sysPrompt, text)
    }

    setActiveAgents((prev) => prev.filter((a) => a.id !== thinkId))
    updateSessionMessages(currentSessionId, (msgs) =>
      msgs.map((m) => m.id === thinkId ? { ...m, isThinking: false, agentName: signal.agent, icon: signal.icon, content } : m)
    )
  }

  // ---- Tool runner ----
  async function runTool(toolKey) {
    const cost = 0.2
    if (tokens - cost < 0) { showToast('Insufficient Tokens for Engine Execution'); return '<p>Insufficient tokens.</p>' }
    setTokens((t) => parseFloat((t - cost).toFixed(2)))

    try {
      if (toolKey === 'interview') {
        const q = await callGemini("You are the Career CMO, acting as a strict technical interviewer. Output ONLY one very difficult interview question for a Technical Product Manager role, based on a weakness in GTM Strategy and Market Sizing. No formatting, no extra dialogue, just the question text.", "Generate interview prompt.")
        return `<div class="glass-card p-8 border border-phoenix/30 relative overflow-hidden bg-white/60"><span class="ui-tag agent-active mb-6 border-white/60 shadow-sm">Prompt 01: Stress-Test</span><p class="text-3xl text-text-prim mb-10 font-heading leading-snug font-bold">"${q}"</p></div>`
      } else if (toolKey === 'cover-letter') {
        const narrative = await callGemini("You are the Career CMO. Write a 1-paragraph highly compelling cover letter opening for a Senior Frontend Engineer transitioning to Product Manager. Emphasise their 'Strategic Builder' archetype and systems thinking. No formatting, no intros, just the paragraph text.", "Generate cover letter narrative.")
        return `<div class="glass-card p-8 border border-white/60 bg-white/40"><p class="font-heading text-xl leading-loose text-text-prim italic">"${narrative}"</p><div class="mt-6 text-sm text-text-sec font-bold uppercase tracking-widest">Custom narrative mapped.</div></div>`
      } else if (toolKey === 'resume') {
        const q = await callGemini("You are the Career CMO. Rewrite the experience bullet 'Built React components and optimised GraphQL queries' into a 1-sentence, high-impact resume bullet tailored for a Product Manager role focusing on UX and retention. No formatting, just the text.", "Generate resume bullet.")
        return `<div class="glass-card p-8 mt-4 border border-white/60"><h5 class="font-bold text-text-prim border-b border-white/40 pb-3 mb-5 text-lg">Data Re-framing Matrix</h5><div class="p-5 bg-white/40 rounded-xl border border-white/60 shadow-sm"><span class="text-[10px] font-bold text-text-sec uppercase tracking-widest">Historical (Technical)</span><p class="text-text-sec line-through text-sm mt-2">Built React components and optimised GraphQL queries.</p></div><div class="p-5 bg-white/60 rounded-xl border border-dawn/40 shadow-sm mt-4"><span class="text-[10px] font-bold text-dawn uppercase tracking-widest">Vector (Product Focus)</span><p class="text-text-prim text-sm font-medium mt-2">${q}</p></div></div>`
      } else if (toolKey === 'gap') {
        const synthesis = await callGemini("You are the Capability & Growth Engineer. Write a 2-sentence summary of the gap between a Frontend Engineer and Product Manager, highlighting GTM Strategy as the main missing link. Output strictly paragraphs using <p> tags.", "Analyse gap.")
        return `<div class="glass-card p-6 border-white/60 mb-4">${synthesis}</div>` + gapTemplate(careerBrain.capabilityStructure)
      } else if (toolKey === 'trajectory') {
        const pathDesc = await callGemini("You are the Grand Strategy Director. Write a 2-sentence overview of a 36-month trajectory from Senior Frontend Engineer to Product Manager. Emphasise a lateral move to Technical Product Owner first to bridge constraints. Output strictly paragraphs using <p> tags.", "Generate trajectory.")
        return `<div class="glass-card p-6 border-white/60 mb-4">${pathDesc}</div>` + trajectoryTemplate()
      }
    } catch {
      return `<div class="glass-card p-6 border-white/60"><p>Error executing deterministic engine. API connection failed.</p></div>`
    }
    return '<p>Unknown tool.</p>'
  }

  // ---- Global Summary ----
  async function openSummary() {
    setSummaryOpen(true)
    setSynthText('')
    const sysPrompt = "You are the Orchestrator Node of Remiro AI. Look at the provided Career Brain State and Recent Signals. Write a strict, 3-sentence synthesis assessing the user's trajectory health, primary capability gap, and immediate recommended action. Output directly, using HTML <p> and <strong> tags. No markdown."
    const userPrompt = `Career Brain: ${JSON.stringify(careerBrain)}\nSignals: ${JSON.stringify(careerSignals.map((s) => s.text))}`
    const result = await callGemini(sysPrompt, userPrompt)
    setSynthText(result)
  }

  // ---- CmdK actions ----
  function handleCmdkAction(action) {
    if (action === 'summary') openSummary()
    else setActiveView(action)
  }

  const currentMessages = getCurrentMessages()

  return (
    <div className="font-body text-text-prim selection:bg-phoenix selection:text-white flex w-screen box-border relative" style={{ height: '100vh', overflow: 'hidden' }}>
      <Background />

      {/* Toasts */}
      <Toast message={toastMsg} show={toastShow} />
      <ObservationToast message={obsMsg} show={obsShow} />

      {/* Overlays */}
      <CmdKPalette open={cmdkOpen} onClose={() => setCmdkOpen(false)} onAction={handleCmdkAction} />
      <ToolsPanel open={toolsOpen} onClose={() => setToolsOpen(false)} onTriggerTool={(key) => { setActiveView('feed'); handleSend(`Initialize the ${key} engine`) }} />
      <GlobalSummaryPanel open={summaryOpen} onClose={() => setSummaryOpen(false)} sessions={sessions} careerBrain={careerBrain} signals={careerSignals} synthText={synthText} />
      <IdentityPanel open={identityOpen} onClose={() => setIdentityOpen(false)} identityData={systemState.identityData} />

      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        activeView={activeView}
        onNewSession={newSession}
        onSwitchSession={switchSession}
        onSwitchView={setActiveView}
        onShowSummary={openSummary}
        onShowIdentity={() => setIdentityOpen(true)}
      />

      {/* Main canvas */}
      <main className="flex-1 flex flex-col relative h-full">
        <TopBar agentName={topAgentName} tokens={tokens} integrityScore={100} activeAgents={activeAgents} />

        <div className="flex-1 relative overflow-hidden">
          {activeView === 'feed' && (
            <IntelligenceFeed messages={currentMessages} onSimulateClick={handleSend} />
          )}
          {activeView === 'map' && (
            <TrajectorySandbox careerBrain={careerBrain} />
          )}
          {activeView === 'resume-builder' && (
            <ResumeBuilderView />
          )}
        </div>

        <Omnibar onSend={handleSend} onOpenTools={() => setToolsOpen(true)} />
      </main>
    </div>
  )
}
