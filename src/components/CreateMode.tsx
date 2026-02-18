'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function CreateMode({ onCreated }: { onCreated: () => void }) {
  const [label, setLabel] = useState('')
  const [color, setColor] = useState('#3b82f6')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!label) return

    const { error } = await supabase.from('modes').insert([
      { label, theme_color: color, border_radius: '12px' }
    ])

    if (!error) {
      setLabel('')
      onCreated() // Atualiza a lista na tela
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-slate-900 rounded-xl border border-slate-800 mb-8">
      <div className="flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-400 mb-2">New Mode Name</label>
          <input 
            type="text" 
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Ex: Deep Work, Training..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2">Color</label>
          <input 
            type="color" 
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-10 w-20 bg-slate-800 border border-slate-700 rounded-lg p-1 cursor-pointer"
          />
        </div>
        <button 
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
        >
          Create
        </button>
      </div>
    </form>
  )
}