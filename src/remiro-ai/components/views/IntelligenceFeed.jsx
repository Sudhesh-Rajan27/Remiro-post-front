// src/components/views/IntelligenceFeed.jsx
import { useEffect, useRef } from 'react'
import { GitMerge, Search, Cpu } from 'lucide-react'
import { UserMessage, AIMessage } from '../FeedMessage'
import * as LucideIcons from 'lucide-react'

function getIcon(name) {
  if (!name) return Cpu
  // Convert PascalCase icon name from store to Lucide component
  return LucideIcons[name] || Cpu
}

const INITIAL_MESSAGE = {
  id: 'init',
  type: 'ai',
  agentName: 'Orchestrator Node',
  icon: 'Cpu',
  content: `<div class="text-lg text-text-prim leading-relaxed font-body font-light bg-white/30 backdrop-blur-md p-6 rounded-2xl border border-white/60 shadow-sm">
    <p class="mb-4">I have processed your latest behavioral inputs. There is a verified structural divergence between your current role <strong>Senior Frontend Engineer</strong> and your intrinsic motivation anchors <em class="fun-italic">Strategic Product Ownership</em>.</p>
    <p>To prevent long-term trajectory drift, we must actively engineer a transition. How would you like to proceed?</p>
  </div>`,
}

export default function IntelligenceFeed({ messages, onSimulateClick }) {
  const feedRef = useRef(null)

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages])

  const allMessages = [INITIAL_MESSAGE, ...messages]

  return (
    <div ref={feedRef} className="view-section active px-4 sm:px-8 md:px-24 pt-10 scroll-smooth" style={{ display: 'block' }}>
      <div className="max-w-3xl mx-auto w-full">
        {/* Sync badge */}
        <div className="flex justify-center mb-12">
          <span className="ui-tag border-none bg-white/40 shadow-sm text-[10px]">Cognitive Sync Established</span>
        </div>

        {allMessages.map((msg) => {
          if (msg.type === 'user') return <UserMessage key={msg.id} text={msg.text} />
          return (
            <AIMessage
              key={msg.id}
              agentName={msg.agentName}
              icon={getIcon(msg.icon)}
              content={msg.content}
              isThinking={msg.isThinking}
            />
          )
        })}

        {/* Initial suggestion buttons – only visible before any conversation */}
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-3 mt-4 ml-6">
            <button
              onClick={() => onSimulateClick('Simulate a pivot to Product Management')}
              className="glass-card px-5 py-3 flex items-center gap-3 text-sm font-bold text-text-sec hover:text-phoenix cursor-pointer"
            >
              <GitMerge className="w-4 h-4 text-dawn" /> Simulate PM Pivot
            </button>
            <button
              onClick={() => onSimulateClick('Run a capability gap analysis')}
              className="glass-card px-5 py-3 flex items-center gap-3 text-sm font-bold text-text-sec hover:text-phoenix cursor-pointer"
            >
              <Search className="w-4 h-4 text-dusty" /> Analyze Structural Gaps
            </button>
          </div>
        )}

        <div id="feed-end" />
      </div>
    </div>
  )
}
