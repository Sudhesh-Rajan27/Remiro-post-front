// src/components/Sidebar.jsx
import { Plus, Layers, MessageSquare, Map, FileText } from 'lucide-react'

export default function Sidebar({ sessions, currentSessionId, activeView, onNewSession, onSwitchSession, onSwitchView, onShowSummary, onShowIdentity }) {
  return (
    <aside className="w-20 md:w-64 flex-shrink-0 sidebar-glass border-r border-white/60 flex flex-col transition-all z-20 hidden sm:flex relative z-50">
      {/* Logo */}
      <div className="p-6 flex items-center justify-center md:justify-start gap-3 border-b border-white/40">
        <div className="w-9 h-9 rounded-full cognitive-core flex-shrink-0 border-2 border-white/50" />
        <div className="hidden md:block">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-text-prim flex items-center gap-1">
            Remiro <span className="fun-italic text-sm">AI</span>
          </h1>
        </div>
      </div>

      {/* Main nav */}
      <div className="flex-1 py-6 flex flex-col gap-2 overflow-y-auto overflow-x-hidden">
        <div className="px-4 space-y-2">
          <button
            onClick={onNewSession}
            className="w-full flex items-center justify-center md:justify-start gap-3 p-3 rounded-xl bg-white/50 shadow-sm border border-white/80 text-text-prim hover:bg-white/70 hover:border-phoenix/50 transition-colors group"
          >
            <Plus className="w-5 h-5 text-phoenix" />
            <span className="hidden md:block font-bold text-sm">✨ New Session</span>
          </button>
          <button
            onClick={onShowSummary}
            className="w-full flex items-center justify-center md:justify-start gap-3 p-3 rounded-xl bg-white/20 border border-white/40 text-text-prim hover:bg-white/40 transition-colors group"
          >
            <Layers className="w-5 h-5 text-dawn" />
            <span className="hidden md:block font-bold text-sm">✨ Global Summary</span>
          </button>
        </div>

        {/* Session list */}
        <div className="mt-6 mb-1 hidden md:block px-5">
          <span className="text-[10px] font-bold text-text-sec uppercase tracking-widest opacity-80">Recent Threads</span>
        </div>
        <div className="hidden md:flex flex-col gap-1 px-3 mb-4">
          {sessions.map((sess) => {
            const isActive = sess.id === currentSessionId
            return (
              <button
                key={sess.id}
                onClick={() => onSwitchSession(sess.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all truncate flex items-center gap-3 ${
                  isActive
                    ? 'bg-white/70 shadow-sm border border-white text-text-prim'
                    : 'hover:bg-white/40 text-text-sec border border-transparent'
                }`}
              >
                <MessageSquare className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-phoenix' : 'text-text-sec/60'}`} />
                <span className="truncate">{sess.title}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 mb-2 hidden md:block px-5">
          <span className="text-[10px] font-bold text-text-sec uppercase tracking-widest opacity-80">Remiro Tools</span>
        </div>

        {[
          { id: 'map', label: 'Trajectory Map', Icon: Map },
          { id: 'resume-builder', label: 'Resume builder', Icon: FileText },
        ].map(({ id, label, Icon }) => (
          <div
            key={id}
            onClick={() => onSwitchView(id)}
            className={`nav-item flex items-center justify-center md:justify-start gap-3 p-3 mx-3 rounded-xl text-text-sec ${activeView === id ? 'active' : ''}`}
          >
            <Icon className="w-5 h-5" />
            <span className="hidden md:block text-sm font-medium">{label}</span>
          </div>
        ))}
      </div>

      {/* User profile */}
      <div
        className="p-4 border-t border-white/40 flex justify-center md:justify-start items-center gap-3 bg-white/10 cursor-pointer hover:bg-white/20 transition-colors"
        onClick={onShowIdentity}
      >
        <div className="w-10 h-10 rounded-full bg-text-prim flex items-center justify-center text-white font-heading font-bold shadow-md hover:scale-105 transition-transform">
          VT
        </div>
        <div className="hidden md:flex flex-col">
          <span className="text-xs font-bold text-text-prim">Vishwa Teja</span>
          <span className="text-[10px] text-dawn font-bold uppercase tracking-wide flex items-center gap-1">
            65% Identity Complete
          </span>
        </div>
      </div>
    </aside>
  )
}
