'use client'

import { useState, useCallback } from 'react'
import { Header } from '@/components/dashboard/header'
import { CryptoCard } from '@/components/dashboard/crypto-card'
import { Watchlist } from '@/components/dashboard/watchlist'
import { PriceChart } from '@/components/dashboard/price-chart'
import { AgentDebate } from '@/components/dashboard/agent-debate'
import { JudgeDecisionCard } from '@/components/dashboard/judge-decision'
import { TradeModal } from '@/components/dashboard/trade-modal'
import { TradeHistory } from '@/components/dashboard/trade-history'
import { AuthModal } from '@/components/dashboard/auth-modal'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cryptoAssets, mockTrades } from '@/lib/mock-data'
import type { CryptoAsset, Trade, JudgeDecision } from '@/lib/types'
import {
  LayoutDashboard,
  Brain,
  History,
  Plus,
} from 'lucide-react'

export default function Dashboard() {
  const [selectedAsset, setSelectedAsset] = useState<CryptoAsset>(cryptoAssets[0])
  const [watchlistIds, setWatchlistIds] = useState<string[]>(['btc', 'eth', 'sol'])
  const [trades, setTrades] = useState<Trade[]>(mockTrades)
  const [isDebateComplete, setIsDebateComplete] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [tradeModalOpen, setTradeModalOpen] = useState(false)
  const [currentDecision, setCurrentDecision] = useState<JudgeDecision | null>(null)
  const [activeTab, setActiveTab] = useState('dashboard')

  const toggleWatchlist = useCallback((id: string) => {
    setWatchlistIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }, [])

  const handleTrade = useCallback(
    (tradeData: Omit<Trade, 'id' | 'currentPrice' | 'pnl' | 'pnlPercent' | 'status'>) => {
      const newTrade: Trade = {
        ...tradeData,
        id: String(Date.now()),
        currentPrice: tradeData.entryPrice,
        pnl: 0,
        pnlPercent: 0,
        status: 'OPEN',
      }
      setTrades((prev) => [newTrade, ...prev])
    },
    []
  )

  const handleCloseTrade = useCallback((id: string) => {
    setTrades((prev) =>
      prev.map((trade) =>
        trade.id === id ? { ...trade, status: 'CLOSED' as const } : trade
      )
    )
  }, [])

  const handleExecuteFromDecision = useCallback((decision: JudgeDecision) => {
    setCurrentDecision(decision)
    setTradeModalOpen(true)
  }, [])

  const openTrades = trades.filter((t) => t.status === 'OPEN')
  const totalPnl = trades.reduce((sum, t) => sum + t.pnl, 0)
  const winRate =
    trades.length > 0
      ? (trades.filter((t) => t.pnl > 0).length / trades.length) * 100
      : 0

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => setAuthModalOpen(true)} />

      <main className="container mx-auto px-4 py-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Trading Dashboard</h1>
            <p className="text-muted-foreground">
              AI-powered multi-agent crypto trading intelligence
            </p>
          </div>
          <Button
            className="gap-2 bg-primary text-primary-foreground"
            onClick={() => {
              setCurrentDecision(null)
              setTradeModalOpen(true)
            }}
          >
            <Plus className="h-4 w-4" />
            New Trade
          </Button>
        </div>

        <StatsCards
          totalPnl={totalPnl}
          winRate={winRate}
          openPositions={openTrades.length}
          portfolioValue={124532.8}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="mb-6">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="ai-agents" className="gap-2">
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">AI Agents</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">Trade History</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-0">
            <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
              <div className="space-y-6">
                <PriceChart asset={selectedAsset} />

                <div>
                  <h2 className="mb-4 text-lg font-semibold">Markets</h2>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cryptoAssets.map((asset) => (
                      <CryptoCard
                        key={asset.id}
                        asset={asset}
                        isWatchlisted={watchlistIds.includes(asset.id)}
                        onToggleWatchlist={toggleWatchlist}
                        onClick={() => setSelectedAsset(asset)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <Watchlist
                  assets={cryptoAssets}
                  watchlistIds={watchlistIds}
                  onSelectAsset={setSelectedAsset}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="ai-agents" className="mt-0">
            <div className="grid gap-6 lg:grid-cols-2">
              <AgentDebate
                symbol={selectedAsset?.symbol}
                onDebateComplete={() => setIsDebateComplete(true)}
              />
              <JudgeDecisionCard
                isDebateComplete={isDebateComplete}
                onExecuteTrade={handleExecuteFromDecision}
              />
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-0">
            <TradeHistory trades={trades} onCloseTrade={handleCloseTrade} />
          </TabsContent>
        </Tabs>
      </main>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
      <TradeModal
        open={tradeModalOpen}
        onOpenChange={setTradeModalOpen}
        decision={currentDecision}
        currentPrice={selectedAsset?.price}
        symbol={selectedAsset?.symbol}
        onTrade={handleTrade}
      />
    </div>
  )
}
