"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { login } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { Building2, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  // Check if already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/profile')
        const data = await response.json()
        if (data && data.role && !data.error) {
          // Already logged in, redirect based on role
          if (data.role === 'admin') {
            router.replace('/admin/dashboard')
          } else {
            router.replace('/worker/home')
          }
        }
      } catch (error) {
        // Not logged in or error, stay on login page
        console.log('Not logged in yet')
      }
    }
    checkAuth()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const result = await login(email, password)
    console.log('Login result:', result)
    console.log('Result success:', result.success)
    console.log('Result user:', result.user)
    console.log('Result profile:', result.profile)

    if (result.success && result.profile) {
      console.log('Profile role:', result.profile.role)
      
      toast({
        title: "Anmeldung erfolgreich",
        description: "Weiterleitung...",
      })

      // Redirect based on role from profile
      if (result.profile.role === 'admin') {
        console.log('Redirecting to admin dashboard')
        router.push('/admin/dashboard')
        router.refresh()
      } else {
        console.log('Redirecting to worker home')
        router.push('/worker/home')
        router.refresh()
      }
    } else {
      console.log('Login failed - error:', result.error)
      console.log('Login failed - no profile:', !result.profile)
      toast({
        title: "Anmeldung fehlgeschlagen",
        description: result.error || "Ungültige Anmeldedaten oder Profil nicht gefunden",
        variant: "destructive",
      })
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4 shadow-lg">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Salihu Stuckateur</h1>
          <p className="text-gray-600 mt-2">Zeiterfassungssystem</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Willkommen zurück</CardTitle>
            <CardDescription className="text-center">
              Geben Sie Ihre Anmeldedaten ein
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-Mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@firma.de"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Passwort</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-11 text-base font-medium"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Anmelden...
                  </>
                ) : (
                  'Anmelden'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-600 mt-8">
          © 2025 Salihu Stuckateur. All rights reserved.
        </p>
      </div>
    </div>
  )
}
