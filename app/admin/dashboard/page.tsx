import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getDashboardStats } from '@/lib/admin-actions'
import AdminHeader from '@/components/admin/AdminHeader'
import StatsCards from '@/components/admin/StatsCards'

export default async function AdminDashboardPage() {
  const user = await getCurrentUser()

  if (!user || user.role !== 'admin') {
    redirect('/login')
  }

  const stats = await getDashboardStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <AdminHeader user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Übersicht
          </h1>
          <p className="text-gray-600">
            Übersicht über Ihre Mitarbeiter und Projekte
          </p>
        </div>

        <StatsCards stats={stats} />
      </main>
    </div>
  )
}
