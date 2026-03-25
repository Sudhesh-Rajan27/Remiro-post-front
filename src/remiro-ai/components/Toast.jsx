// src/components/Toast.jsx
import { CheckCircle } from 'lucide-react'

export default function Toast({ message, show }) {
  return (
    <div className={`toast ${show ? 'show' : ''}`}>
      <CheckCircle className="w-5 h-5 text-emerald-500" />
      <span>{message || 'Action Completed'}</span>
    </div>
  )
}
