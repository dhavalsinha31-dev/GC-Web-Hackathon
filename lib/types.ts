export interface CryptoAsset {
  id: string
  symbol: string
  name: string
  price: number
  change24h: number
  volume24h: number
  marketCap: number
  sparkline: number[]
}

export interface Trade {
  id: string
  symbol: string
  type: 'LONG' | 'SHORT'
  entryPrice: number
  currentPrice: number
  amount: number
  leverage: number
  pnl: number
  pnlPercent: number
  status: 'OPEN' | 'CLOSED' | 'LIQUIDATED'
  timestamp: Date
  tp?: number
  sl?: number
}

export interface AgentMessage {
  id: string
  agent: 'conservative' | 'aggressive' | 'technical' | 'judge'
  content: string
  timestamp: Date
  sentiment?: 'bullish' | 'bearish' | 'neutral'
}

export interface JudgeDecision {
  symbol: string
  action: 'BUY' | 'SELL' | 'HOLD'
  entryPrice: number
  takeProfit: number
  stopLoss: number
  confidence: number
  reasoning: string
}

export interface Notification {
  id: string
  type: 'trade' | 'alert' | 'signal' | 'system'
  title: string
  message: string
  timestamp: Date
  read: boolean
}
