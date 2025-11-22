'use server'

import { getSupabaseAdmin } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'

export async function createWorker(data: {
  email: string
  full_name: string
  phone?: string
  password: string
}) {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    // Create user in auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
    })

    if (authError) {
      return { success: false, error: authError.message }
    }

    // Create profile
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: authData.user.id,
        email: data.email,
        full_name: data.full_name,
        phone: data.phone,
        role: 'worker',
        is_active: true,
      })

    if (profileError) {
      // Rollback: delete auth user
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return { success: false, error: profileError.message }
    }

    revalidatePath('/admin/workers')
    return { success: true, worker: authData.user }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function updateWorker(id: string, data: {
  full_name?: string
  phone?: string
  is_active?: boolean
}) {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    const { error } = await supabaseAdmin
      .from('profiles')
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath('/admin/workers')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function deleteWorker(id: string) {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    // Delete from auth (cascades to profiles)
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id)

    if (authError) {
      return { success: false, error: authError.message }
    }

    revalidatePath('/admin/workers')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function getAllWorkers() {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('role', 'worker')
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    console.error('Error fetching workers:', error)
    return []
  }
}

export async function createProject(data: {
  name: string
  description?: string
}) {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    const { data: project, error } = await supabaseAdmin
      .from('projects')
      .insert({
        name: data.name,
        description: data.description,
        is_active: true,
      })
      .select()
      .single()

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath('/admin/projects')
    return { success: true, project }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function updateProject(id: string, data: {
  name?: string
  description?: string
  is_active?: boolean
}) {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    const { error } = await supabaseAdmin
      .from('projects')
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath('/admin/projects')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function deleteProject(id: string) {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    const { error } = await supabaseAdmin
      .from('projects')
      .delete()
      .eq('id', id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath('/admin/projects')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function getAllProjects() {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    const { data, error } = await supabaseAdmin
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    console.error('Error fetching projects:', error)
    return []
  }
}

export async function getAllTimeLogs() {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    const { data, error } = await supabaseAdmin
      .from('time_logs')
      .select(`
        *,
        worker:profiles!time_logs_worker_id_fkey(full_name, email),
        project:projects(name)
      `)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    console.error('Error fetching time logs:', error)
    return []
  }
}

export async function getDashboardStats() {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    // Get total active workers
    const { count: workersCount } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'worker')
      .eq('is_active', true)

    // Get total active projects
    const { count: projectsCount } = await supabaseAdmin
      .from('projects')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)

    // Get hours this month
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const { data: logsThisMonth } = await supabaseAdmin
      .from('time_logs')
      .select('total_hours')
      .gte('created_at', startOfMonth.toISOString())
      .not('total_hours', 'is', null)

    const totalHours = logsThisMonth?.reduce((sum, log) => sum + (log.total_hours || 0), 0) || 0

    return {
      totalWorkers: workersCount || 0,
      totalProjects: projectsCount || 0,
      hoursThisMonth: totalHours,
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return {
      totalWorkers: 0,
      totalProjects: 0,
      hoursThisMonth: 0,
    }
  }
}
