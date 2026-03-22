'use client'

import { TrendingUp, TrendingDown, Star } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { CryptoAsset } from '@/lib/types'
import { cn } from '@/lib/utils'

interface CryptoCardProps {
  asset: CryptoAsset
  isWatchlisted?: boolean
  onToggleWatchlist?: (id: string) => void
  onClick?: () => void
}

function formatNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
  return `$${num.toLocaleString()}`
}

function MiniChart({ data, isPositive }: { data: number[]; isPositive: boolean }) {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * 80
      const y = 24 - ((value - min) / range) * 20
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg className="h-8 w-20" viewBox="0 0 80 28">
      <polyline
        fill="none"
        stroke={isPositive ? 'oklch(0.75 0.18 145)' : 'oklch(0.6 0.2 25)'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  )
}

export function CryptoCard({
  asset,
  isWatchlisted = false,
  onToggleWatchlist,
  onClick,
}: CryptoCardProps) {
  const isPositive = asset.change24h >= 0

  return (
    <Card
      className={cn(
        'group cursor-pointer border-border/50 bg-card transition-all hover:border-primary/50 hover:bg-accent/50',
        onClick && 'cursor-pointer'
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {asset.symbol.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{asset.symbol}</span>
                <span className="text-xs text-muted-foreground">{asset.name}</span>
              </div>
              <span className="text-lg font-bold">
                ${asset.price < 1 ? asset.price.toFixed(4) : asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100',
              isWatchlisted && 'opacity-100'
            )}
            onClick={(e) => {
              e.stopPropagation()
              onToggleWatchlist?.(asset.id)
            }}
          >
            <Star
              className={cn(
                'h-4 w-4',
                isWatchlisted ? 'fill-warning text-warning' : 'text-muted-foreground'
              )}
            />
          </Button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {isPositive ? (
              <TrendingUp className="h-4 w-4 text-success" />
            ) : (
              <TrendingDown className="h-4 w-4 text-danger" />
            )}
            <span
              className={cn(
                'text-sm font-medium',
                isPositive ? 'text-success' : 'text-danger'
              )}
            >
              {isPositive ? '+' : ''}
              {asset.change24h.toFixed(2)}%
            </span>
          </div>
          <MiniChart data={asset.sparkline} isPositive={isPositive} />
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 text-xs text-muted-foreground">
          <span>Vol: {formatNumber(asset.volume24h)}</span>
          <span>MCap: {formatNumber(asset.marketCap)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
