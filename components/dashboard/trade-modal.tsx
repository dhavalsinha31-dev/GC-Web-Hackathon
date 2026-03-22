'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  TrendingUp,
  TrendingDown,
  Loader2,
  AlertTriangle,
  Target,
  ShieldCheck,
} from 'lucide-react'
import type { JudgeDecision, Trade } from '@/lib/types'
import { cn } from '@/lib/utils'

interface TradeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  decision?: JudgeDecision | null
  currentPrice?: number
  symbol?: string
  onTrade: (trade: Omit<Trade, 'id' | 'currentPrice' | 'pnl' | 'pnlPercent' | 'status'>) => void
}

export function TradeModal({
  open,
  onOpenChange,
  decision,
  currentPrice = 67432.50,
  symbol = 'BTC',
  onTrade,
}: TradeModalProps) {
  const [tradeType, setTradeType] = useState<'LONG' | 'SHORT'>(
    decision?.action === 'SELL' ? 'SHORT' : 'LONG'
  )
  const [amount, setAmount] = useState('0.1')
  const [leverage, setLeverage] = useState([5])
  const [tp, setTp] = useState(decision?.takeProfit?.toString() || '')
  const [sl, setSl] = useState(decision?.stopLoss?.toString() || '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const entryPrice = decision?.entryPrice || currentPrice
  const estimatedValue = parseFloat(amount || '0') * entryPrice * leverage[0]
  const margin = parseFloat(amount || '0') * entryPrice

  const handleSubmit = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))

    onTrade({
      symbol,
      type: tradeType,
      entryPrice,
      amount: parseFloat(amount),
      leverage: leverage[0],
      timestamp: new Date(),
      tp: tp ? parseFloat(tp) : undefined,
      sl: sl ? parseFloat(sl) : undefined,
    })

    setIsSubmitting(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Execute Trade - {symbol}/USDT
          </DialogTitle>
          <DialogDescription>
            {decision
              ? 'Pre-filled with AI Judge recommendation'
              : 'Configure your trade parameters'}
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={tradeType}
          onValueChange={(v) => setTradeType(v as 'LONG' | 'SHORT')}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger
              value="LONG"
              className="gap-2 data-[state=active]:bg-success/20 data-[state=active]:text-success"
            >
              <TrendingUp className="h-4 w-4" />
              Long
            </TabsTrigger>
            <TabsTrigger
              value="SHORT"
              className="gap-2 data-[state=active]:bg-danger/20 data-[state=active]:text-danger"
            >
              <TrendingDown className="h-4 w-4" />
              Short
            </TabsTrigger>
          </TabsList>

          <TabsContent value={tradeType} className="mt-4 space-y-4">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Entry Price</span>
                <span className="font-mono font-bold">
                  ${entryPrice.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount ({symbol})</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-muted/50 font-mono"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Leverage</Label>
                <Badge variant="outline" className="font-mono">
                  {leverage[0]}x
                </Badge>
              </div>
              <Slider
                value={leverage}
                onValueChange={setLeverage}
                min={1}
                max={20}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1x</span>
                <span>20x</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tp" className="flex items-center gap-1 text-success">
                  <Target className="h-3 w-3" />
                  Take Profit
                </Label>
                <Input
                  id="tp"
                  type="number"
                  placeholder="Optional"
                  value={tp}
                  onChange={(e) => setTp(e.target.value)}
                  className="bg-muted/50 font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sl" className="flex items-center gap-1 text-danger">
                  <ShieldCheck className="h-3 w-3" />
                  Stop Loss
                </Label>
                <Input
                  id="sl"
                  type="number"
                  placeholder="Optional"
                  value={sl}
                  onChange={(e) => setSl(e.target.value)}
                  className="bg-muted/50 font-mono"
                />
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Margin Required</span>
                <span className="font-mono">${margin.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Position Value</span>
                <span className="font-mono">${estimatedValue.toLocaleString()}</span>
              </div>
            </div>

            {leverage[0] >= 10 && (
              <div className="flex items-start gap-2 rounded-lg border border-warning/50 bg-warning/10 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                <p className="text-xs text-warning">
                  High leverage increases liquidation risk. Trade responsibly.
                </p>
              </div>
            )}

            <Button
              className={cn(
                'w-full',
                tradeType === 'LONG'
                  ? 'bg-success text-success-foreground hover:bg-success/90'
                  : 'bg-danger text-danger-foreground hover:bg-danger/90'
              )}
              onClick={handleSubmit}
              disabled={!amount || parseFloat(amount) <= 0 || isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : tradeType === 'LONG' ? (
                <TrendingUp className="mr-2 h-4 w-4" />
              ) : (
                <TrendingDown className="mr-2 h-4 w-4" />
              )}
              {isSubmitting ? 'Executing...' : `Open ${tradeType} Position`}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
