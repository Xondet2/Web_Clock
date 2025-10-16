"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Globe } from "lucide-react"

interface TimezoneSelectorProps {
  currentTimezone: string
  onTimezoneChange: (timezone: string) => void
}

export function TimezoneSelector({ currentTimezone, onTimezoneChange }: TimezoneSelectorProps) {
  const [timezones, setTimezones] = useState<string[]>([])

  useEffect(() => {
    const fetchTimezones = async () => {
      try {
        const response = await fetch("/api/timezones")
        const data = await response.json()
        setTimezones(data.timezones || [])
      } catch (error) {
        console.error("[v0] Error fetching timezones:", error)
      }
    }

    fetchTimezones()
  }, [])

  return (
    <Card className="p-6 bg-slate-800/50 border-slate-700 backdrop-blur">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-semibold text-white">Zona Horaria</h3>
        </div>

        <div className="space-y-2">
          <Label htmlFor="timezone" className="text-slate-300">
            Seleccionar zona horaria
          </Label>
          <Select value={currentTimezone} onValueChange={onTimezoneChange}>
            <SelectTrigger id="timezone" className="bg-slate-900/50 border-slate-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700">
              {timezones.map((tz) => (
                <SelectItem key={tz} value={tz} className="text-white hover:bg-slate-800">
                  {tz.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="text-sm text-slate-400 mt-4">
          <p>
            Zona actual: <span className="text-amber-400 font-semibold">{currentTimezone}</span>
          </p>
        </div>
      </div>
    </Card>
  )
}
