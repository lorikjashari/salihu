import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getAllProjects } from '@/lib/admin-actions'
import AdminHeader from '@/components/admin/AdminHeader'
import ProjectsTable from '@/components/admin/ProjectsTable'

export default async function AdminProjectsPage() {
  const user = await getCurrentUser()

  if (!user || user.role !== 'admin') {
    redirect('/login')
  }

  const projects = await getAllProjects()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <AdminHeader user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Projektverwaltung
          </h1>
          <p className="text-gray-600">
            Create and manage work projects
          </p>
        </div>

        <ProjectsTable projects={projects} />
      </main>
    </div>
  )
}
