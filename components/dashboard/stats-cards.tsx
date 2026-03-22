'use client'

import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, TrendingDown, Activity, Wallet, BarChart3, Percent } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsCardsProps {
  totalPnl: number
  winRate: number
  openPositions: number
  portfolioValue: number
}

export function StatsCards({
  totalPnl,
  winRate,
  openPositions,
  portfolioValue,
}: StatsCardsProps) {
  const stats = [
    {
      label: 'Portfolio Value',
      value: `$${portfolioValue.toLocaleString()}`,
      change: '+12.4%',
      isPositive: true,
      icon: Wallet,
      iconColor: 'text-primary',
      iconBg: 'bg-primary/20',
    },
    {
      label: 'Total P/L',
      value: `${totalPnl >= 0 ? '+' : ''}$${totalPnl.toFixed(2)}`,
      change: totalPnl >= 0 ? '+' : '',
      isPositive: totalPnl >= 0,
      icon: BarChart3,
      iconColor: totalPnl >= 0 ? 'text-success' : 'text-danger',
      iconBg: totalPnl >= 0 ? 'bg-success/20' : 'bg-danger/20',
    },
    {
      label: 'Win Rate',
      value: `${winRate.toFixed(1)}%`,
      change: '',
      isPositive: winRate >= 50,
      icon: Percent,
      iconColor: winRate >= 50 ? 'text-success' : 'text-warning',
      iconBg: winRate >= 50 ? 'bg-success/20' : 'bg-warning/20',
    },
    {
      label: 'Open Positions',
      value: openPositions.toString(),
      change: '',
      isPositive: true,
      icon: Activity,
      iconColor: 'text-chart-3',
      iconBg: 'bg-chart-3/20',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.label} className="border-border/50 bg-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full',
                    stat.iconBg
                  )}
                >
                  <Icon className={cn('h-5 w-5', stat.iconColor)} />
                </div>
                {stat.change && (
                  <div
                    className={cn(
                      'flex items-center gap-1 text-xs',
                      stat.isPositive ? 'text-success' : 'text-danger'
                    )}
                  >
                    {stat.isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {stat.change}
                  </div>
                )}
              </div>
              <div className="mt-3">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
