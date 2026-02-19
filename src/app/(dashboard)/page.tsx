"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

// 1. Interfaces ajustadas ao seu novo SQL
interface Mode {
  id: string;
  label: string; // Antes era 'name'
}

interface Task {
  id: string;
  title: string; // Antes era 'name'
  mode_id: string;
  day_of_week: number; // Agora é 0-6
  is_done: boolean; // Antes era 'completed'
  modes?: { label: string }; // Para o join do Supabase
}

export default function OverviewPage() {
  const supabase = createClient();
  const [viewMode, setViewMode] = useState<"day" | "week">("day");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modes, setModes] = useState<Mode[]>([]);
  const [loading, setLoading] = useState(true);

  const weekDays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const todayIndex = new Date().getDay();

  const [formData, setFormData] = useState({
    title: "",
    mode_id: "",
    day_index: todayIndex,
  });

  // 2. Carregar Modos e Tarefas
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      
      // Busca Modos (usando 'label')
      const { data: modesData } = await supabase.from("modes").select("id, label").order("label");
      if (modesData) {
        setModes(modesData);
        if (modesData.length > 0) setFormData(prev => ({ ...prev, mode_id: modesData[0].id }));
      }

      // Busca Tarefas com Join para pegar o nome do modo
      const { data: tasksData } = await supabase
        .from("tasks")
        .select("*, modes(label)")
        .order("created_at", { ascending: false });
      
      if (tasksData) setTasks(tasksData);
      setLoading(false);
    }
    loadData();
  }, [supabase]);

  // 3. Adicionar Task
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.mode_id) return;

    const { data, error } = await supabase
      .from("tasks")
      .insert([{ 
        title: formData.title, 
        mode_id: formData.mode_id, 
        day_of_week: formData.day_index, 
        is_done: false 
      }])
      .select("*, modes(label)")
      .single();

    if (!error && data) {
      setTasks([data, ...tasks]);
      setFormData({ ...formData, title: "" });
    }
  };

  // 4. Alternar Status
  const toggleTask = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from("tasks")
      .update({ is_done: !currentStatus })
      .eq("id", id);

    if (!error) {
      setTasks(tasks.map(t => t.id === id ? { ...t, is_done: !currentStatus } : t));
    }
  };

  const filteredTasks = viewMode === "day" 
    ? tasks.filter(t => t.day_of_week === formData.day_index)
    : tasks;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      
      {/* HEADER */}
      <div className="grid grid-cols-1 md:grid-cols-3 items-start border-b border-zinc-800/30 pb-10 gap-8">
        <div className="space-y-6">
          <h2 className="text-2xl font-heading font-semibold uppercase tracking-[0.4em] text-white">Overview</h2>
          <div className="flex bg-zinc-900/50 p-1 rounded-lg border border-zinc-800 w-fit">
            {["day", "week"].map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m as any)}
                className={`px-6 py-1.5 text-[9px] font-heading font-bold uppercase tracking-widest rounded-md cursor-pointer transition-all ${viewMode === m ? "bg-zinc-100 text-zinc-950" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* CALENDAR STRIP */}
        <div className="flex items-center justify-center gap-4 md:gap-6 pt-2">
          {weekDays.map((day, i) => (
            <button
              key={day}
              onClick={() => setFormData({ ...formData, day_index: i })}
              className="flex flex-col items-center group cursor-pointer"
            >
              <span className={`text-[7px] font-heading font-bold tracking-[0.2em] mb-1 transition-colors ${formData.day_index === i ? "text-white" : "text-zinc-600 group-hover:text-zinc-400"}`}>
                {day}
              </span>
              <span className={`text-sm font-heading font-semibold transition-all ${formData.day_index === i ? "text-white" : "text-zinc-700 group-hover:text-zinc-500"}`}>
                {new Date(new Date().setDate(new Date().getDate() - new Date().getDay() + i)).getDate()}
              </span>
              {formData.day_index === i && <div className="w-1 h-1 bg-white rounded-full mt-1.5" />}
            </button>
          ))}
        </div>
        <div />
      </div>

      {/* FORM SECTION */}
      <div className="max-w-2xl mx-auto w-full space-y-8">
        <form onSubmit={handleAddTask} className="space-y-4">
          <div className="group border-b border-zinc-800 py-4 transition-all focus-within:border-white">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="+ ADD TO THE FLOW"
              className="w-full bg-transparent outline-none text-[10px] font-heading font-semibold uppercase tracking-[0.2em] text-zinc-500 placeholder:text-zinc-700 focus:text-white transition-all"
            />
          </div>
          
          <div className="flex gap-4 justify-end">
             <select 
                value={formData.mode_id}
                onChange={(e) => setFormData({...formData, mode_id: e.target.value})}
                className="bg-transparent text-[8px] font-heading font-bold uppercase tracking-widest text-zinc-500 outline-none cursor-pointer hover:text-white"
             >
                {modes.map(m => <option key={m.id} value={m.id} className="bg-zinc-950 text-white">{m.label}</option>)}
             </select>

             <select 
                value={formData.day_index}
                onChange={(e) => setFormData({...formData, day_index: Number(e.target.value)})}
                className="bg-transparent text-[8px] font-heading font-bold uppercase tracking-widest text-zinc-500 outline-none cursor-pointer hover:text-white"
             >
                {weekDays.map((d, i) => <option key={d} value={i} className="bg-zinc-950 text-white">{d}</option>)}
             </select>
             <button type="submit" className="hidden" />
          </div>
        </form>

        {/* LIST SECTION */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-10 text-[8px] text-zinc-500 animate-pulse uppercase tracking-widest">Loading Flow...</div>
          ) : filteredTasks.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleTask(item.id, item.is_done)}
              className={`flex items-center gap-4 p-4 bg-zinc-900/20 rounded-xl border-l-2 transition-all group cursor-pointer hover:bg-zinc-900/40 ${item.is_done ? 'opacity-30 border-zinc-800' : 'border-zinc-500'}`}
            >
              <div className={`w-4 h-4 border rounded-full transition-all ${item.is_done ? 'bg-white border-white' : 'border-zinc-700 group-hover:border-white'}`} />
              <span className={`text-xs font-sans font-light uppercase tracking-wider transition-all ${item.is_done ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>
                {item.title}
              </span>
              <span className="ml-auto text-[7px] font-heading font-bold text-zinc-600 uppercase tracking-widest">
                {item.modes?.label} • {weekDays[item.day_of_week]}
              </span>
            </div>
          ))}
          {!loading && filteredTasks.length === 0 && (
            <div className="text-center py-10 text-[10px] text-zinc-700 uppercase tracking-widest font-heading">
              No tasks in the flow for {weekDays[formData.day_index]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}