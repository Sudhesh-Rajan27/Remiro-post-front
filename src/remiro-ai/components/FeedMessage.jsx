// src/components/FeedMessage.jsx

// Single user message bubble
export function UserMessage({ text }) {
  return (
    <div className="flex justify-end mb-10 animate-enter">
      <div className="glass-card px-6 py-4 max-w-xl text-right">
        <p className="text-text-prim font-body font-light text-base">{text}</p>
      </div>
    </div>
  )
}

// AI response block
export function AIMessage({ agentName, icon: IconComponent, content, isThinking = false }) {
  return (
    <div className="relative pl-12 mb-20 animate-enter">
      <div className="signal-line" />
      <div className="absolute left-0 top-1 w-10 h-10 rounded-full cognitive-core border-4 border-[#FDF8F0] z-10 flex items-center justify-center shadow-lg">
        {IconComponent && <IconComponent className="w-4 h-4 text-white" />}
      </div>
      <div className="flex items-center gap-3 mb-4">
        <span className="font-bold text-sm text-text-sec uppercase tracking-widest">{agentName}</span>
        <span className="ui-tag agent-active shadow-sm">{isThinking ? 'Processing' : 'Processed'}</span>
      </div>
      {isThinking ? (
        <div className="flex items-center gap-3 bg-white/40 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/60 shadow-sm w-fit">
          <div className="thinking-dot bg-text-sec/40" />
          <div className="thinking-dot bg-text-sec/40" />
          <div className="thinking-dot bg-text-sec/40" />
        </div>
      ) : (
        <div
          className="text-lg text-text-prim leading-relaxed font-body font-light ai-content"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      )}
    </div>
  )
}
