'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [hasModes, setHasModes] = useState<boolean | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    async function check() {
      const { data } = await supabase.from('modes').select('id').limit(1)
      setHasModes(data && data.length > 0)
    }
    check()
  }, [pathname])

  if (hasModes === null) return null

  if (!hasModes) return <div className="min-h-screen bg-[#222222]">{children}</div>

  return (
    <div className="flex min-h-screen bg-[#222222]">
      {/* SIDEBAR */}
      <aside className="w-56 border-r border-zinc-800 p-8 flex flex-col gap-12 sticky top-0 h-screen">
        <div className="relative w-10 h-10">
          <Image src="/flux-logo.png" alt="FLUX" fill className="object-contain" priority />
        </div>
        <nav className="flex flex-col gap-6">
          {[
            { label: 'Overview', path: '/' },
            { label: 'Modes', path: '/modes' },
            { label: 'Tasks', path: '/tasks' }
          ].map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              className={`text-[10px] font-heading font-semibold uppercase tracking-[0.2em] transition-all ${
                pathname === item.path ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}