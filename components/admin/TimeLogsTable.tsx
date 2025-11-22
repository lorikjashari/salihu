"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Download, FileText, Calendar, Clock, Filter } from 'lucide-react'
import { format } from 'date-fns'

interface TimeLogsTableProps {
  logs: any[]
}

export default function TimeLogsTable({ logs }: TimeLogsTableProps) {
  const [filterWorker, setFilterWorker] = useState('all')
  const [filterProject, setFilterProject] = useState('all')
  const [filterDate, setFilterDate] = useState('')

  // Get unique workers and projects for filters
  const workers = Array.from(new Set(logs.map(log => log.worker?.full_name).filter(Boolean)))
  const projects = Array.from(new Set(logs.map(log => log.project?.name).filter(Boolean)))

  // Filter logs
  const filteredLogs = logs.filter(log => {
    if (!log.end_time) return false
    if (filterWorker !== 'all' && log.worker?.full_name !== filterWorker) return false
    if (filterProject !== 'all' && log.project?.name !== filterProject) return false
    if (filterDate && !log.start_time.startsWith(filterDate)) return false
    return true
  })

  const handleExportCSV = () => {
    const headers = ['Mitarbeiter', 'Projekt', 'Datum', 'Startzeit', 'Endzeit', 'Gesamtstunden']
    const rows = filteredLogs.map(log => [
      log.worker?.full_name || '',
      log.project?.name || '',
      format(new Date(log.start_time), 'dd.MM.yyyy'),
      format(new Date(log.start_time), 'HH:mm:ss'),
      log.end_time ? format(new Date(log.end_time), 'HH:mm:ss') : '',
      log.total_hours?.toFixed(2) || '0',
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `zeiteintraege_${format(new Date(), 'yyyy-MM-dd')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const totalHours = filteredLogs.reduce((sum, log) => sum + (log.total_hours || 0), 0)

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-primary" />
              <span>Zeiteinträge ({filteredLogs.length})</span>
            </CardTitle>
            <CardDescription>
              Gesamtstunden: {totalHours.toFixed(2)} h
            </CardDescription>
          </div>
          <Button 
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>CSV exportieren</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center space-x-2">
              <Filter className="w-4 h-4" />
              <span>Mitarbeiter</span>
            </label>
            <Select value={filterWorker} onValueChange={setFilterWorker}>
              <SelectTrigger>
                <SelectValue placeholder="Alle Mitarbeiter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Mitarbeiter</SelectItem>
                {workers.map(worker => (
                  <SelectItem key={worker} value={worker as string}>
                    {worker}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center space-x-2">
              <Filter className="w-4 h-4" />
              <span>Projekt</span>
            </label>
            <Select value={filterProject} onValueChange={setFilterProject}>
              <SelectTrigger>
                <SelectValue placeholder="Alle Projekte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Projekte</SelectItem>
                {projects.map(project => (
                  <SelectItem key={project} value={project as string}>
                    {project}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Datum</span>
            </label>
            <Input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-600 font-medium mb-2">Keine Zeiteinträge gefunden</p>
            <p className="text-sm text-gray-500">Einträge erscheinen hier, sobald Mitarbeiter ihre Sitzungen beenden</p>
          </div>
        ) : (
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold">Mitarbeiter</TableHead>
                  <TableHead className="font-semibold">Projekt</TableHead>
                  <TableHead className="font-semibold">Datum</TableHead>
                  <TableHead className="font-semibold">Startzeit</TableHead>
                  <TableHead className="font-semibold">Endzeit</TableHead>
                  <TableHead className="font-semibold text-right">Gesamtstunden</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-medium">{log.worker?.full_name}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm font-medium">
                        {log.project?.name}
                      </span>
                    </TableCell>
                    <TableCell className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{format(new Date(log.start_time), 'dd.MM.yyyy')}</span>
                    </TableCell>
                    <TableCell>{format(new Date(log.start_time), 'HH:mm:ss')}</TableCell>
                    <TableCell>
                      {log.end_time ? format(new Date(log.end_time), 'HH:mm:ss') : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-bold text-primary">
                        {log.total_hours?.toFixed(2)} h
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
