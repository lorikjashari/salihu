'use server'

import { supabase, getSupabaseAdmin } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'

export async function login(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    console.log('Supabase login data:', data)
    console.log('Supabase login error:', error)

    if (error) {
      return { success: false, error: error.message }
    }

    if (data.session) {
      // Get user profile to check if active
      const admin = getSupabaseAdmin()
      const { data: profile, error: profileError } = await admin
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single()

      console.log('Profile fetch result:', profile)
      console.log('Profile fetch error:', profileError)

      // Check if user is active
      if (!profile || !profile.is_active) {
        await supabase.auth.signOut()
        return { success: false, error: 'Ihr Konto ist nicht aktiv. Bitte kontaktieren Sie einen Administrator.' }
      }

      cookies().set('sb-access-token', data.session.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 1 week
      })

      cookies().set('sb-refresh-token', data.session.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 1 week
      })

      return { success: true, user: data.user, profile }
    }

    return { success: true, user: data.user }
  } catch (error) {
    console.error('Login exception:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

export async function logout() {
  try {
    await supabase.auth.signOut()
    cookies().delete('sb-access-token')
    cookies().delete('sb-refresh-token')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'Failed to logout' }
  }
}

export async function getCurrentUser() {
  try {
    const accessToken = cookies().get('sb-access-token')?.value
    
    console.log('getCurrentUser - has token:', !!accessToken)
    
    if (!accessToken) {
      return null
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    console.log('getCurrentUser - user:', user?.id)
    console.log('getCurrentUser - error:', error)
    
    if (error || !user) {
      return null
    }

    // Get profile with role - use admin client to bypass RLS
    const admin = getSupabaseAdmin()
    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    console.log('getCurrentUser - profile:', profile)
    console.log('getCurrentUser - profileError:', profileError)

    return profile
  } catch (error) {
    console.error('getCurrentUser - exception:', error)
    return null
  }
}

export async function getUserRole(userId: string) {
  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single()

    if (error || !profile) {
      return null
    }

    return profile.role
  } catch (error) {
    return null
  }
}
