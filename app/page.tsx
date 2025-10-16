"use client"

import { useState, useEffect } from "react"
import { Clock } from "@/components/clock"
import { AlarmPanel } from "@/components/alarm-panel"
import { TimezoneSelector } from "@/components/timezone-selector"
import { ClockInfo } from "@/components/clock-info"

export default function Home() {
  const [timezone, setTimezone] = useState("UTC")
  const [time, setTime] = useState({
    hour: 12,
    minute: 0,
    second: 0,
    hour24: 12,
    period: "PM",
    timezone: "UTC",
  })

  useEffect(() => {
    const fetchTime = async () => {
      try {
        const response = await fetch(`/api/time?timezone=${timezone}`)
        const data = await response.json()
        if (!data.error) {
          setTime(data)
        }
      } catch (error) {
        console.error("[v0] Error fetching time:", error)
      }
    }

    fetchTime()
    const interval = setInterval(fetchTime, 1000)

    return () => clearInterval(interval)
  }, [timezone])

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">Reloj Digital</h1>
          <p className="text-slate-400 text-lg">Implementado con Lista Circular Doble</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <div className="lg:col-span-2 space-y-6">
            <Clock time={time} />
            <ClockInfo />
          </div>

          <div className="space-y-6">
            <TimezoneSelector currentTimezone={timezone} onTimezoneChange={setTimezone} />
            <AlarmPanel currentTime={time} />
          </div>
        </div>
      </div>
    </main>
  )
}
