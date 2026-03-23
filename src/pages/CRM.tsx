import { Search, Plus, MoreVertical, Mail, Phone, Calendar, Users } from 'lucide-react';
import { cn } from '../lib/utils';

export default function CRM() {
  const clients = [
    { id: 1, name: 'Maria Silva', email: 'maria.silva@email.com', phone: '(11) 98765-4321', status: 'lead', date: '10/05/2024', type: 'Casamento' },
    { id: 2, name: 'João e Ana', email: 'joao.ana@email.com', phone: '(11) 91234-5678', status: 'active', date: '15/08/2024', type: 'Casamento' },
    { id: 3, name: 'Pedro Santos', email: 'pedro.s@email.com', phone: '(11) 99876-5432', status: 'completed', date: '02/02/2024', type: 'Formatura' },
    { id: 4, name: 'Família Oliveira', email: 'oliveiras@email.com', phone: '(11) 97777-8888', status: 'lead', date: 'A definir', type: 'Ensaio Família' },
  ];

  return (
    <div className="flex flex-col h-full bg-zinc-50 relative">
      <header className="px-8 py-6 border-b border-zinc-200 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-600" />
            </div>
            CRM
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Gestão de clientes, leads e contatos.</p>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-sm hover:shadow-md active:scale-[0.98]">
          <Plus className="w-4 h-4" />
          Novo Cliente
        </button>
      </header>

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-200/80 flex flex-col overflow-hidden">
            <div className="p-5 border-b border-zinc-100 flex items-center justify-between gap-4 bg-zinc-50/30">
              <div className="relative flex-1 max-w-md group">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Buscar clientes por nome, email ou telefone..." 
                  className="w-full pl-9 pr-4 py-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all shadow-sm bg-white"
                />
              </div>
              <div className="flex items-center gap-3">
                <select className="border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white text-zinc-700 shadow-sm transition-all cursor-pointer hover:border-zinc-300">
                  <option value="all">Todos os Status</option>
                  <option value="lead">Leads</option>
                  <option value="active">Ativos</option>
                  <option value="completed">Concluídos</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50/80 border-b border-zinc-100 text-xs uppercase tracking-wider text-zinc-500 font-semibold">
                    <th className="px-6 py-4">Cliente</th>
                    <th className="px-6 py-4">Contato</th>
                    <th className="px-6 py-4">Tipo / Data</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {clients.map((client) => (
                    <tr key={client.id} className="hover:bg-zinc-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold border border-indigo-100/50 shadow-sm">
                            {client.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-zinc-900 group-hover:text-indigo-600 transition-colors">{client.name}</p>
                            <p className="text-xs text-zinc-500 mt-0.5">Adicionado recentemente</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2 text-sm text-zinc-600">
                            <Mail className="w-3.5 h-3.5 text-zinc-400" />
                            {client.email}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-zinc-600">
                            <Phone className="w-3.5 h-3.5 text-zinc-400" />
                            {client.phone}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-sm font-medium text-zinc-900">{client.type}</span>
                          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                            {client.date}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2.5 py-1 text-xs font-semibold rounded-full border",
                          client.status === 'lead' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                          client.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          'bg-zinc-100 text-zinc-700 border-zinc-200'
                        )}>
                          {client.status === 'lead' ? 'Lead' : client.status === 'active' ? 'Ativo' : 'Concluído'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-zinc-400 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-50 transition-colors">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="p-5 border-t border-zinc-100 flex items-center justify-between text-sm text-zinc-500 bg-zinc-50/30">
              <span>Mostrando <span className="font-medium text-zinc-900">4</span> de <span className="font-medium text-zinc-900">4</span> clientes</span>
              <div className="flex gap-2">
                <button className="px-4 py-2 border border-zinc-200 rounded-xl hover:bg-zinc-50 disabled:opacity-50 transition-colors bg-white shadow-sm font-medium">Anterior</button>
                <button className="px-4 py-2 border border-zinc-200 rounded-xl hover:bg-zinc-50 disabled:opacity-50 transition-colors bg-white shadow-sm font-medium">Próxima</button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
