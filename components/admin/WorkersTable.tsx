"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createWorker, updateWorker, deleteWorker } from '@/lib/admin-actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { useToast } from '@/components/ui/use-toast'
import { UserPlus, Edit, Trash2, UserCheck, UserX, Mail, Phone } from 'lucide-react'
import { format } from 'date-fns'

interface WorkersTableProps {
  workers: any[]
}

export default function WorkersTable({ workers }: WorkersTableProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
  })
  const router = useRouter()
  const { toast } = useToast()

  const handleCreateWorker = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const result = await createWorker({
      ...formData,
      password: formData.password || Math.random().toString(36).slice(-8),
    })

    if (result.success) {
      toast({
        title: "Mitarbeiter erstellt",
        description: "Neuer Mitarbeiter wurde erfolgreich erstellt",
      })
      setOpen(false)
      setFormData({ full_name: '', email: '', phone: '', password: '' })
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
    const result = await updateWorker(id, { is_active: !isActive })
    
    if (result.success) {
      toast({
        title: isActive ? "Mitarbeiter deaktiviert" : "Mitarbeiter aktiviert",
        description: "Status wurde erfolgreich aktualisiert",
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

  const handleDeleteWorker = async (id: string) => {
    const result = await deleteWorker(id)
    
    if (result.success) {
      toast({
        title: "Mitarbeiter gelöscht",
        description: "Mitarbeiter wurde erfolgreich entfernt",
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
              <UserPlus className="w-5 h-5 text-primary" />
              <span>Mitarbeiter ({workers.length})</span>
            </CardTitle>
            <CardDescription>Mitarbeiterkonten und Berechtigungen verwalten</CardDescription>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2">
                <UserPlus className="w-4 h-4" />
                <span>Mitarbeiter hinzufügen</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleCreateWorker}>
                <DialogHeader>
                  <DialogTitle>Neuen Mitarbeiter erstellen</DialogTitle>
                  <DialogDescription>
                    Fügen Sie einen neuen Mitarbeiter zum System hinzu. Falls kein Passwort angegeben wird, wird automatisch eines generiert.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Vollständiger Name *</Label>
                    <Input
                      id="full_name"
                      placeholder="Max Mustermann"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-Mail *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="max@beispiel.de"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefon</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+49 123 456 789"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Passwort</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Leer lassen für automatische Generierung"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Erstellen...' : 'Mitarbeiter erstellen'}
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
                <TableHead className="font-semibold">Kontakt</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Erstellt</TableHead>
                <TableHead className="font-semibold text-right">Aktionen</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workers.map((worker) => (
                <TableRow key={worker.id} className="hover:bg-gray-50/50">
                  <TableCell className="font-medium">{worker.full_name}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 text-sm">
                        <Mail className="w-3 h-3 text-gray-400" />
                        <span>{worker.email}</span>
                      </div>
                      {worker.phone && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span>{worker.phone}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {worker.is_active ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-md text-sm font-medium">
                        Aktiv
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-sm font-medium">
                        Inaktiv
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {format(new Date(worker.created_at), 'dd.MM.yyyy')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(worker.id, worker.is_active)}
                      >
                        {worker.is_active ? (
                          <UserX className="w-4 h-4" />
                        ) : (
                          <UserCheck className="w-4 h-4" />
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
                            <AlertDialogTitle>Mitarbeiter löschen</AlertDialogTitle>
                            <AlertDialogDescription>
                              Möchten Sie {worker.full_name} wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteWorker(worker.id)}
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
