// src/components/ObservationToast.jsx
import { Eye } from 'lucide-react'

export default function ObservationToast({ message, show }) {
  return (
    <div className={`observation-toast ${show ? 'show' : ''}`}>
      <div className="flex items-center gap-2 mb-2">
        <Eye className="w-4 h-4 text-dawn" />
        <span className="text-xs font-bold text-text-sec uppercase tracking-widest">Remiro Observation</span>
      </div>
      <p className="text-sm font-heading leading-relaxed text-text-prim">{message}</p>
    </div>
  )
}
