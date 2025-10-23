import { useEffect, useState } from 'react'
import { CryptoCard } from './CryptoCard'
import { RefreshTimer } from './RefreshTimer'
import { useCryptoData } from '../hooks/useCryptoData'
import { Loader2 } from 'lucide-react'

export function DailyPicks() {
  const { picks, loading, error, fetchPicks } = useCryptoData()
  const [nextRefresh, setNextRefresh] = useState<Date>(getNextMidnight())

  useEffect(() => {
    fetchPicks()
  }, [])

  useEffect(() => {
    const checkRefresh = setInterval(() => {
      const now = new Date()
      if (now >= nextRefresh) {
        fetchPicks()
        setNextRefresh(getNextMidnight())
      }
    }, 60000)

    return () => clearInterval(checkRefresh)
  }, [nextRefresh, fetchPicks])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6 text-center">
        <p className="text-red-300">{error}</p>
        <button
          onClick={fetchPicks}
          className="mt-4 px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div>
      <RefreshTimer nextRefresh={nextRefresh} />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {picks.map((pick) => (
          <CryptoCard key={pick.category} pick={pick} />
        ))}
      </div>
    </div>
  )
}

function getNextMidnight(): Date {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(0, 0, 0, 0)
  return tomorrow
}
