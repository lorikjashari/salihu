import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getAllTimeLogs } from '@/lib/admin-actions'
import AdminHeader from '@/components/admin/AdminHeader'
import TimeLogsTable from '@/components/admin/TimeLogsTable'

export default async function AdminLogsPage() {
  const user = await getCurrentUser()

  if (!user || user.role !== 'admin') {
    redirect('/login')
  }

  const logs = await getAllTimeLogs()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <AdminHeader user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Zeiteinträge
          </h1>
          <p className="text-gray-600">
            Alle Arbeitszeiteinträge anzeigen und exportieren
          </p>
        </div>

        <TimeLogsTable logs={logs} />
      </main>
    </div>
  )
}
