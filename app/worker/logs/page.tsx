import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getMyLogs } from '@/lib/worker-actions'
import WorkerHeader from '@/components/worker/WorkerHeader'
import DailyLogsTable from '@/components/worker/DailyLogsTable'

export default async function WorkerLogsPage() {
  const user = await getCurrentUser()

  if (!user || user.role !== 'worker') {
    redirect('/login')
  }

  // Check if worker is active
  if (!user.is_active) {
    redirect('/login')
  }

  const logs = await getMyLogs(user.id)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <WorkerHeader user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Meine Zeiteinträge
          </h1>
          <p className="text-gray-600">
            Sehen Sie Ihre komplette Arbeitshistorie
          </p>
        </div>

        <DailyLogsTable logs={logs} />
      </main>
    </div>
  )
}
