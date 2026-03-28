import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { AlertCircle, Clock, CheckCircle2, Trash2 } from 'lucide-react'
import ConfirmModal from './ConfirmModal'

export default function TicketList({ searchQuery = '', categoryId = '', status = '', priority = '' }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Estados para el Modal de Confirmación
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [ticketToDelete, setTicketToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // 📖 Operación READ: Obtener los tickets de la base de datos con filtros
  const fetchTickets = async () => {
    try {
      setLoading(true)
      
      let query = supabase
        .from('tickets')
        .select(`
          *,
          categories (
            name,
            color
          )
        `)

      // Aplicar filtros de Supabase dinámicamente
      if (searchQuery) {
        query = query.ilike('title', `%${searchQuery}%`)
      }
      
      if (categoryId) {
        query = query.eq('category_id', categoryId)
      }

      if (status) {
        query = query.eq('status', status)
      }

      if (priority) {
        query = query.eq('priority', priority)
      }

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) throw error
      setTickets(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [searchQuery, categoryId, status, priority])

  // 🗑️ Operación DELETE: Eliminar un ticket
  const prepareDelete = (ticket) => {
    setTicketToDelete(ticket)
    setIsModalOpen(true)
  }

  const handleDelete = async () => {
    if (!ticketToDelete) return
    setIsDeleting(true)
    const { error } = await supabase.from('tickets').delete().eq('id', ticketToDelete.id)
    
    if (error) {
      alert('Error al eliminar ticket: ' + error.message)
    } else {
      fetchTickets()
    }
    
    setIsDeleting(false)
    setIsModalOpen(false)
    setTicketToDelete(null)
  }

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>
  )

  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
      <AlertCircle className="w-5 h-5 flex-shrink-0" />
      <p>Error al cargar tickets: {error}</p>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Tus Tickets</h2>
        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full ring-1 ring-indigo-200">
          {tickets.length} Total
        </span>
      </div>

      {tickets.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-3xl">
          <p className="text-slate-400">No hay tickets registrados aún.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-lg transition-all">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                    {ticket.status === 'open' && (
                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        <Clock className="w-3 h-3" /> Abierto
                      </span>
                    )}
                    {ticket.status === 'in_progress' && (
                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                        <Clock className="w-3 h-3" /> En Progreso
                      </span>
                    )}
                    {ticket.status === 'resolved' && (
                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Resuelto
                      </span>
                    )}
                    {ticket.status === 'closed' && (
                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200">
                        <CheckCircle2 className="w-3 h-3" /> Cerrado
                      </span>
                    )}

                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                       ID: {ticket.id.slice(0, 8)}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                    {ticket.title}
                  </h3>
                  <p className="text-slate-500 text-sm mt-1 line-clamp-2">
                    {ticket.description}
                  </p>
                </div>
                <button 
                  onClick={() => prepareDelete(ticket)}
                  className="text-red-400 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
                  title="Eliminar Ticket"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
                <div className="flex items-center gap-4">
                  <span>Prioridad: <b className="text-slate-600 font-medium capitalize">{ticket.priority}</b></span>
                  {ticket.categories && (
                    <span className="flex items-center gap-1.5">
                      Categoría: 
                      <span 
                        className="inline-block w-2 h-2 rounded-full" 
                        style={{ backgroundColor: ticket.categories.color }}
                      ></span>
                      <b className="text-slate-600 font-medium">{ticket.categories.name}</b>
                    </span>
                  )}
                </div>
                <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Confirmación Pro */}
      <ConfirmModal 
        isOpen={isModalOpen}
        loading={isDeleting}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleDelete}
        title="¿Eliminar ticket?"
        message={`¿Estás seguro de que quieres eliminar el ticket "${ticketToDelete?.title}"? Esta acción no se puede deshacer.`}
      />
    </div>
  )
}
