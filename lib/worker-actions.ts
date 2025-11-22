'use server'

import { getSupabaseAdmin } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'

export async function startWork(workerId: string, projectId: string) {
  try {
    const supabase = getSupabaseAdmin()
    
    // Check if there's already an active session
    const { data: activeLogs } = await supabase
      .from('time_logs')
      .select('*')
      .eq('worker_id', workerId)
      .is('end_time', null)
      .limit(1)

    if (activeLogs && activeLogs.length > 0) {
      return { success: false, error: 'You already have an active work session' }
    }

    const { data, error } = await supabase
      .from('time_logs')
      .insert({
        worker_id: workerId,
        project_id: projectId,
        start_time: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath('/worker/home')
    return { success: true, log: data }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function finishWork(logId: string) {
  try {
    const supabase = getSupabaseAdmin()
    const endTime = new Date()

    // Get the log to calculate hours
    const { data: log } = await supabase
      .from('time_logs')
      .select('start_time')
      .eq('id', logId)
      .single()

    if (!log) {
      return { success: false, error: 'Log not found' }
    }

    const startTime = new Date(log.start_time)
    const totalHours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)

    const { error } = await supabase
      .from('time_logs')
      .update({
        end_time: endTime.toISOString(),
        total_hours: parseFloat(totalHours.toFixed(2)),
        updated_at: new Date().toISOString(),
      })
      .eq('id', logId)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath('/worker/home')
    revalidatePath('/worker/logs')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function getMyLogs(workerId: string) {
  try {
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('time_logs')
      .select(`
        *,
        project:projects(name)
      `)
      .eq('worker_id', workerId)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    console.error('Error fetching logs:', error)
    return []
  }
}

export async function getActiveWorkSession(workerId: string) {
  try {
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('time_logs')
      .select(`
        *,
        project:projects(name)
      `)
      .eq('worker_id', workerId)
      .is('end_time', null)
      .limit(1)
      .single()

    if (error) {
      return null
    }

    return data
  } catch (error) {
    return null
  }
}

export async function getActiveProjects() {
  try {
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('is_active', true)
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
