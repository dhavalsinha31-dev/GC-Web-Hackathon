'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart3, CandlestickChart, TrendingUp, TrendingDown } from 'lucide-react'
import type { CryptoAsset } from '@/lib/types'
import { cn } from '@/lib/utils'

interface PriceChartProps {
  asset: CryptoAsset | null
}

const timeframes = ['1H', '4H', '1D', '1W', '1M']

function generateCandlestickData(basePrice: number, count: number) {
  const data = []
  let currentPrice = basePrice * 0.95

  for (let i = 0; i < count; i++) {
    const volatility = currentPrice * 0.02
    const open = currentPrice
    const close = open + (Math.random() - 0.45) * volatility
    const high = Math.max(open, close) + Math.random() * volatility * 0.5
    const low = Math.min(open, close) - Math.random() * volatility * 0.5

    data.push({ open, high, low, close })
    currentPrice = close
  }

  return data
}

function CandlestickChartView({ asset }: { asset: CryptoAsset }) {
  const candles = generateCandlestickData(asset.price, 30)
  const maxPrice = Math.max(...candles.map((c) => c.high))
  const minPrice = Math.min(...candles.map((c) => c.low))
  const priceRange = maxPrice - minPrice

  return (
    <svg className="h-full w-full" viewBox="0 0 600 200" preserveAspectRatio="none">
      {candles.map((candle, index) => {
        const x = (index / candles.length) * 580 + 10
        const width = 580 / candles.length - 4
        const isGreen = candle.close >= candle.open

        const highY = ((maxPrice - candle.high) / priceRange) * 180 + 10
        const lowY = ((maxPrice - candle.low) / priceRange) * 180 + 10
        const openY = ((maxPrice - candle.open) / priceRange) * 180 + 10
        const closeY = ((maxPrice - candle.close) / priceRange) * 180 + 10

        const bodyTop = Math.min(openY, closeY)
        const bodyHeight = Math.abs(closeY - openY) || 1

        return (
          <g key={index}>
            <line
              x1={x + width / 2}
              y1={highY}
              x2={x + width / 2}
              y2={lowY}
              stroke={isGreen ? 'oklch(0.75 0.18 145)' : 'oklch(0.6 0.2 25)'}
              strokeWidth="1"
            />
            <rect
              x={x}
              y={bodyTop}
              width={width}
              height={bodyHeight}
              fill={isGreen ? 'oklch(0.75 0.18 145)' : 'oklch(0.6 0.2 25)'}
              rx="1"
            />
          </g>
        )
      })}
    </svg>
  )
}

function LineChartView({ asset }: { asset: CryptoAsset }) {
  const extendedData = []
  let price = asset.price * 0.9

  for (let i = 0; i < 50; i++) {
    price = price + (Math.random() - 0.48) * price * 0.02
    extendedData.push(price)
  }

  const minPrice = Math.min(...extendedData)
  const maxPrice = Math.max(...extendedData)
  const priceRange = maxPrice - minPrice

  const points = extendedData
    .map((price, index) => {
      const x = (index / (extendedData.length - 1)) * 580 + 10
      const y = ((maxPrice - price) / priceRange) * 180 + 10
      return `${x},${y}`
    })
    .join(' ')

  const areaPath = `M10,190 L10,${((maxPrice - extendedData[0]) / priceRange) * 180 + 10} ${points} L590,190 Z`

  return (
    <svg className="h-full w-full" viewBox="0 0 600 200" preserveAspectRatio="none">
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.75 0.18 145)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="oklch(0.75 0.18 145)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#areaGradient)" />
      <polyline
        fill="none"
        stroke="oklch(0.75 0.18 145)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  )
}

export function PriceChart({ asset }: PriceChartProps) {
  const [chartType, setChartType] = useState<'candle' | 'line'>('candle')
  const [timeframe, setTimeframe] = useState('1D')

  if (!asset) {
    return (
      <Card className="border-border/50 bg-card">
        <CardContent className="flex h-[400px] items-center justify-center">
          <p className="text-muted-foreground">Select an asset to view chart</p>
        </CardContent>
      </Card>
    )
  }

  const isPositive = asset.change24h >= 0

  return (
    <Card className="border-border/50 bg-card">
      <CardHeader className="pb-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
              {asset.symbol.slice(0, 2)}
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                {asset.symbol}/USDT
                <span className="text-sm font-normal text-muted-foreground">
                  {asset.name}
                </span>
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">
                  ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span
                  className={cn(
                    'flex items-center gap-1 text-sm font-medium',
                    isPositive ? 'text-success' : 'text-danger'
                  )}
                >
                  {isPositive ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                  {isPositive ? '+' : ''}
                  {asset.change24h.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-border bg-muted/50 p-1">
              <Button
                variant={chartType === 'candle' ? 'secondary' : 'ghost'}
                size="sm"
                className="gap-1.5"
                onClick={() => setChartType('candle')}
              >
                <CandlestickChart className="h-4 w-4" />
                <span className="hidden sm:inline">Candle</span>
              </Button>
              <Button
                variant={chartType === 'line' ? 'secondary' : 'ghost'}
                size="sm"
                className="gap-1.5"
                onClick={() => setChartType('line')}
              >
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">Line</span>
              </Button>
            </div>

            <div className="flex rounded-lg border border-border bg-muted/50 p-1">
              {timeframes.map((tf) => (
                <Button
                  key={tf}
                  variant={timeframe === tf ? 'secondary' : 'ghost'}
                  size="sm"
                  className="px-2 text-xs"
                  onClick={() => setTimeframe(tf)}
                >
                  {tf}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full">
          {chartType === 'candle' ? (
            <CandlestickChartView asset={asset} />
          ) : (
            <LineChartView asset={asset} />
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
          <div>
            <span className="text-xs text-muted-foreground">24h High</span>
            <p className="font-semibold text-success">
              ${(asset.price * 1.05).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">24h Low</span>
            <p className="font-semibold text-danger">
              ${(asset.price * 0.95).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">24h Volume</span>
            <p className="font-semibold">
              {(asset.volume24h / 1e9).toFixed(2)}B
            </p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Market Cap</span>
            <p className="font-semibold">
              {(asset.marketCap / 1e12).toFixed(2)}T
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
