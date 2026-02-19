'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  const navItems = [
    { label: 'Overview', path: '/' },
    { label: 'Mods', path: '/modes' },
    { label: 'Tasks', path: '/tasks' },
  ]

  return (
    <div className="flex min-h-screen bg-[#222222]">
      <aside className="w-56 border-r border-zinc-800 p-8 flex flex-col gap-12">
        <div className="relative w-12 h-12">
          <Image 
            src="/flux-logo.png" 
            alt="FLUX" 
            fill
            className="object-contain"
            priority
          />
        </div>
        
        <nav className="flex flex-col gap-6">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              className={`text-[10px] font-heading font-semibold uppercase tracking-[0.2em] transition-all ${
                pathname === item.path 
                  ? 'text-white' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}