import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, MessageSquare, Bot, Zap, Smartphone, X } from 'lucide-react';

export default function AutomationsList() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFlow, setNewFlow] = useState({ name: '', instance: '1' });

  const automations = [
    { id: '1', name: 'Atendimento Inicial (WhatsApp)', status: 'active', type: 'whatsapp', instanceName: 'WhatsApp Principal' },
    { id: '2', name: 'Follow-up Orçamento', status: 'inactive', type: 'trigger', instanceName: 'Instagram Oficial' },
  ];

  const instances = [
    { id: '1', name: 'WhatsApp Principal', type: 'whatsapp' },
    { id: '2', name: 'Instagram Oficial', type: 'instagram' },
    { id: '3', name: 'WhatsApp Suporte', type: 'whatsapp' },
  ];

  const handleCreateFlow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlow.name) return;
    // In a real app, we would save this to the backend and get an ID
    const newId = Date.now().toString();
    navigate(`/automations/${newId}`);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-50 relative">
      <header className="px-8 py-6 border-b border-zinc-200 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Bot className="w-5 h-5 text-indigo-600" />
            </div>
            Automações
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Crie fluxos conversacionais e automações com IA.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Novo Fluxo
        </button>
      </header>

      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {automations.map((auto) => (
            <Link 
              key={auto.id} 
              to={`/automations/${auto.id}`}
              className="group bg-white rounded-2xl border border-zinc-200/80 overflow-hidden hover:shadow-lg hover:shadow-zinc-200/50 hover:border-indigo-200/50 transition-all duration-300 flex flex-col relative"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-50/50 to-transparent rounded-bl-full -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="p-6 border-b border-zinc-100">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300 ${auto.type === 'whatsapp' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-pink-50 text-pink-600 border border-pink-100'}`}>
                    {auto.type === 'whatsapp' ? <MessageSquare className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${auto.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-zinc-50 text-zinc-600 border-zinc-200'}`}>
                    {auto.status === 'active' ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 group-hover:text-indigo-600 transition-colors">{auto.name}</h3>
              </div>
              
              <div className="px-6 py-4 bg-zinc-50/50 mt-auto space-y-2">
                <p className="text-sm text-zinc-600 flex items-center gap-2 font-medium">
                  <Smartphone className="w-4 h-4 text-zinc-400" />
                  {auto.instanceName}
                </p>
                <p className="text-sm text-indigo-600 flex items-center gap-2 font-medium">
                  <Bot className="w-4 h-4 text-indigo-400" />
                  IA habilitada
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Create Flow Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col animate-in zoom-in-95 duration-200 border border-zinc-200/50">
            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between bg-white rounded-t-2xl">
              <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-indigo-600" />
                </div>
                Novo Fluxo de Automação
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateFlow} className="p-6 space-y-5">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-semibold text-zinc-900">Nome do Fluxo</label>
                <input 
                  id="name"
                  type="text" 
                  required
                  placeholder="Ex: Boas-vindas WhatsApp"
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                  value={newFlow.name}
                  onChange={(e) => setNewFlow({...newFlow, name: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="instance" className="text-sm font-semibold text-zinc-900">Instância / Canal</label>
                <select 
                  id="instance"
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all shadow-sm"
                  value={newFlow.instance}
                  onChange={(e) => setNewFlow({...newFlow, instance: e.target.value})}
                >
                  {instances.map(inst => (
                    <option key={inst.id} value={inst.id}>{inst.name}</option>
                  ))}
                </select>
                <p className="text-xs text-zinc-500">Selecione em qual canal esta automação irá rodar.</p>
              </div>

              <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-colors shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={!newFlow.name}
                  className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  Criar Fluxo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
