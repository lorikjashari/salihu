"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { format } from 'date-fns'
import { FileText, Calendar, Clock } from 'lucide-react'

interface DailyLogsTableProps {
  logs: any[]
}

export default function DailyLogsTable({ logs }: DailyLogsTableProps) {
  const completedLogs = logs.filter(log => log.end_time)

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-primary" />
          <span>Arbeitshistorie</span>
        </CardTitle>
        <CardDescription>
          Vollständige Aufzeichnung Ihrer Arbeitssitzungen ({completedLogs.length} Sitzungen)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {completedLogs.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-600 font-medium mb-2">Noch keine Arbeitseinträge</p>
            <p className="text-sm text-gray-500">Ihre abgeschlossenen Arbeitssitzungen erscheinen hier</p>
          </div>
        ) : (
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold">Datum</TableHead>
                  <TableHead className="font-semibold">Projekt</TableHead>
                  <TableHead className="font-semibold">Startzeit</TableHead>
                  <TableHead className="font-semibold">Endzeit</TableHead>
                  <TableHead className="font-semibold text-right">Gesamtstunden</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {completedLogs.map((log) => (
                  <TableRow key={log.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-medium">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>{format(new Date(log.start_time), 'dd.MM.yyyy')}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm font-medium">
                        {log.project?.name}
                      </span>
                    </TableCell>
                    <TableCell>{format(new Date(log.start_time), 'HH:mm:ss')}</TableCell>
                    <TableCell>{log.end_time ? format(new Date(log.end_time), 'HH:mm:ss') : '-'}</TableCell>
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
