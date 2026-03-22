'use client'

import { TrendingUp, TrendingDown, Eye, EyeOff } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { CryptoAsset } from '@/lib/types'
import { cn } from '@/lib/utils'

interface WatchlistProps {
  assets: CryptoAsset[]
  watchlistIds: string[]
  onSelectAsset: (asset: CryptoAsset) => void
}

export function Watchlist({ assets, watchlistIds, onSelectAsset }: WatchlistProps) {
  const watchlistedAssets = assets.filter((a) => watchlistIds.includes(a.id))

  return (
    <Card className="border-border/50 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Eye className="h-4 w-4 text-primary" />
            Watchlist
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            {watchlistedAssets.length} assets
          </span>
        </div>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {watchlistedAssets.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <EyeOff className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No assets in watchlist</p>
            <p className="text-xs text-muted-foreground">
              Click the star icon on any asset to add it
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-1 px-4 pb-4">
              {watchlistedAssets.map((asset) => {
                const isPositive = asset.change24h >= 0
                return (
                  <Button
                    key={asset.id}
                    variant="ghost"
                    className="w-full justify-between px-3 py-6 hover:bg-accent"
                    onClick={() => onSelectAsset(asset)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {asset.symbol.slice(0, 2)}
                      </div>
                      <div className="text-left">
                        <div className="font-medium">{asset.symbol}</div>
                        <div className="text-xs text-muted-foreground">{asset.name}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        ${asset.price < 1 ? asset.price.toFixed(4) : asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div
                        className={cn(
                          'flex items-center justify-end gap-1 text-xs',
                          isPositive ? 'text-success' : 'text-danger'
                        )}
                      >
                        {isPositive ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {isPositive ? '+' : ''}
                        {asset.change24h.toFixed(2)}%
                      </div>
                    </div>
                  </Button>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
