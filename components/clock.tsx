"use client"

import { Card } from "@/components/ui/card"
import { ClockIcon } from "lucide-react"

interface ClockProps {
  time: {
    hour: number
    minute: number
    second: number
    hour24: number
    period: string
    timezone: string
  }
}

export function Clock({ time }: ClockProps) {
  const { hour, minute, second, hour24, period } = time

  // Calculate angles for clock hands
  const secondAngle = second * 6 - 90
  const minuteAngle = minute * 6 + second * 0.1 - 90
  const hourAngle = hour * 30 + minute * 0.5 - 90

  return (
    <Card className="p-8 bg-slate-800/50 border-slate-700 backdrop-blur">
      <div className="flex flex-col items-center gap-8">
        {/* Analog Clock */}
        <div className="relative w-80 h-80">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Clock face */}
            <circle
              cx="100"
              cy="100"
              r="95"
              fill="rgba(15, 23, 42, 0.8)"
              stroke="rgba(148, 163, 184, 0.3)"
              strokeWidth="2"
            />

            {/* Hour markers */}
            {[...Array(12)].map((_, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180)
              const x1 = 100 + 85 * Math.cos(angle)
              const y1 = 100 + 85 * Math.sin(angle)
              const x2 = 100 + 75 * Math.cos(angle)
              const y2 = 100 + 75 * Math.sin(angle)

              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(148, 163, 184, 0.5)" strokeWidth="2" />
            })}

            {/* Hour numbers */}
            {[...Array(12)].map((_, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180)
              const x = 100 + 65 * Math.cos(angle)
              const y = 100 + 65 * Math.sin(angle)

              return (
                <text
                  key={i}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-300 text-sm font-semibold"
                >
                  {i === 0 ? 12 : i}
                </text>
              )
            })}

            {/* Hour hand */}
            <line
              x1="100"
              y1="100"
              x2={100 + 40 * Math.cos((hourAngle * Math.PI) / 180)}
              y2={100 + 40 * Math.sin((hourAngle * Math.PI) / 180)}
              stroke="rgb(248, 250, 252)"
              strokeWidth="6"
              strokeLinecap="round"
              className="transition-transform duration-1000"
            />

            {/* Minute hand */}
            <line
              x1="100"
              y1="100"
              x2={100 + 60 * Math.cos((minuteAngle * Math.PI) / 180)}
              y2={100 + 60 * Math.sin((minuteAngle * Math.PI) / 180)}
              stroke="rgb(148, 163, 184)"
              strokeWidth="4"
              strokeLinecap="round"
              className="transition-transform duration-1000"
            />

            {/* Second hand */}
            <line
              x1="100"
              y1="100"
              x2={100 + 70 * Math.cos((secondAngle * Math.PI) / 180)}
              y2={100 + 70 * Math.sin((secondAngle * Math.PI) / 180)}
              stroke="rgb(251, 191, 36)"
              strokeWidth="2"
              strokeLinecap="round"
              className="transition-transform duration-1000"
            />

            {/* Center dot */}
            <circle cx="100" cy="100" r="5" fill="rgb(251, 191, 36)" />
          </svg>
        </div>

        {/* Digital Display */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <ClockIcon className="w-8 h-8 text-amber-400" />
            <div className="text-6xl font-bold text-white font-mono tracking-wider">
              {String(hour).padStart(2, "0")}:{String(minute).padStart(2, "0")}:{String(second).padStart(2, "0")}
            </div>
            <span className="text-3xl font-semibold text-slate-400 ml-2">{period}</span>
          </div>

          <div className="text-xl text-slate-400 font-mono">
            Formato 24h: {String(hour24).padStart(2, "0")}:{String(minute).padStart(2, "0")}:
            {String(second).padStart(2, "0")}
          </div>
        </div>
      </div>
    </Card>
  )
}
