"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { logout } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Building2, LogOut, LayoutDashboard, Users, Briefcase, FileText, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { Profile } from '@/lib/types'
import { usePathname } from 'next/navigation'

interface AdminHeaderProps {
  user: Profile
}

export default function AdminHeader({ user }: AdminHeaderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    setLoading(true)
    await logout()
    router.push('/login')
  }

  const initials = user.full_name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const navItems = [
    { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Übersicht' },
    { href: '/admin/workers', icon: Users, label: 'Mitarbeiter' },
    { href: '/admin/projects', icon: Briefcase, label: 'Projekte' },
    { href: '/admin/logs', icon: FileText, label: 'Zeiteinträge' },
  ]

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-slate-800 rounded-lg">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Salihu Stuckateur</h1>
              <p className="text-xs text-gray-600">Admin-Portal</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <Button 
                    variant={isActive ? "default" : "ghost"} 
                    className="flex items-center space-x-2"
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Button>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center space-x-2">
            {/* Desktop User Info */}
            <div className="hidden sm:flex items-center space-x-3">
              <Avatar>
                <AvatarFallback className="bg-slate-800 text-white font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.full_name}</p>
                <p className="text-xs text-slate-600 font-medium">Administrator</p>
              </div>
            </div>

            {/* Desktop Logout */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLogout}
              disabled={loading}
              className="hidden md:flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Abmelden</span>
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    <Button 
                      variant={isActive ? "default" : "ghost"} 
                      className="w-full justify-start flex items-center space-x-2"
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Button>
                  </Link>
                )
              })}
              <div className="pt-2 border-t border-gray-200 mt-2">
                <div className="flex items-center space-x-3 px-4 py-2">
                  <Avatar>
                    <AvatarFallback className="bg-slate-800 text-white font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.full_name}</p>
                    <p className="text-xs text-slate-600 font-medium">Administrator</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full mt-2 flex items-center justify-center space-x-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Abmelden</span>
                </Button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
