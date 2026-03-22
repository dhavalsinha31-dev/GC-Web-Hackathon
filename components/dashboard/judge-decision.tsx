'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Gavel,
  TrendingUp,
  TrendingDown,
  Target,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { judgeDecision as mockDecision } from '@/lib/mock-data'
import type { JudgeDecision } from '@/lib/types'
import { cn } from '@/lib/utils'

interface JudgeDecisionCardProps {
  isDebateComplete: boolean
  onExecuteTrade?: (decision: JudgeDecision) => void
}

export function JudgeDecisionCard({
  isDebateComplete,
  onExecuteTrade,
}: JudgeDecisionCardProps) {
  const [decision, setDecision] = useState<JudgeDecision | null>(null)
  const [isRevealing, setIsRevealing] = useState(false)

  useEffect(() => {
    if (isDebateComplete && !decision) {
      setIsRevealing(true)
      setTimeout(() => {
        setDecision(mockDecision)
        setIsRevealing(false)
      }, 2000)
    }
  }, [isDebateComplete, decision])

  if (!isDebateComplete && !decision) {
    return (
      <Card className="border-border/50 bg-card">
        <CardContent className="flex h-[300px] flex-col items-center justify-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Gavel className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">Awaiting Debate Completion</p>
            <p className="text-sm text-muted-foreground">
              The Judge Agent will provide a decision after the debate
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isRevealing) {
    return (
      <Card className="border-primary/50 bg-card">
        <CardContent className="flex h-[300px] flex-col items-center justify-center gap-4 text-center">
          <div className="relative">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/20">
              <Gavel className="h-8 w-8 animate-pulse text-primary" />
            </div>
            <Sparkles className="absolute -right-2 -top-2 h-6 w-6 animate-bounce text-primary" />
          </div>
          <div>
            <p className="font-medium">Judge Agent Analyzing...</p>
            <p className="text-sm text-muted-foreground">
              Synthesizing all agent inputs
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!decision) return null

  const riskRewardRatio = (
    (decision.takeProfit - decision.entryPrice) /
    (decision.entryPrice - decision.stopLoss)
  ).toFixed(2)

  return (
    <Card className="border-primary/50 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
              <Gavel className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Judge Agent Decision</CardTitle>
              <p className="text-sm text-muted-foreground">
                Final trading recommendation
              </p>
            </div>
          </div>
          <Badge
            className={cn(
              'text-sm',
              decision.action === 'BUY' && 'bg-success text-success-foreground',
              decision.action === 'SELL' && 'bg-danger text-danger-foreground',
              decision.action === 'HOLD' && 'bg-warning text-warning-foreground'
            )}
          >
            {decision.action === 'BUY' && <TrendingUp className="mr-1 h-4 w-4" />}
            {decision.action === 'SELL' && <TrendingDown className="mr-1 h-4 w-4" />}
            {decision.action}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-lg border border-border bg-muted/30 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
              <ArrowRight className="h-3 w-3" />
              Entry Price
            </div>
            <p className="mt-1 text-lg font-bold">
              ${decision.entryPrice.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-success">
              <Target className="h-3 w-3" />
              Take Profit
            </div>
            <p className="mt-1 text-lg font-bold text-success">
              ${decision.takeProfit.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-danger">
              <ShieldCheck className="h-3 w-3" />
              Stop Loss
            </div>
            <p className="mt-1 text-lg font-bold text-danger">
              ${decision.stopLoss.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">AI Confidence</span>
            <span className="font-medium">{decision.confidence}%</span>
          </div>
          <Progress value={decision.confidence} className="h-2" />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <span className="text-sm">Risk/Reward Ratio</span>
          </div>
          <Badge variant="outline" className="font-mono">
            1:{riskRewardRatio}
          </Badge>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Reasoning:</span>{' '}
            {decision.reasoning}
          </p>
        </div>

        <Button
          className="w-full bg-primary text-primary-foreground"
          onClick={() => onExecuteTrade?.(decision)}
        >
          <TrendingUp className="mr-2 h-4 w-4" />
          Execute Trade Based on Decision
        </Button>
      </CardContent>
    </Card>
  )
}
