"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Briefcase, Clock } from 'lucide-react'

interface StatsCardsProps {
  stats: {
    totalWorkers: number
    totalProjects: number
    hoursThisMonth: number
  }
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'Aktive Mitarbeiter',
      value: stats.totalWorkers,
      icon: Users,
      color: 'bg-blue-500',
      description: 'Aktive Belegschaft'
    },
    {
      title: 'Aktive Projekte',
      value: stats.totalProjects,
      icon: Briefcase,
      color: 'bg-green-500',
      description: 'Laufende Projekte'
    },
    {
      title: 'Stunden diesen Monat',
      value: `${stats.hoursThisMonth.toFixed(1)} h`,
      icon: Clock,
      color: 'bg-purple-500',
      description: 'Gesamtarbeitszeit'
    },
  ]

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <Card key={index} className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {card.title}
              </CardTitle>
              <div className={`${card.color} p-2 rounded-lg`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{card.value}</div>
              <p className="text-xs text-gray-600 mt-1">{card.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
