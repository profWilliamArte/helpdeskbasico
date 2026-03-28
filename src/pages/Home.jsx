import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { LayoutDashboard, Ticket, Users, Layers, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Home() {
  const [stats, setStats] = useState({
    tickets: 0,
    categories: 0,
    openTickets: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    const { count: ticketsCount } = await supabase.from('tickets').select('*', { count: 'exact', head: true })
    const { count: categoriesCount } = await supabase.from('categories').select('*', { count: 'exact', head: true })
    const { count: openCount } = await supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('status', 'open')
    
    setStats({
      tickets: ticketsCount || 0,
      categories: categoriesCount || 0,
      openTickets: openCount || 0
    })
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Panel Principal</h1>
        <p className="text-slate-500 mt-2 text-lg">Bienvenido al sistema de soporte técnico educativo.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <ModuleCard 
          to="/tickets"
          icon={<Ticket className="w-6 h-6" />}
          title="Gestión de Tickets"
          description="Administra incidencias, errores y solicitudes de soporte."
          count={stats.tickets}
          badge={`${stats.openTickets} Abiertos`}
          color="indigo"
          active
        />
        <ModuleCard 
          to="/categories"
          icon={<Layers className="w-6 h-6" />}
          title="Categorías"
          description="Configura las etiquetas y tipos de tickets."
          count={stats.categories}
          color="emerald"
          active
        />
        <ModuleCard 
          icon={<Users className="w-6 h-6" />}
          title="Personal (Próximamente)"
          description="Gestión de agentes y clientes del sistema."
          count="0"
          color="slate"
        />
      </div>

      <div className="bg-white rounded-[2rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1 space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full font-bold text-sm">
            <LayoutDashboard className="w-4 h-4" />
            <span>Resumen de Actividad</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900">Estado del Sistema</h2>
          <p className="text-slate-500 max-w-md">
            Actualmente tienes **{stats.openTickets} tickets abiertos** que requieren atención inmediata. 
            El sistema está conectado a **Supabase** y sincronizado en tiempo real.
          </p>
          <div className="pt-2">
            <Link to="/tickets" className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200">
              Ir a Tickets <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="w-full max-w-[320px] bg-indigo-600 rounded-3xl p-8 text-white shadow-2xl shadow-indigo-200">
          <h4 className="font-bold opacity-80 uppercase tracking-widest text-xs mb-6">Eficiencia Total</h4>
          <div className="relative h-32 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="12" fill="transparent" className="opacity-10" />
              <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray="364.4" strokeDashoffset="100.2" className="drop-shadow-lg" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black leading-none">72%</span>
              <span className="text-[10px] opacity-60 uppercase font-bold tracking-tighter">Resueltos</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ to, icon, title, description, count, badge, color, active = false }) {
  const content = (
    <div className={`p-8 rounded-[2rem] border transition-all h-full group flex flex-col ${
      active 
        ? `bg-white border-slate-100 shadow-xl shadow-slate-100 hover:border-${color}-400 hover:shadow-2xl hover:shadow-${color}-100` 
        : 'bg-slate-50/50 border-slate-100 grayscale opacity-70 pointer-events-none'
    }`}>
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all ${
        active ? `bg-${color}-600 text-white shadow-lg shadow-${color}-100` : 'bg-slate-200 text-slate-400'
      }`}>
        {icon}
      </div>
      <div className="flex-grow">
        <h3 className="text-xl font-black text-slate-800 mb-3 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{title}</h3>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed line-clamp-2">{description}</p>
      </div>
      <div className="flex justify-between items-end pt-4 border-t border-slate-50">
        <div>
          <span className="block text-2xl font-black text-slate-900">{count}</span>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Registros</span>
        </div>
        {badge && (
          <span className={`px-3 py-1 bg-${color}-50 text-${color}-700 rounded-lg text-[10px] font-black uppercase tracking-wider border border-${color}-100 ring-2 ring-transparent group-hover:ring-${color}-100 transition-all`}>
            {badge}
          </span>
        )}
      </div>
    </div>
  )

  if (active && to) {
    return <Link to={to} className="block transition-all hover:-translate-y-2">{content}</Link>
  }

  return content
}
