"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { startWork, finishWork } from '@/lib/worker-actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { Play, Square, Clock } from 'lucide-react'
import { format } from 'date-fns'

interface CheckInSectionProps {
  workerId: string
  activeSession: any
  projects: any[]
}

export default function CheckInSection({ workerId, activeSession: initialSession, projects }: CheckInSectionProps) {
  const [selectedProject, setSelectedProject] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeSession, setActiveSession] = useState(initialSession)
  const [elapsedTime, setElapsedTime] = useState('')
  const router = useRouter()
  const { toast } = useToast()

  // Calculate elapsed time
  useEffect(() => {
    if (!activeSession) return

    const interval = setInterval(() => {
      const start = new Date(activeSession.start_time)
      const now = new Date()
      const diff = now.getTime() - start.getTime()
      
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      
      setElapsedTime(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
    }, 1000)

    return () => clearInterval(interval)
  }, [activeSession])

  const handleStartWork = async () => {
    if (!selectedProject) {
      toast({
        title: "Projekt auswählen",
        description: "Bitte wählen Sie ein Projekt aus, bevor Sie beginnen",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    const result = await startWork(workerId, selectedProject)

    if (result.success) {
      toast({
        title: "Arbeit gestartet",
        description: "Ihre Arbeitssitzung wurde erfolgreich gestartet",
      })
      router.refresh()
    } else {
      toast({
        title: "Start fehlgeschlagen",
        description: result.error || "Ein Fehler ist aufgetreten",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const handleFinishWork = async () => {
    if (!activeSession) return

    setLoading(true)
    const result = await finishWork(activeSession.id)

    if (result.success) {
      toast({
        title: "Arbeit beendet",
        description: "Ihre Arbeitssitzung wurde erfolgreich abgeschlossen",
      })
      router.refresh()
    } else {
      toast({
        title: "Beenden fehlgeschlagen",
        description: result.error || "Ein Fehler ist aufgetreten",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const activeProjects = projects.filter(p => p.is_active)

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Start Work Card */}
      <Card className={activeSession ? 'opacity-50' : 'shadow-lg border-2 border-primary/20'}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Play className="w-5 h-5 text-primary" />
            <span>Arbeit starten</span>
          </CardTitle>
          <CardDescription>
            Wählen Sie ein Projekt aus und beginnen Sie Ihre Arbeit
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Projekt auswählen</label>
            <Select
              value={selectedProject}
              onValueChange={setSelectedProject}
              disabled={!!activeSession}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Projekt wählen" />
              </SelectTrigger>
              <SelectContent>
                {activeProjects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={handleStartWork}
            disabled={!!activeSession || loading}
            className="w-full h-11 text-base"
            size="lg"
          >
            <Play className="w-4 h-4 mr-2" />
            Arbeit starten
          </Button>
        </CardContent>
      </Card>

      {/* Active Session Card */}
      <Card className={activeSession ? 'shadow-lg border-2 border-green-500/30 bg-green-50/50' : 'opacity-50'}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-green-600" />
            <span>Aktive Sitzung</span>
          </CardTitle>
          <CardDescription>
            {activeSession ? 'Aktuelle Arbeit läuft' : 'Keine aktive Sitzung'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {activeSession ? (
            <>
              <div className="space-y-3 p-4 bg-white rounded-lg border">
                <div>
                  <p className="text-sm text-gray-600">Projekt</p>
                  <p className="font-medium text-gray-900">{activeSession.project?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Gestartet um</p>
                  <p className="font-medium text-gray-900">
                    {format(new Date(activeSession.start_time), 'HH:mm:ss - dd.MM.yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Verstrichene Zeit</p>
                  <p className="text-2xl font-bold text-primary">{elapsedTime}</p>
                </div>
              </div>
              <Button 
                onClick={handleFinishWork}
                disabled={loading}
                variant="destructive"
                className="w-full h-11 text-base"
                size="lg"
              >
                <Square className="w-4 h-4 mr-2" />
                Arbeit beenden
              </Button>
            </>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Keine aktive Arbeitssitzung</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
