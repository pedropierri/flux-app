'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ModesPage() {
  const [modes, setModes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ label: '', theme_color: '', border_radius: '' })

  const fetchModes = async () => {
    const { data } = await supabase.from('modes').select('*').order('created_at', { ascending: true })
    if (data) setModes(data)
    setLoading(false)
  }

  const createMode = async () => {
    if (modes.length >= 5) return
    const { error } = await supabase.from('modes').insert([
      { label: 'NEW MODE', theme_color: '#3f3f46', border_radius: '12px' }
    ])
    if (!error) fetchModes()
  }

  const saveUpdate = async (id: string) => {
    const { error } = await supabase.from('modes').update(editForm).eq('id', id)
    if (!error) {
      setEditingId(null)
      fetchModes()
    }
  }

  const deleteMode = async (id: string) => {
    if (!confirm('Excluir este modo permanentemente?')) return
    const { error } = await supabase.from('modes').delete().eq('id', id)
    if (!error) fetchModes()
  }

  useEffect(() => {
    fetchModes()
  }, [])

  if (loading) return <div className="text-[10px] font-heading font-bold uppercase tracking-[0.3em] text-zinc-500">Initializing System...</div>

  return (
    <div className="space-y-16 animate-in fade-in duration-700">
      <header className="flex justify-between items-end border-b border-zinc-800 pb-10">
        <div>
          <h2 className="text-2xl font-heading font-semibold uppercase tracking-[0.3em] text-white">Personas</h2>
          <p className="text-xs font-sans font-light text-zinc-500 mt-2 uppercase tracking-widest text-zinc-400">Configure your operational states</p>
        </div>
        <button 
          onClick={createMode}
          disabled={modes.length >= 5}
          className="px-6 py-2 border border-zinc-700 hover:border-white text-[10px] font-heading font-semibold uppercase tracking-widest transition-all disabled:opacity-30 cursor-pointer text-zinc-400 hover:text-white"
        >
          Add Slot ({modes.length}/5)
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {modes.map((mode) => (
          <div 
            key={mode.id}
            className="group bg-zinc-900/20 border border-zinc-800 p-8 rounded-2xl space-y-8 transition-all hover:border-zinc-700"
          >
            <div className="flex justify-between items-start">
              <input 
                className="bg-transparent text-xl font-heading font-semibold text-white outline-none border-b border-transparent focus:border-zinc-500 transition-all uppercase tracking-wider"
                defaultValue={mode.label}
                onBlur={(e) => {
                  setEditForm({ ...mode, label: e.target.value })
                  saveUpdate(mode.id)
                }}
              />
              <button 
                onClick={() => deleteMode(mode.id)}
                className="text-zinc-700 hover:text-red-400 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-heading font-bold text-zinc-500 uppercase tracking-widest">Aura Color</label>
                <input 
                  type="color"
                  className="w-full h-10 bg-transparent border border-zinc-800 rounded-lg cursor-pointer p-1"
                  defaultValue={mode.theme_color}
                  onChange={(e) => setEditForm({ ...mode, theme_color: e.target.value })}
                  onBlur={() => saveUpdate(mode.id)}
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-heading font-bold text-zinc-500 uppercase tracking-widest">Border Edge</label>
                <select 
                  className="w-full h-10 bg-transparent border border-zinc-800 text-[10px] font-bold uppercase tracking-widest text-zinc-400 outline-none cursor-pointer px-2"
                  defaultValue={mode.border_radius}
                  onChange={(e) => {
                    setEditForm({ ...mode, border_radius: e.target.value })
                    saveUpdate(mode.id)
                  }}
                >
                  <option value="0px">Sharp</option>
                  <option value="12px">Soft</option>
                  <option value="48px">Circular</option>
                </select>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-4">
               <div className="h-px flex-1 bg-zinc-800"></div>
               <span className="text-[9px] font-sans font-light text-zinc-600 uppercase tracking-[0.3em]">Operational Unit</span>
               <div className="h-px flex-1 bg-zinc-800"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}