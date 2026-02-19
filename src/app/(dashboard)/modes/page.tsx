'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ModesPage() {
  const [modes, setModes] = useState<any[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const fetchModes = async () => {
    const { data } = await supabase.from('modes').select('*').order('created_at', { ascending: true })
    if (data) setModes(data)
  }

  const updateMode = async (id: string, updates: any) => {
    setModes(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
    await supabase.from('modes').update(updates).eq('id', id)
  }

  const addMode = async () => {
    const newMode = {
      label: 'NEW MODE',
      theme_color: '#ffffff',
      border_radius: '0px',
    }
    const { data } = await supabase.from('modes').insert([newMode]).select()
    if (data) {
      setModes(prev => [...prev, data[0]])
      setIsEditing(true)
    }
  }

  const deleteMode = async (id: string) => {
    // Alert removido como solicitado
    const { error } = await supabase.from('modes').delete().eq('id', id)
    if (!error) setModes(prev => prev.filter(m => m.id !== id))
  }

  useEffect(() => { fetchModes() }, [])

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <header className="flex justify-between items-center border-b border-zinc-800 pb-10">
        <h2 className="text-2xl font-heading font-semibold uppercase tracking-[0.3em] text-white">Modes</h2>
        <div className="flex gap-4">
          <button onClick={addMode} className="px-8 py-2 border border-zinc-700 text-zinc-500 text-[10px] font-heading font-semibold uppercase tracking-widest transition-all hover:border-white hover:text-white">
            + Add Mode
          </button>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`px-8 py-2 border text-[10px] font-heading font-semibold uppercase tracking-widest transition-all ${
              isEditing ? 'bg-white text-black border-white' : 'border-zinc-700 text-zinc-500 hover:border-white hover:text-white'
            }`}
          >
            {isEditing ? 'Finish Editing' : 'Edit Modes'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-5 gap-4">
        {modes.map(mode => (
          <div 
            key={mode.id}
            onMouseEnter={() => setHoveredId(mode.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{ 
              borderRadius: mode.border_radius,
              boxShadow: hoveredId === mode.id ? `0 0 30px -5px ${mode.theme_color}60` : 'none'
            }}
            className={`h-[420px] bg-zinc-900/30 border border-zinc-800 p-6 flex flex-col justify-between transition-all ${!isEditing ? 'cursor-pointer hover:border-zinc-600' : ''}`}
          >
            {isEditing ? (
              <div className="space-y-6 animate-in zoom-in-95 duration-200">
                <div className="space-y-1">
                  <label className="text-[8px] font-heading font-bold text-zinc-600 uppercase">Name</label>
                  <input className="w-full bg-transparent border-b border-zinc-800 focus:border-white py-1 text-sm font-heading font-semibold text-white outline-none uppercase" value={mode.label} onChange={(e) => updateMode(mode.id, { label: e.target.value.toUpperCase() })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-heading font-bold text-zinc-600 uppercase">Aura</label>
                  <input type="color" className="w-full h-8 bg-transparent border border-zinc-800 rounded p-1 cursor-pointer" value={mode.theme_color} onChange={(e) => updateMode(mode.id, { theme_color: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-heading font-bold text-zinc-600 uppercase">Radius</label>
                  <select className="w-full bg-transparent border border-zinc-800 text-[10px] font-heading font-semibold text-zinc-500 py-1 outline-none" value={mode.border_radius} onChange={(e) => updateMode(mode.id, { border_radius: e.target.value })}>
                    <option value="0px">Sharp</option>
                    <option value="12px">Soft</option>
                    <option value="48px">Circular</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <span className="text-[8px] font-heading font-bold text-zinc-600 uppercase tracking-widest">Mod</span>
                <h3 className="text-xl font-heading font-semibold text-white uppercase tracking-wider">{mode.label}</h3>
              </div>
            )}
            
            <div className="space-y-4">
              {isEditing && (
                <div className="flex justify-center animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteMode(mode.id); }}
                    className="text-[9px] font-heading font-bold text-zinc-500 hover:text-red-500 transition-colors uppercase tracking-[0.2em]"
                  >
                    Delete
                  </button>
                </div>
              )}
              <div className="h-0.5 w-full rounded-full opacity-30" style={{ backgroundColor: mode.theme_color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}