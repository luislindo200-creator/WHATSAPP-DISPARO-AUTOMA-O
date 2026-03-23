import { Plus, MoreHorizontal, Calendar, MessageSquare } from 'lucide-react';

export default function Projects() {
  const columns = [
    { id: 'leads', title: 'Novos Leads', count: 2 },
    { id: 'negotiation', title: 'Em Negociação', count: 1 },
    { id: 'scheduled', title: 'Agendados', count: 2 },
    { id: 'editing', title: 'Em Edição', count: 1 },
    { id: 'completed', title: 'Finalizados', count: 0 },
  ];

  const cards = [
    { id: 1, column: 'leads', title: 'Casamento Maria & João', client: 'Maria Silva', date: '10/05/2024', value: 'R$ 4.500', tags: ['Casamento'] },
    { id: 2, column: 'leads', title: 'Ensaio Gestante', client: 'Ana Paula', date: 'A definir', value: 'R$ 800', tags: ['Ensaio'] },
    { id: 3, column: 'negotiation', title: 'Cobertura Aniversário', client: 'Carlos', date: '20/06/2024', value: 'R$ 1.200', tags: ['Evento'] },
    { id: 4, column: 'scheduled', title: 'Casamento Pedro & Julia', client: 'Pedro Santos', date: '15/08/2024', value: 'R$ 5.000', tags: ['Casamento'] },
    { id: 5, column: 'scheduled', title: 'Ensaio Casal', client: 'Lucas e Marta', date: '05/04/2024', value: 'R$ 900', tags: ['Ensaio'] },
    { id: 6, column: 'editing', title: 'Formatura Direito', client: 'Turma 2023', date: '10/02/2024', value: 'R$ 8.000', tags: ['Evento'] },
  ];

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Projetos</h1>
          <p className="text-zinc-500 mt-1">Acompanhe o status de todos os seus trabalhos.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors">
          <Plus className="w-5 h-5" />
          Novo Projeto
        </button>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 h-full min-w-max">
          {columns.map((column) => (
            <div key={column.id} className="w-80 flex flex-col bg-zinc-100/50 rounded-xl border border-zinc-200/60 p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-zinc-900">{column.title}</h3>
                  <span className="bg-zinc-200 text-zinc-600 text-xs font-medium px-2 py-0.5 rounded-full">
                    {column.count}
                  </span>
                </div>
                <button className="text-zinc-400 hover:text-zinc-600">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3">
                {cards.filter(c => c.column === column.id).map((card) => (
                  <div key={card.id} className="bg-white p-4 rounded-lg shadow-sm border border-zinc-200 cursor-grab hover:border-indigo-300 transition-colors">
                    <div className="flex gap-1 mb-2">
                      {card.tags.map(tag => (
                        <span key={tag} className="text-[10px] font-medium px-2 py-0.5 rounded bg-indigo-50 text-indigo-600 uppercase tracking-wider">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h4 className="font-medium text-zinc-900 mb-1">{card.title}</h4>
                    <p className="text-sm text-zinc-500 mb-3">{card.client}</p>
                    
                    <div className="flex items-center justify-between text-xs text-zinc-500 pt-3 border-t border-zinc-100">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {card.date}
                      </div>
                      <span className="font-medium text-zinc-900">{card.value}</span>
                    </div>
                  </div>
                ))}
                
                <button className="w-full py-2 flex items-center justify-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/50 rounded-lg transition-colors border border-dashed border-zinc-300">
                  <Plus className="w-4 h-4" />
                  Adicionar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
