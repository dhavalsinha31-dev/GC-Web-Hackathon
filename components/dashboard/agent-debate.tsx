'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Brain,
  Shield,
  Flame,
  LineChart,
  MessageSquare,
  Loader2,
  Play,
  RotateCcw,
} from 'lucide-react'
import type { AgentMessage } from '@/lib/types'
import { agentMessages as initialMessages } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface AgentDebateProps {
  symbol?: string
  onDebateComplete?: () => void
}

const agentConfig = {
  conservative: {
    name: 'Conservative',
    icon: Shield,
    color: 'text-blue-400',
    bgColor: 'bg-blue-400/10',
    borderColor: 'border-blue-400/30',
    description: 'Risk-averse, focuses on capital preservation',
  },
  aggressive: {
    name: 'Aggressive',
    icon: Flame,
    color: 'text-orange-400',
    bgColor: 'bg-orange-400/10',
    borderColor: 'border-orange-400/30',
    description: 'High-risk, high-reward strategies',
  },
  technical: {
    name: 'Technical Analyst',
    icon: LineChart,
    color: 'text-chart-3',
    bgColor: 'bg-chart-3/10',
    borderColor: 'border-chart-3/30',
    description: 'Chart patterns, indicators, and volume analysis',
  },
  judge: {
    name: 'Judge Agent',
    icon: Brain,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/30',
    description: 'Synthesizes all inputs into final decision',
  },
}

function AgentMessage({ message }: { message: AgentMessage }) {
  const config = agentConfig[message.agent]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'rounded-lg border p-4 transition-all',
        config.bgColor,
        config.borderColor
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
            config.bgColor
          )}
        >
          <Icon className={cn('h-5 w-5', config.color)} />
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={cn('font-semibold', config.color)}>
                {config.name}
              </span>
              {message.sentiment && (
                <Badge
                  variant="outline"
                  className={cn(
                    'text-xs',
                    message.sentiment === 'bullish' &&
                      'border-success/50 text-success',
                    message.sentiment === 'bearish' &&
                      'border-danger/50 text-danger',
                    message.sentiment === 'neutral' &&
                      'border-muted-foreground/50 text-muted-foreground'
                  )}
                >
                  {message.sentiment}
                </Badge>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(message.timestamp, { addSuffix: true })}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-foreground/90">
            {message.content}
          </p>
        </div>
      </div>
    </div>
  )
}

export function AgentDebate({ symbol = 'BTC', onDebateComplete }: AgentDebateProps) {
  const [messages, setMessages] = useState<AgentMessage[]>([])
  const [isDebating, setIsDebating] = useState(false)
  const [currentAgent, setCurrentAgent] = useState<string | null>(null)

  const startDebate = async () => {
    setIsDebating(true)
    setMessages([])

    for (let i = 0; i < initialMessages.length; i++) {
      setCurrentAgent(initialMessages[i].agent)
      await new Promise((resolve) => setTimeout(resolve, 1500))
      setMessages((prev) => [...prev, { ...initialMessages[i], id: String(i + 1) }])
    }

    setCurrentAgent(null)
    setIsDebating(false)
    onDebateComplete?.()
  }

  const resetDebate = () => {
    setMessages([])
    setCurrentAgent(null)
    setIsDebating(false)
  }

  return (
    <Card className="border-border/50 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">AI Agent Debate Room</CardTitle>
              <p className="text-sm text-muted-foreground">
                Multi-agent analysis for {symbol}/USDT
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {messages.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={resetDebate}
                disabled={isDebating}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            )}
            <Button
              size="sm"
              onClick={startDebate}
              disabled={isDebating}
              className="bg-primary text-primary-foreground"
            >
              {isDebating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Debating...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Start Debate
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="mb-4 flex flex-wrap gap-2">
          {Object.entries(agentConfig)
            .filter(([key]) => key !== 'judge')
            .map(([key, config]) => {
              const Icon = config.icon
              return (
                <div
                  key={key}
                  className={cn(
                    'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all',
                    config.borderColor,
                    currentAgent === key && 'ring-2 ring-primary'
                  )}
                >
                  <Icon className={cn('h-3.5 w-3.5', config.color)} />
                  <span className={config.color}>{config.name}</span>
                  {currentAgent === key && (
                    <Loader2 className="h-3 w-3 animate-spin text-primary" />
                  )}
                </div>
              )
            })}
        </div>

        <ScrollArea className="h-[400px] pr-4">
          {messages.length === 0 && !isDebating ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Brain className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">No debate in progress</p>
                <p className="text-sm text-muted-foreground">
                  Click &quot;Start Debate&quot; to begin AI agent analysis
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message) => (
                <AgentMessage key={message.id} message={message} />
              ))}
              {isDebating && currentAgent && (
                <div
                  className={cn(
                    'flex items-center gap-3 rounded-lg border p-4',
                    agentConfig[currentAgent as keyof typeof agentConfig].bgColor,
                    agentConfig[currentAgent as keyof typeof agentConfig].borderColor
                  )}
                >
                  <Loader2
                    className={cn(
                      'h-5 w-5 animate-spin',
                      agentConfig[currentAgent as keyof typeof agentConfig].color
                    )}
                  />
                  <span className="text-sm text-muted-foreground">
                    {agentConfig[currentAgent as keyof typeof agentConfig].name} is
                    analyzing...
                  </span>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
