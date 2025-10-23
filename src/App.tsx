import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { DailyPicks } from './components/DailyPicks'
import { VotingSection } from './components/VotingSection'
import { Leaderboard } from './components/Leaderboard'
import { Sparkles } from 'lucide-react'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="bg-purple-500 p-3 rounded-xl">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Daily Crypto Picks</h1>
              <p className="text-purple-200 text-sm">AI-powered recommendations updated daily</p>
            </div>
          </div>
          <WalletMultiButton />
        </header>

        <DailyPicks />

        <div className="mt-12">
          <VotingSection />
        </div>

        <div className="mt-12">
          <Leaderboard />
        </div>

        <footer className="mt-16 text-center text-purple-300 text-sm">
          <p>© 2025. Made using <span className="text-purple-400 font-semibold">AImpact</span></p>
        </footer>
      </div>
    </div>
  )
}

export default App
