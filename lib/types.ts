export interface Profile {
  id: string
  email: string
  full_name: string
  phone?: string
  role: 'admin' | 'worker'
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  name: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface TimeLog {
  id: string
  worker_id: string
  project_id: string
  start_time: string
  end_time?: string
  total_hours?: number
  created_at: string
  updated_at: string
}

export interface TimeLogWithDetails extends TimeLog {
  worker_name?: string
  project_name?: string
  worker?: Profile
  project?: Project
}
