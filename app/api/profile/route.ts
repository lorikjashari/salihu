import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  try {
    const profile = await getCurrentUser()
    
    if (!profile) {
      return NextResponse.json({ error: 'Not authenticated', profile: null }, { status: 200 })
    }

    return NextResponse.json(profile)
  } catch (error) {
    console.error('Profile fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch profile', profile: null }, { status: 200 })
  }
}
