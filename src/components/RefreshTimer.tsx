import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'

interface RefreshTimerProps {
  nextRefresh: Date
}

export function RefreshTimer({ nextRefresh }: RefreshTimerProps) {
  const [timeLeft, setTimeLeft] = useState('')

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date()
      const diff = nextRefresh.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeLeft('Refreshing...')
        return
      }

      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)
  }, [nextRefresh])

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20 flex items-center justify-between">
      <div className="flex items-center gap-2 text-purple-200">
        <Clock className="w-5 h-5" />
        <span className="font-medium">Next refresh in:</span>
      </div>
      <div className="text-white font-bold text-lg">{timeLeft}</div>
    </div>
  )
}
