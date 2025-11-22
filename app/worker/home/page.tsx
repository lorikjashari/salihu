import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getActiveWorkSession, getActiveProjects } from '@/lib/worker-actions'
import WorkerHeader from '@/components/worker/WorkerHeader'
import CheckInSection from '@/components/worker/CheckInSection'

export default async function WorkerHomePage() {
  const user = await getCurrentUser()

  if (!user || user.role !== 'worker') {
    redirect('/login')
  }

  // Check if worker is active
  if (!user.is_active) {
    redirect('/login')
  }

  const activeSession = await getActiveWorkSession(user.id)
  const projects = await getActiveProjects()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <WorkerHeader user={user} />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Willkommen, {user.full_name}
          </h1>
          <p className="text-gray-600">
            {activeSession 
              ? 'Sie haben eine aktive Arbeitssitzung' 
              : 'Starten Sie Ihre Arbeitssitzung'}
          </p>
        </div>

        <CheckInSection 
          workerId={user.id} 
          activeSession={activeSession} 
          projects={projects}
        />
      </main>
    </div>
  )
}
