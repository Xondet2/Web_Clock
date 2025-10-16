"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Info, ChevronDown, ChevronUp } from "lucide-react"

export function ClockInfo() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [clockStructure, setClockStructure] = useState<any>(null)

  useEffect(() => {
    const fetchStructure = async () => {
      try {
        const response = await fetch("/api/clock-structure")
        const data = await response.json()
        setClockStructure(data)
      } catch (error) {
        console.error("[v0] Error fetching clock structure:", error)
      }
    }

    fetchStructure()
  }, [])

  return (
    <Card className="p-6 bg-slate-800/50 border-slate-700 backdrop-blur">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-semibold text-white">Estructura de Datos</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-slate-300 hover:text-white"
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </Button>
        </div>

        <div className="text-slate-300 space-y-2">
          <p className="text-sm leading-relaxed">
            Este reloj utiliza una <span className="text-amber-400 font-semibold">Lista Circular Doble</span> para
            representar las horas, minutos y segundos.
          </p>
        </div>

        {isExpanded && clockStructure && (
          <div className="space-y-4 pt-4 border-t border-slate-700">
            <div>
              <h4 className="text-white font-semibold mb-2">Características:</h4>
              <ul className="text-sm text-slate-300 space-y-1 list-disc list-inside">
                <li>
                  Cada nodo tiene punteros <code className="text-amber-400">next</code> y{" "}
                  <code className="text-amber-400">prev</code>
                </li>
                <li>El último nodo apunta al primero (circular)</li>
                <li>Permite recorrido bidireccional</li>
                <li>Ideal para representar ciclos como el tiempo</li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-2">Horas en la lista:</h4>
              <div className="bg-slate-900/50 p-3 rounded font-mono text-sm text-amber-400">
                {clockStructure.hours?.join(" → ")} → (circular)
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-2">Minutos/Segundos (muestra):</h4>
              <div className="bg-slate-900/50 p-3 rounded font-mono text-sm text-amber-400">
                {clockStructure.minutes_sample?.join(" → ")} → ... → 59 → (circular)
              </div>
            </div>

            <div className="text-xs text-slate-400 italic">{clockStructure.description}</div>
          </div>
        )}
      </div>
    </Card>
  )
}
