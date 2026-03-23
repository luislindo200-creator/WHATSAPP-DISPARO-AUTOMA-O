import React, { useState } from 'react';
import { Bot, Plus, Search, MoreVertical, Edit2, Trash2, Power, Sparkles, MessageSquare, X, Settings2, ChevronDown, ChevronUp, Key } from 'lucide-react';
import { cn } from '../lib/utils';

const initialAgents = [
  {
    id: 1,
    name: 'Assistente Comercial',
    role: 'Vendas e Qualificação',
    model: 'gpt-4o',
    status: 'active',
    calls: 1240,
    description: 'Agente focado em qualificar leads que chegam pelo WhatsApp e agendar reuniões.',
    color: 'bg-blue-500',
    tone: 'persuasive',
    temperature: 0.7
  },
  {
    id: 2,
    name: 'Gerador de Orçamentos',
    role: 'Financeiro',
    model: 'claude-3-5-sonnet',
    status: 'active',
    calls: 850,
    description: 'Lê as necessidades do cliente e gera um orçamento base com os pacotes disponíveis.',
    color: 'bg-emerald-500',
    tone: 'professional',
    temperature: 0.3
  },
  {
    id: 3,
    name: 'Suporte Pós-Venda',
    role: 'Atendimento',
    model: 'gpt-4o-mini',
    status: 'inactive',
    calls: 320,
    description: 'Responde dúvidas frequentes sobre prazos de entrega e acesso à galeria de fotos.',
    color: 'bg-purple-500',
    tone: 'friendly',
    temperature: 0.5
  },
];

const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'];

export default function Agents() {
  const [agents, setAgents] = useState(initialAgents);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const [apiKeys, setApiKeys] = useState({
    openai: '',
    anthropic: '',
    gemini: ''
  });
  
  const [newAgent, setNewAgent] = useState({
    name: '',
    role: '',
    model: 'gpt-4o-mini',
    description: '',
    tone: 'friendly',
    temperature: 0.7
  });

  const filteredAgents = agents.filter(agent => 
    agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agent.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgent.name || !newAgent.role) return;

    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    const agent = {
      id: Date.now(),
      name: newAgent.name,
      role: newAgent.role,
      model: newAgent.model,
      description: newAgent.description,
      tone: newAgent.tone,
      temperature: newAgent.temperature,
      status: 'active',
      calls: 0,
      color: randomColor
    };

    setAgents([agent, ...agents]);
    closeModal();
  };

  const handleSaveApiKeys = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically save these to your backend securely
    setIsApiModalOpen(false);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setShowAdvanced(false);
    setNewAgent({ name: '', role: '', model: 'gpt-4o-mini', description: '', tone: 'friendly', temperature: 0.7 });
  };

  const toggleAgentStatus = (id: number) => {
    setAgents(agents.map(a => 
      a.id === id ? { ...a, status: a.status === 'active' ? 'inactive' : 'active' } : a
    ));
  };

  const deleteAgent = (id: number) => {
    setAgents(agents.filter(a => a.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-zinc-50 relative">
      <header className="px-8 py-6 border-b border-zinc-200/60 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2 tracking-tight">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Bot className="w-5 h-5 text-purple-600" />
            </div>
            Agentes IA
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Gerencie seus assistentes virtuais e configure seus comportamentos.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsApiModalOpen(true)}
            className="flex items-center gap-2 bg-white border border-zinc-200/60 text-zinc-700 px-4 py-2.5 rounded-xl font-medium hover:bg-zinc-50 transition-colors shadow-sm"
          >
            <Key className="w-4 h-4" />
            Chaves de API
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-purple-700 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Novo Agente
          </button>
        </div>
      </header>

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Search and Filter */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md group">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-purple-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Buscar agentes..." 
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Agents Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAgents.map((agent) => (
              <div key={agent.id} className={cn("bg-white rounded-2xl border border-zinc-200/80 overflow-hidden hover:shadow-lg hover:shadow-zinc-200/50 hover:border-purple-200/50 transition-all duration-300 flex flex-col relative group", agent.status === 'inactive' && "opacity-75 grayscale-[0.5]")}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-50/50 to-transparent rounded-bl-full -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="p-6 border-b border-zinc-100">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform duration-300", agent.color)}>
                        <Bot className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-zinc-900 group-hover:text-purple-600 transition-colors">{agent.name}</h3>
                        <p className="text-xs font-medium text-zinc-500">{agent.role}</p>
                      </div>
                    </div>
                    <button className="text-zinc-400 hover:text-zinc-600 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col gap-4">
                  <p className="text-sm text-zinc-600 line-clamp-2 leading-relaxed">{agent.description}</p>
                  
                  <div className="flex items-center gap-2 mt-auto">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 border border-zinc-200/60 text-xs font-medium text-zinc-600">
                      <Sparkles className="w-3.5 h-3.5" />
                      {agent.model}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 border border-zinc-200/60 text-xs font-medium text-zinc-600">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {agent.calls} interações
                    </span>
                  </div>
                </div>

                <div className="px-6 py-4 bg-zinc-50/50 border-t border-zinc-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "w-2 h-2 rounded-full shadow-sm",
                      agent.status === 'active' ? "bg-emerald-500 shadow-emerald-500/20" : "bg-zinc-300"
                    )} />
                    <span className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">
                      {agent.status === 'active' ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <button className="p-2 text-zinc-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors" title="Editar">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => toggleAgentStatus(agent.id)}
                      className={cn("p-2 rounded-lg transition-colors", 
                        agent.status === 'active' 
                          ? "text-zinc-400 hover:text-amber-600 hover:bg-amber-50" 
                          : "text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50"
                      )} 
                      title={agent.status === 'active' ? 'Desativar' : 'Ativar'}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => deleteAgent(agent.id)}
                      className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" 
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredAgents.length === 0 && (
            <div className="text-center py-12">
              <div className="w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-6 h-6 text-zinc-400" />
              </div>
              <h3 className="text-lg font-medium text-zinc-900 mb-1">Nenhum agente encontrado</h3>
              <p className="text-zinc-500">Tente buscar com outros termos ou crie um novo agente.</p>
            </div>
          )}

        </div>
      </main>

      {/* API Keys Modal */}
      {isApiModalOpen && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 border border-zinc-200/50">
            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-white rounded-t-2xl">
              <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center">
                  <Key className="w-4 h-4 text-zinc-600" />
                </div>
                Chaves de API
              </h2>
              <button 
                onClick={() => setIsApiModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSaveApiKeys} className="p-6 space-y-5 overflow-y-auto">
              <p className="text-sm text-zinc-500 mb-4">
                Configure as chaves de API dos provedores de IA para que os agentes possam gerar respostas.
              </p>

              <div className="space-y-2">
                <label htmlFor="openai" className="text-sm font-semibold text-zinc-900">OpenAI API Key (GPT-4o)</label>
                <input 
                  id="openai"
                  type="password" 
                  placeholder="sk-..."
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                  value={apiKeys.openai}
                  onChange={(e) => setApiKeys({...apiKeys, openai: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="anthropic" className="text-sm font-semibold text-zinc-900">Anthropic API Key (Claude)</label>
                <input 
                  id="anthropic"
                  type="password" 
                  placeholder="sk-ant-..."
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                  value={apiKeys.anthropic}
                  onChange={(e) => setApiKeys({...apiKeys, anthropic: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="gemini" className="text-sm font-semibold text-zinc-900">Google Gemini API Key</label>
                <input 
                  id="gemini"
                  type="password" 
                  placeholder="AIzaSy..."
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                  value={apiKeys.gemini}
                  onChange={(e) => setApiKeys({...apiKeys, gemini: e.target.value})}
                />
              </div>

              <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-end gap-3 shrink-0 sticky bottom-0 bg-white">
                <button 
                  type="button"
                  onClick={() => setIsApiModalOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-colors shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors shadow-sm"
                >
                  Salvar Chaves
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Agent Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 border border-zinc-200/50">
            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-white rounded-t-2xl">
              <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-purple-600" />
                </div>
                Novo Agente IA
              </h2>
              <button 
                onClick={closeModal}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateAgent} className="p-6 space-y-5 overflow-y-auto">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-semibold text-zinc-900">Nome do Agente</label>
                <input 
                  id="name"
                  type="text" 
                  required
                  placeholder="Ex: Assistente de Vendas"
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                  value={newAgent.name}
                  onChange={(e) => setNewAgent({...newAgent, name: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="role" className="text-sm font-semibold text-zinc-900">Função / Departamento</label>
                <input 
                  id="role"
                  type="text" 
                  required
                  placeholder="Ex: Comercial"
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                  value={newAgent.role}
                  onChange={(e) => setNewAgent({...newAgent, role: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="model" className="text-sm font-semibold text-zinc-900">Modelo de IA</label>
                <select 
                  id="model"
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white transition-all shadow-sm"
                  value={newAgent.model}
                  onChange={(e) => setNewAgent({...newAgent, model: e.target.value})}
                >
                  <option value="gpt-4o">GPT-4o (OpenAI)</option>
                  <option value="gpt-4o-mini">GPT-4o Mini (OpenAI)</option>
                  <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Anthropic)</option>
                  <option value="claude-3-haiku">Claude 3 Haiku (Anthropic)</option>
                  <option value="gemini-pro">Gemini Pro (Google)</option>
                  <option value="gemini-flash">Gemini Flash (Google)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-semibold text-zinc-900">Descrição</label>
                <textarea 
                  id="description"
                  rows={3}
                  placeholder="Descreva o que este agente faz..."
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 resize-none transition-all shadow-sm"
                  value={newAgent.description}
                  onChange={(e) => setNewAgent({...newAgent, description: e.target.value})}
                />
              </div>

              {/* Advanced Settings Toggle */}
              <div className="pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
                >
                  <Settings2 className="w-4 h-4" />
                  Configurações Avançadas
                  {showAdvanced ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
                </button>
              </div>

              {/* Advanced Settings Content */}
              {showAdvanced && (
                <div className="space-y-5 pt-4 border-t border-zinc-100 animate-in slide-in-from-top-2 duration-200">
                  <div className="space-y-2">
                    <label htmlFor="tone" className="text-sm font-semibold text-zinc-900">Tom de Voz</label>
                    <select 
                      id="tone"
                      className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white transition-all shadow-sm"
                      value={newAgent.tone}
                      onChange={(e) => setNewAgent({...newAgent, tone: e.target.value})}
                    >
                      <option value="friendly">Amigável e Empático</option>
                      <option value="professional">Profissional e Direto</option>
                      <option value="persuasive">Persuasivo / Vendas</option>
                      <option value="enthusiastic">Entusiasta</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label htmlFor="temperature" className="text-sm font-semibold text-zinc-900">Criatividade (Temperatura)</label>
                      <span className="text-sm font-semibold text-purple-700 bg-purple-100 px-2.5 py-1 rounded-lg">
                        {newAgent.temperature.toFixed(1)}
                      </span>
                    </div>
                    <input 
                      id="temperature"
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.1"
                      className="w-full accent-purple-600"
                      value={newAgent.temperature}
                      onChange={(e) => setNewAgent({...newAgent, temperature: parseFloat(e.target.value)})}
                    />
                    <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                      <span>Mais Preciso</span>
                      <span>Mais Criativo</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-end gap-3 shrink-0 sticky bottom-0 bg-white">
                <button 
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-colors shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={!newAgent.name || !newAgent.role}
                  className="px-4 py-2.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  Criar Agente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
