import { useCallback, useEffect, useRef, useState } from 'react'

export function useToastMessage(duration = 2500) {
  const [message, setMessage] = useState<string | null>(null)
  const timer = useRef<number>()
  const show = useCallback(
    (msg: string) => {
      window.clearTimeout(timer.current)
      setMessage(msg)
      timer.current = window.setTimeout(() => setMessage(null), duration)
    },
    [duration],
  )
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return { message, show }
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {message && <div className="toast">{message}</div>}
    </div>
  )
}
