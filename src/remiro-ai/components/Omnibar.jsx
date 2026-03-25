// src/components/Omnibar.jsx
import { useRef } from 'react'
import { Blocks, ArrowUp } from 'lucide-react'

export default function Omnibar({ onSend, onOpenTools }) {
  const textareaRef = useRef(null)

  function handleSend() {
    const value = textareaRef.current?.value?.trim()
    if (!value) return
    onSend(value)
    textareaRef.current.value = ''
    textareaRef.current.style.height = 'auto'
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleInput() {
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = el.scrollHeight + 'px'
    }
  }

  return (
    <div className="absolute bottom-8 left-0 w-full px-4 sm:px-8 z-30 pointer-events-none flex justify-center">
      <div className="omnibar-container rounded-3xl flex items-end p-2 w-full max-w-4xl pointer-events-auto">
        <button
          onClick={onOpenTools}
          className="p-4 text-text-sec hover:text-phoenix transition-colors flex-shrink-0 bg-white/50 hover:bg-white/80 rounded-2xl mb-1 mr-2 border border-white/80 shadow-sm group"
        >
          <Blocks className="w-6 h-6 group-hover:scale-110 transition-transform" />
        </button>
        <textarea
          ref={textareaRef}
          className="w-full bg-transparent border-none outline-none resize-none max-h-40 min-h-[60px] py-4 px-4 text-[17px] text-text-prim placeholder:text-text-sec/60 font-body font-light"
          placeholder="Provide signal to the Cognitive Core (or press ⌘K)..."
          rows={1}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={handleSend}
          className="p-4 m-1 bg-text-prim text-white rounded-2xl shadow-lg hover:bg-phoenix transition-colors flex-shrink-0 group"
        >
          <ArrowUp className="w-6 h-6 group-hover:-translate-y-1 transition-transform" />
        </button>
      </div>
    </div>
  )
}
