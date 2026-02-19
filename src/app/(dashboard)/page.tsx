'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function HomePage() {
  const [hasModes, setHasModes] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkModes() {
      const { data } = await supabase.from('modes').select('id').limit(1)
      setHasModes(data && data.length > 0)
      setLoading(false)
    }
    checkModes()
  }, [])

  if (loading) return null

  return (
    <div className="h-[80vh] flex flex-col items-center justify-center text-center space-y-10 animate-in fade-in duration-1000">
      <div className="space-y-4">
        <h1 className="text-3xl font-heading font-semibold uppercase tracking-[0.4em] text-white">
          {hasModes ? 'SYSTEM ENGAGED' : 'INITIAL SETUP'}
        </h1>
        <p className="text-xs font-sans font-light text-zinc-500 uppercase tracking-[0.2em]">
          {hasModes 
            ? 'All systems operational. Select a frequency.' 
            : 'No operational modes detected in the database.'}
        </p>
      </div>

      {!hasModes ? (
        <Link 
          href="/modes"
          className="px-10 py-4 border border-zinc-700 hover:border-white text-[10px] font-heading font-semibold uppercase tracking-[0.3em] text-zinc-400 hover:text-white transition-all cursor-pointer"
        >
          Initialize Mods
        </Link>
      ) : (
        <div className="flex gap-4">
          <Link 
            href="/tasks"
            className="px-8 py-3 bg-zinc-100 text-zinc-950 text-[10px] font-heading font-semibold uppercase tracking-[0.2em] hover:bg-white transition-all cursor-pointer"
          >
            Go to Tasks
          </Link>
          <Link 
            href="/modes"
            className="px-8 py-3 border border-zinc-800 text-zinc-500 text-[10px] font-heading font-semibold uppercase tracking-[0.2em] hover:border-zinc-500 hover:text-zinc-300 transition-all cursor-pointer"
          >
            Adjust Mods
          </Link>
        </div>
      )}
    </div>
  )
}