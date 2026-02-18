'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const [modes, setModes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ label: '', theme_color: '', border_radius: '' })
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const fetchModes = async () => {
    const { data } = await supabase.from('modes').select('*').order('created_at', { ascending: true })
    if (data) setModes(data)
    setLoading(false)
  }

  const createMode = async () => {
    if (modes.length >= 5) return
    const { error } = await supabase.from('modes').insert([
      { label: 'New Mode', theme_color: '#3f3f46', border_radius: '12px' }
    ])
    if (!error) fetchModes()
  }

  const saveUpdate = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!editingId) return
    const { error } = await supabase.from('modes').update(editForm).eq('id', editingId)
    if (!error) {
      setEditingId(null)
      fetchModes()
    }
  }

  const deleteMode = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    const { error } = await supabase.from('modes').delete().eq('id', id)
    if (!error) fetchModes()
  }

  const startEdit = (mode: any) => {
    if (editingId === mode.id) return
    setEditingId(mode.id)
    setEditForm({ label: mode.label, theme_color: mode.theme_color, border_radius: mode.border_radius })
  }

  const getRadiusLabel = (radius: string) => {
    if (radius === '0px') return 'Sharp'
    if (radius === '12px') return 'Soft'
    if (radius === '48px') return 'Circular'
    return 'Custom'
  }

  useEffect(() => {
    fetchModes()
  }, [])

  if (loading) return <div className="p-10 text-zinc-400 font-sans text-sm uppercase tracking-widest">Initializing</div>

  return (
    <main className="min-h-screen bg-zinc-950 p-10 text-zinc-100 font-sans">
      <div className="max-w-[1400px] mx-auto">
        <header className="mb-12 flex justify-between items-center border-b border-zinc-800 pb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">FLUX</h1>
            <p className="text-sm text-zinc-500 mt-1 uppercase tracking-wider font-medium">Productivity Interface</p>
          </div>
          <div className="text-[10px] font-bold text-zinc-400 bg-zinc-900 px-4 py-1.5 rounded-full border border-zinc-800 uppercase tracking-widest">
            {modes.length} / 5 Active Slots
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {modes.map((mode) => (
            <div 
              key={mode.id}
              onMouseEnter={() => setHoveredId(mode.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => startEdit(mode)}
              style={{ 
                borderRadius: mode.border_radius,
                boxShadow: hoveredId === mode.id 
                  ? `0 0 50px -13px ${mode.theme_color}C0` 
                  : `0 0 40px -13px ${mode.theme_color}90`
              }}
              className="group relative h-[520px] bg-zinc-900 p-8 flex flex-col justify-between border border-zinc-800 transition-all duration-500 ease-out hover:border-zinc-500 cursor-pointer"
            >
              <button 
                onClick={(e) => deleteMode(e, mode.id)}
                className="absolute top-5 right-5 opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-white transition-opacity cursor-pointer z-10"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
              
              <div className="space-y-8">
                {editingId === mode.id ? (
                  <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Name</label>
                      <input 
                        autoFocus
                        className="bg-zinc-800 border border-zinc-700 w-full p-3 text-sm rounded-lg outline-none focus:ring-1 focus:ring-zinc-400 transition-all font-medium"
                        value={editForm.label}
                        onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Aura</label>
                      <input 
                        type="color"
                        className="block w-full h-12 bg-zinc-800 border border-zinc-700 cursor-pointer rounded-lg p-1.5"
                        value={editForm.theme_color}
                        onChange={(e) => setEditForm({ ...editForm, theme_color: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Edges</label>
                      <select 
                        className="w-full bg-zinc-800 border border-zinc-700 p-3 text-xs rounded-lg outline-none cursor-pointer font-medium appearance-none"
                        value={editForm.border_radius}
                        onChange={(e) => setEditForm({ ...editForm, border_radius: e.target.value })}
                      >
                        <option value="0px">Sharp</option>
                        <option value="12px">Soft</option>
                        <option value="48px">Circular</option>
                      </select>
                    </div>

                    <button 
                      onClick={saveUpdate}
                      className="w-full py-3 bg-zinc-100 text-zinc-950 text-xs font-black uppercase tracking-[0.1em] rounded-lg hover:bg-white transition-colors cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                ) : (
                  <div className="group/title">
                    <h2 className="text-xl font-semibold text-zinc-100 mb-6 group-hover/title:text-white transition-colors">
                      {mode.label}
                    </h2>
                    <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full transition-all duration-1000 ease-out" 
                        style={{ width: '100%', backgroundColor: mode.theme_color, boxShadow: `0 0 20px ${mode.theme_color}` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-zinc-800 pt-6">
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">
                  {mode.label} <span className="mx-1 text-zinc-800">|</span> {mode.theme_color} <span className="mx-1 text-zinc-800">|</span> {getRadiusLabel(mode.border_radius)}
                </p>
              </div>
            </div>
          ))}

          {modes.length < 5 && (
            <button 
              onClick={createMode}
              className="h-[520px] rounded-xl border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center gap-4 transition-all hover:bg-zinc-900/40 hover:border-zinc-600 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-600 group-hover:text-zinc-300 group-hover:border-zinc-500 transition-all">
                <span className="text-2xl font-light">+</span>
              </div>
              <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em] group-hover:text-zinc-400">Add New Slot</span>
            </button>
          )}

          {Array.from({ length: Math.max(0, 4 - modes.length) }).map((_, i) => (
            <div key={`empty-${i}`} className="h-[520px] bg-zinc-900/5 border border-zinc-900/20 rounded-xl"></div>
          ))}
        </div>

        <footer className="mt-32 py-12 border-t border-zinc-900 flex flex-col items-center gap-4">
          <button 
            onClick={() => { if(confirm('Permanently wipe all slots?')) supabase.from('modes').delete().neq('id', '0').then(fetchModes) }}
            className="text-[10px] font-bold text-zinc-800 hover:text-red-500 transition-colors cursor-pointer uppercase tracking-[0.3em]"
          >
            System Wipe
          </button>
        </footer>
      </div>
    </main>
  )
}