'use client'
// Nom de l'OS personnalisé (« Atelier Morel OS »). Rendu serveur : « ADAT OS ».
import { useEffect, useState } from 'react'
import { useOS, osName } from '@/store/os'

export function OSName({ fallback = 'ADAT OS' }: { fallback?: string }) {
  const company = useOS((s) => s.company)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return <>{ready ? osName(company) : fallback}</>
}
