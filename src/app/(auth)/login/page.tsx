'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        router.push('/')
        router.refresh()
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${location.origin}/auth/callback` }
        })
        if (error) throw error
        
        if (data.session) {
          router.push('/')
          router.refresh()
        } else {
          setError('Check your inbox to activate your account.')
        }
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setIsLogin(!isLogin)
    setPassword('')
    setError(null)
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#222222]">
      <div className="w-full max-w-[320px] space-y-14 animate-in fade-in duration-1000">
        
        <div className="text-center flex flex-col items-center">
          <div className="relative w-24 h-24 mb-8">
             <Image 
               src="/flux-logo.png" 
               alt="FLUX" 
               fill
               className="object-contain"
               priority
             />
          </div>
          
          <h2 className="text-lg font-heading font-semibold uppercase tracking-[0.3em] text-zinc-100">
            {isLogin ? 'LOGIN' : 'CREATE ACCOUNT'}
          </h2>
        </div>

        <form onSubmit={handleAuth} className="space-y-8">
          <div className="space-y-6">
            <input 
              type="email"
              placeholder="Email"
              required
              className="w-full bg-transparent border-b border-zinc-700 focus:border-white py-3 text-base outline-none transition-all placeholder:text-zinc-600 text-zinc-200 font-sans font-light"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input 
              type="password"
              placeholder="Password"
              required
              className="w-full bg-transparent border-b border-zinc-700 focus:border-white py-3 text-base outline-none transition-all placeholder:text-zinc-600 text-zinc-200 font-sans font-light"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-lg">
              <p className="text-[11px] uppercase tracking-wider text-center text-red-400 font-sans">
                {error}
              </p>
            </div>
          )}

          <button 
            disabled={loading}
            className="w-full mt-10 py-4 border border-zinc-700 hover:border-white text-zinc-400 hover:text-white text-xs font-heading font-semibold uppercase tracking-[0.2em] transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? '...' : isLogin ? 'ENGAGE' : 'CONFIRM'}
          </button>
        </form>

        <button 
          onClick={toggleMode}
          className="w-full text-[10px] text-zinc-600 hover:text-zinc-400 font-sans uppercase tracking-[0.2em] transition-colors cursor-pointer"
        >
          {isLogin ? "Don't have an account? Create one" : "Already have an account? Login"}
        </button>
      </div>
    </main>
  )
}