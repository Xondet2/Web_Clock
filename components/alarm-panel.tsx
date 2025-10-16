"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Bell, Plus, Trash2, BellOff } from "lucide-react"

interface Alarm {
  id: number
  hour: number
  minute: number
  label: string
  enabled: boolean
}

interface AlarmPanelProps {
  currentTime: {
    hour24: number
    minute: number
  }
}

export function AlarmPanel({ currentTime }: AlarmPanelProps) {
  const [alarms, setAlarms] = useState<Alarm[]>([])
  const [newAlarmHour, setNewAlarmHour] = useState("12")
  const [newAlarmMinute, setNewAlarmMinute] = useState("00")
  const [newAlarmLabel, setNewAlarmLabel] = useState("")
  const [triggeredAlarms, setTriggeredAlarms] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchAlarms()
    if (Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  useEffect(() => {
    alarms.forEach((alarm) => {
      const alarmKey = `${alarm.id}-${currentTime.hour24}-${currentTime.minute}`

      if (alarm.enabled && alarm.hour === currentTime.hour24 && alarm.minute === currentTime.minute) {
        // Check if this alarm hasn't been triggered yet for this minute
        setTriggeredAlarms((prev) => {
          if (!prev.has(alarmKey)) {
            // Trigger alarm notification
            if (Notification.permission === "granted") {
              const notification = new Notification("⏰ Alarma - WebClock", {
                body: alarm.label || "Es hora!",
                icon: "/favicon.ico",
                tag: alarmKey,
                requireInteraction: true,
              })

              // Play notification sound (optional)
              const audio = new Audio("/notification.mp3")
              audio.play().catch(() => {
                console.log("Audio playback not available")
              })

              // Auto-close notification after 10 seconds
              setTimeout(() => notification.close(), 10000)
            } else {
              // Fallback alert if notifications are not permitted
              alert(`⏰ Alarma: ${alarm.label || "Es hora!"}`)
            }

            // Mark this alarm as triggered
            return new Set(prev).add(alarmKey)
          }
          return prev
        })
      }
    })

    // Clean up old triggered alarms (keep only current minute)
    setTriggeredAlarms((prev) => {
      const newSet = new Set<string>()
      prev.forEach((key) => {
        const [, hour, minute] = key.split("-")
        if (Number.parseInt(hour) === currentTime.hour24 && Number.parseInt(minute) === currentTime.minute) {
          newSet.add(key)
        }
      })
      return newSet
    })
  }, [currentTime, alarms])

  const fetchAlarms = async () => {
    try {
      const response = await fetch("/api/alarms")
      const data = await response.json()
      setAlarms(data.alarms || [])
    } catch (error) {
      console.error("Error fetching alarms:", error)
    }
  }

  const addAlarm = async () => {
    try {
      const hour = Number.parseInt(newAlarmHour)
      const minute = Number.parseInt(newAlarmMinute)

      if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        alert("Hora o minuto inválido")
        return
      }

      const response = await fetch("/api/alarms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hour,
          minute,
          label: newAlarmLabel || "Alarma",
        }),
      })

      if (response.ok) {
        fetchAlarms()
        setNewAlarmLabel("")

        // Request notification permission
        if (Notification.permission === "default") {
          await Notification.requestPermission()
        }
      }
    } catch (error) {
      console.error("Error adding alarm:", error)
    }
  }

  const deleteAlarm = async (id: number) => {
    try {
      await fetch(`/api/alarms/${id}`, { method: "DELETE" })
      fetchAlarms()
    } catch (error) {
      console.error("Error deleting alarm:", error)
    }
  }

  const toggleAlarm = async (alarm: Alarm) => {
    try {
      // Update locally first for immediate UI feedback
      setAlarms((prev) => prev.map((a) => (a.id === alarm.id ? { ...a, enabled: !a.enabled } : a)))

      // Send update to backend
      await fetch(`/api/alarms/${alarm.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !alarm.enabled }),
      })
    } catch (error) {
      console.error("Error toggling alarm:", error)
      // Revert on error
      fetchAlarms()
    }
  }

  return (
    <Card className="p-6 bg-slate-800/50 border-slate-700 backdrop-blur">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-semibold text-white">Alarmas</h3>
        </div>

        {/* Add new alarm */}
        <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg">
          <Label className="text-slate-300">Nueva Alarma</Label>

          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                type="number"
                min="0"
                max="23"
                value={newAlarmHour}
                onChange={(e) => setNewAlarmHour(e.target.value)}
                placeholder="Hora (0-23)"
                className="bg-slate-800 border-slate-600 text-white"
              />
            </div>
            <div className="flex-1">
              <Input
                type="number"
                min="0"
                max="59"
                value={newAlarmMinute}
                onChange={(e) => setNewAlarmMinute(e.target.value)}
                placeholder="Minuto"
                className="bg-slate-800 border-slate-600 text-white"
              />
            </div>
          </div>

          <Input
            value={newAlarmLabel}
            onChange={(e) => setNewAlarmLabel(e.target.value)}
            placeholder="Etiqueta (opcional)"
            className="bg-slate-800 border-slate-600 text-white"
          />

          <Button onClick={addAlarm} className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900">
            <Plus className="w-4 h-4 mr-2" />
            Agregar Alarma
          </Button>
        </div>

        {/* Alarm list */}
        <div className="space-y-2">
          {alarms.length === 0 ? (
            <p className="text-slate-400 text-center py-4">No hay alarmas configuradas</p>
          ) : (
            alarms.map((alarm) => (
              <div
                key={alarm.id}
                className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                  alarm.enabled ? "bg-slate-900/50" : "bg-slate-900/20 opacity-60"
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <Switch
                    checked={alarm.enabled}
                    onCheckedChange={() => toggleAlarm(alarm)}
                    className="data-[state=checked]:bg-amber-500"
                  />
                  <div>
                    <div
                      className={`font-semibold font-mono text-lg ${alarm.enabled ? "text-white" : "text-slate-500"}`}
                    >
                      {String(alarm.hour).padStart(2, "0")}:{String(alarm.minute).padStart(2, "0")}
                    </div>
                    <div className="text-slate-400 text-sm flex items-center gap-1">
                      {alarm.enabled ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
                      {alarm.label}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteAlarm(alarm.id)}
                  className="text-red-400 hover:text-red-300 hover:bg-red-950/50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  )
}
