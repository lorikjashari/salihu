"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createProject, updateProject, deleteProject } from '@/lib/admin-actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { useToast } from '@/components/ui/use-toast'
import { Plus, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { format } from 'date-fns'

interface ProjectsTableProps {
  projects: any[]
}

export default function ProjectsTable({ projects }: ProjectsTableProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })
  const router = useRouter()
  const { toast } = useToast()

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const result = await createProject(formData)

    if (result.success) {
      toast({
        title: "Projekt erstellt",
        description: "Neues Projekt wurde erfolgreich erstellt",
      })
      setOpen(false)
      setFormData({ name: '', description: '' })
      router.refresh()
    } else {
      toast({
        title: "Fehler beim Erstellen",
        description: result.error || "Ein Fehler ist aufgetreten",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const handleToggleActive = async (id: string, isActive: boolean) => {
    const result = await updateProject(id, { is_active: !isActive })
    
    if (result.success) {
      toast({
        title: isActive ? "Projekt deaktiviert" : "Projekt aktiviert",
        description: "Projektstatus wurde erfolgreich aktualisiert",
      })
      router.refresh()
    } else {
      toast({
        title: "Fehler beim Aktualisieren",
        description: result.error || "Ein Fehler ist aufgetreten",
        variant: "destructive",
      })
    }
  }

  const handleDeleteProject = async (id: string) => {
    const result = await deleteProject(id)
    
    if (result.success) {
      toast({
        title: "Projekt gelöscht",
        description: "Projekt wurde erfolgreich entfernt",
      })
      router.refresh()
    } else {
      toast({
        title: "Fehler beim Löschen",
        description: result.error || "Ein Fehler ist aufgetreten",
        variant: "destructive",
      })
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Plus className="w-5 h-5 text-primary" />
              <span>Projekte ({projects.length})</span>
            </CardTitle>
            <CardDescription>Arbeitsprojekte für Zeiterfassung verwalten</CardDescription>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Projekt hinzufügen</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleCreateProject}>
                <DialogHeader>
                  <DialogTitle>Neues Projekt erstellen</DialogTitle>
                  <DialogDescription>
                    Fügen Sie ein neues Projekt hinzu, für das Mitarbeiter Zeit erfassen können.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Projektname *</Label>
                    <Input
                      id="name"
                      placeholder="z.B. Gebäudebau"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Beschreibung</Label>
                    <Input
                      id="description"
                      placeholder="Projektbeschreibung (optional)"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Erstellen...' : 'Projekt erstellen'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-semibold">Name</TableHead>
                <TableHead className="font-semibold">Beschreibung</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Erstellt</TableHead>
                <TableHead className="font-semibold text-right">Aktionen</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id} className="hover:bg-gray-50/50">
                  <TableCell className="font-medium">{project.name}</TableCell>
                  <TableCell className="text-gray-600">{project.description || '-'}</TableCell>
                  <TableCell>
                    {project.is_active ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-md text-sm font-medium flex items-center space-x-1 w-fit">
                        <CheckCircle className="w-3 h-3" />
                        <span>Aktiv</span>
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-sm font-medium flex items-center space-x-1 w-fit">
                        <XCircle className="w-3 h-3" />
                        <span>Inaktiv</span>
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {format(new Date(project.created_at), 'dd.MM.yyyy')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(project.id, project.is_active)}
                      >
                        {project.is_active ? (
                          <XCircle className="w-4 h-4" />
                        ) : (
                          <CheckCircle className="w-4 h-4" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Projekt löschen</AlertDialogTitle>
                            <AlertDialogDescription>
                              Möchten Sie {project.name} wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteProject(project.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Löschen
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
