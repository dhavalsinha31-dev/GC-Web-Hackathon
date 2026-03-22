'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  History,
  TrendingUp,
  TrendingDown,
  Trophy,
  Target,
  BarChart3,
  X,
} from 'lucide-react'
import type { Trade } from '@/lib/types'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

interface TradeHistoryProps {
  trades: Trade[]
  onCloseTrade?: (id: string) => void
}

function TradeRow({ trade, onClose }: { trade: Trade; onClose?: () => void }) {
  const isPositive = trade.pnl >= 0

  return (
    <TableRow className="hover:bg-muted/50">
      <TableCell>
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold',
              trade.type === 'LONG' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
            )}
          >
            {trade.type === 'LONG' ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
          </div>
          <div>
            <span className="font-medium">{trade.symbol}</span>
            <div className="text-xs text-muted-foreground">
              {trade.leverage}x {trade.type}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden font-mono sm:table-cell">
        ${trade.entryPrice.toLocaleString()}
      </TableCell>
      <TableCell className="hidden font-mono md:table-cell">
        ${trade.currentPrice.toLocaleString()}
      </TableCell>
      <TableCell className="font-mono">{trade.amount}</TableCell>
      <TableCell>
        <div className={cn('font-mono font-medium', isPositive ? 'text-success' : 'text-danger')}>
          {isPositive ? '+' : ''}${trade.pnl.toFixed(2)}
          <div className="text-xs">
            ({isPositive ? '+' : ''}{trade.pnlPercent.toFixed(2)}%)
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge
          variant="outline"
          className={cn(
            trade.status === 'OPEN' && 'border-success/50 text-success',
            trade.status === 'CLOSED' && 'border-muted-foreground/50 text-muted-foreground',
            trade.status === 'LIQUIDATED' && 'border-danger/50 text-danger'
          )}
        >
          {trade.status}
        </Badge>
      </TableCell>
      <TableCell className="hidden text-right text-xs text-muted-foreground lg:table-cell">
        {format(trade.timestamp, 'MMM d, HH:mm')}
      </TableCell>
      <TableCell>
        {trade.status === 'OPEN' && onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-danger"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </TableCell>
    </TableRow>
  )
}

export function TradeHistory({ trades, onCloseTrade }: TradeHistoryProps) {
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all')

  const openTrades = trades.filter((t) => t.status === 'OPEN')
  const closedTrades = trades.filter((t) => t.status !== 'OPEN')
  const filteredTrades =
    filter === 'all' ? trades : filter === 'open' ? openTrades : closedTrades

  const totalPnl = trades.reduce((sum, t) => sum + t.pnl, 0)
  const winningTrades = trades.filter((t) => t.pnl > 0).length
  const winRate = trades.length > 0 ? (winningTrades / trades.length) * 100 : 0

  return (
    <Card className="border-border/50 bg-card">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-chart-3/20">
              <History className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <CardTitle className="text-lg">Trade History</CardTitle>
              <p className="text-sm text-muted-foreground">
                {trades.length} total trades
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-1.5">
              <Trophy className="h-4 w-4 text-warning" />
              <span className="text-sm">Win Rate:</span>
              <span className="font-mono font-bold">{winRate.toFixed(1)}%</span>
            </div>
            <div
              className={cn(
                'flex items-center gap-2 rounded-lg border px-3 py-1.5',
                totalPnl >= 0
                  ? 'border-success/30 bg-success/10'
                  : 'border-danger/30 bg-danger/10'
              )}
            >
              <BarChart3
                className={cn('h-4 w-4', totalPnl >= 0 ? 'text-success' : 'text-danger')}
              />
              <span className="text-sm">Total P/L:</span>
              <span
                className={cn(
                  'font-mono font-bold',
                  totalPnl >= 0 ? 'text-success' : 'text-danger'
                )}
              >
                {totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList className="mb-4">
            <TabsTrigger value="all">
              All ({trades.length})
            </TabsTrigger>
            <TabsTrigger value="open">
              Open ({openTrades.length})
            </TabsTrigger>
            <TabsTrigger value="closed">
              Closed ({closedTrades.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-0">
            {filteredTrades.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <Target className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">No trades found</p>
                  <p className="text-sm text-muted-foreground">
                    {filter === 'open'
                      ? 'You have no open positions'
                      : filter === 'closed'
                      ? 'No closed trades yet'
                      : 'Start trading to see your history'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset</TableHead>
                      <TableHead className="hidden sm:table-cell">Entry</TableHead>
                      <TableHead className="hidden md:table-cell">Current</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>P/L</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden lg:table-cell">Time</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTrades.map((trade) => (
                      <TradeRow
                        key={trade.id}
                        trade={trade}
                        onClose={() => onCloseTrade?.(trade.id)}
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
