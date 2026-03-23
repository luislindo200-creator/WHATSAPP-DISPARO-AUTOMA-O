import React, { useState } from 'react';
import { Smartphone, Plus, Search, MoreVertical, Trash2, RefreshCw, CheckCircle2, X, MessageCircle, Instagram, AlertCircle, QrCode, Send, LayoutTemplate, Settings, Info, Save } from 'lucide-react';
import { cn } from '../lib/utils';
import { sendWhatsAppMessage, fetchWhatsAppTemplates, WhatsAppChannel } from '../services/whatsappService';

const initialChannels = [
  {
    id: 1,
    name: 'WhatsApp Principal',
    type: 'whatsapp',
    identifier: '+55 11 99999-9999',
    status: 'connected',
    lastSync: 'Há 5 min'
  },
  {
    id: 2,
    name: 'Instagram Oficial',
    type: 'instagram',
    identifier: '@photoflow_oficial',
    status: 'connected',
    lastSync: 'Há 12 min'
  },
  {
    id: 3,
    name: 'WhatsApp Suporte',
    type: 'whatsapp',
    identifier: '+55 11 98888-8888',
    status: 'disconnected',
    lastSync: 'Há 2 dias'
  },
];

const getTemplateVariableCount = (template: any) => {
  if (!template || !template.components) return 0;
  const body = template.components.find((c: any) => c.type === 'BODY');
  if (!body || !body.text) return 0;
  
  // Find all matches of {{1}}, {{2}}, etc.
  const matches = body.text.match(/\{\{\d+\}\}/g);
  if (!matches) return 0;
  
  // Return the highest number found
  const numbers = matches.map((m: string) => parseInt(m.replace(/[{}]/g, '')));
  return Math.max(...numbers, 0);
};

export default function Channels() {
  const [channels, setChannels] = useState(initialChannels);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  
  const [testModal, setTestModal] = useState({
    isOpen: false,
    channel: null as any,
    to: '',
    message: '',
    status: 'idle' as 'idle' | 'loading' | 'success' | 'error',
    errorMsg: '',
    isTemplate: false,
    template: null as any,
    variables: [] as string[]
  });
  
  const [templatesModal, setTemplatesModal] = useState({
    isOpen: false,
    channel: null as any,
    templates: [] as any[],
    loading: false,
    error: ''
  });

  const [detailsModal, setDetailsModal] = useState({
    isOpen: false,
    channel: null as any,
    activeTab: 'details' as 'details' | 'templates' | 'settings',
    editMode: false,
    editedChannel: null as any,
    templates: [] as any[],
    templatesLoading: false,
    templatesError: ''
  });
  
  const [newChannel, setNewChannel] = useState({
    name: '',
    type: 'whatsapp',
    accessToken: '',
    phoneNumberId: '',
    wabaId: '',
  });

  const filteredChannels = channels.filter(channel => 
    channel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    channel.identifier.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannel.name) return;

    if (newChannel.type === 'whatsapp') {
      // Show QR Code simulation for WhatsApp
      setShowQrCode(true);
    } else {
      // Directly add for Instagram and WhatsApp Official (simulating OAuth/API connection)
      addChannel();
    }
  };

  const addChannel = () => {
    const channel = {
      id: Date.now(),
      name: newChannel.name,
      type: newChannel.type,
      identifier: newChannel.type === 'whatsapp' ? 'Aguardando conexão...' : newChannel.type === 'whatsapp_official' ? 'API Oficial' : '@novo_perfil',
      status: newChannel.type === 'whatsapp' ? 'connecting' : 'connected',
      lastSync: 'Agora',
      phoneNumberId: newChannel.phoneNumberId,
      wabaId: newChannel.wabaId,
      accessToken: newChannel.accessToken
    };

    setChannels([channel, ...channels]);
    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setShowQrCode(false);
    setNewChannel({ name: '', type: 'whatsapp', accessToken: '', phoneNumberId: '', wabaId: '' });
  };

  const deleteChannel = (id: number) => {
    setChannels(channels.filter(c => c.id !== id));
  };

  const handleTestMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testModal.channel || !testModal.to) return;
    if (!testModal.isTemplate && !testModal.message) return;
    
    setTestModal(prev => ({ ...prev, status: 'loading', errorMsg: '' }));
    
    try {
      let messagePayload: any = testModal.message;
      
      if (testModal.isTemplate && testModal.template) {
        // Construct template payload for Meta API
        messagePayload = {
          name: testModal.template.name,
          language: { code: testModal.template.language },
          components: []
        };
        
        if (testModal.variables.length > 0) {
          messagePayload.components.push({
            type: 'body',
            parameters: testModal.variables.map(v => ({ type: 'text', text: v }))
          });
        }
      }
      
      await sendWhatsAppMessage(testModal.channel, testModal.to, messagePayload, testModal.isTemplate);
      setTestModal(prev => ({ ...prev, status: 'success' }));
      setTimeout(() => {
        closeTestModal();
      }, 2000);
    } catch (error: any) {
      setTestModal(prev => ({ ...prev, status: 'error', errorMsg: error.message }));
    }
  };

  const closeTestModal = () => {
    setTestModal({ isOpen: false, channel: null, to: '', message: '', status: 'idle', errorMsg: '', isTemplate: false, template: null, variables: [] });
  };

  const openTemplatesModal = async (channel: any) => {
    setTemplatesModal({ isOpen: true, channel, templates: [], loading: true, error: '' });
    try {
      const templates = await fetchWhatsAppTemplates(channel.wabaId, channel.accessToken);
      setTemplatesModal(prev => ({ ...prev, templates, loading: false }));
    } catch (error: any) {
      setTemplatesModal(prev => ({ ...prev, error: error.message, loading: false }));
    }
  };

  const closeTemplatesModal = () => {
    setTemplatesModal({ isOpen: false, channel: null, templates: [], loading: false, error: '' });
  };

  const openDetailsModal = async (channel: any, tab: 'details' | 'templates' | 'settings' = 'details') => {
    setDetailsModal({
      isOpen: true,
      channel,
      activeTab: tab,
      editMode: false,
      editedChannel: { ...channel },
      templates: [],
      templatesLoading: tab === 'templates',
      templatesError: ''
    });

    if (tab === 'templates' && channel.type === 'whatsapp_official') {
      fetchTemplatesForDetails(channel);
    }
  };

  const fetchTemplatesForDetails = async (channel: any) => {
    setDetailsModal(prev => ({ ...prev, templatesLoading: true, templatesError: '' }));
    try {
      const templates = await fetchWhatsAppTemplates(channel.wabaId, channel.accessToken);
      setDetailsModal(prev => ({ ...prev, templates, templatesLoading: false }));
    } catch (error: any) {
      setDetailsModal(prev => ({ ...prev, templatesError: error.message, templatesLoading: false }));
    }
  };

  const closeDetailsModal = () => {
    setDetailsModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleSaveDetails = () => {
    setChannels(channels.map(c => c.id === detailsModal.channel.id ? detailsModal.editedChannel : c));
    setDetailsModal(prev => ({ 
      ...prev, 
      channel: prev.editedChannel,
      editMode: false 
    }));
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'whatsapp':
      case 'whatsapp_official':
        return <MessageCircle className="w-6 h-6 text-emerald-500" />;
      case 'instagram':
        return <Instagram className="w-6 h-6 text-pink-500" />;
      default:
        return <Smartphone className="w-6 h-6 text-zinc-500" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-50 relative">
      <header className="px-8 py-6 border-b border-zinc-200 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-indigo-600" />
            </div>
            Canais e Instâncias
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Gerencie suas conexões de WhatsApp e Instagram.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Nova Instância
        </button>
      </header>

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Search */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Buscar canais..." 
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Channels Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChannels.map((channel) => (
              <div key={channel.id} className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden hover:shadow-lg hover:shadow-zinc-200/50 hover:border-indigo-200/50 transition-all duration-300 flex flex-col group">
                <div className="p-6 border-b border-zinc-100 flex items-start justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-50/50 to-transparent rounded-bl-full -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="flex items-center gap-4 z-10">
                    <div className="w-12 h-12 rounded-xl bg-white border border-zinc-100 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300">
                      {getChannelIcon(channel.type)}
                    </div>
                    <div className="cursor-pointer" onClick={() => openDetailsModal(channel)}>
                      <h3 className="font-semibold text-zinc-900 group-hover:text-indigo-600 transition-colors">{channel.name}</h3>
                      <p className="text-sm text-zinc-500 font-medium mt-0.5">{channel.identifier}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => openDetailsModal(channel)}
                    className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors z-10"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="px-6 py-4 bg-zinc-50/50 flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-2">
                    {channel.status === 'connected' ? (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-100 rounded-full">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-xs font-semibold text-emerald-700">Conectado</span>
                      </div>
                    ) : channel.status === 'connecting' ? (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-100 rounded-full">
                        <RefreshCw className="w-3 h-3 text-amber-600 animate-spin" />
                        <span className="text-xs font-semibold text-amber-700">Conectando...</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 border border-red-100 rounded-full">
                        <AlertCircle className="w-3 h-3 text-red-600" />
                        <span className="text-xs font-semibold text-red-700">Desconectado</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {channel.type === 'whatsapp_official' && (
                      <button 
                        onClick={() => openDetailsModal(channel, 'templates')}
                        className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                        title="Ver Templates da Meta"
                      >
                        <LayoutTemplate className="w-4 h-4" />
                      </button>
                    )}
                    {(channel.type === 'whatsapp' || channel.type === 'whatsapp_official') && (
                      <button 
                        onClick={() => setTestModal({ isOpen: true, channel, to: '', message: '', status: 'idle', errorMsg: '' })}
                        className="p-2 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" 
                        title="Testar Disparo"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    )}
                    <button 
                      className="p-2 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" 
                      title="Reconectar / Sincronizar"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => deleteChannel(channel.id)}
                      className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
                      title="Excluir Instância"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredChannels.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-zinc-200 border-dashed">
              <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-zinc-100">
                <Smartphone className="w-8 h-8 text-zinc-400" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-900 mb-1">Nenhum canal encontrado</h3>
              <p className="text-zinc-500 max-w-sm mx-auto">Conecte um novo número de WhatsApp ou conta do Instagram para começar a enviar mensagens.</p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="mt-6 inline-flex items-center gap-2 bg-white border border-zinc-200 text-zinc-700 px-4 py-2 rounded-xl font-medium hover:bg-zinc-50 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Adicionar Canal
              </button>
            </div>
          )}

        </div>
      </main>

      {/* Test Message Modal */}
      {testModal.isOpen && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col animate-in zoom-in-95 duration-200 border border-zinc-200/50">
            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between bg-white rounded-t-2xl">
              <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <Send className="w-4 h-4 text-emerald-600" />
                </div>
                Disparo de Teste
              </h2>
              <button 
                onClick={closeTestModal}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleTestMessage} className="p-6 space-y-5">
              <div className="p-4 bg-zinc-50/50 rounded-xl border border-zinc-200/80 mb-2">
                <p className="text-sm font-semibold text-zinc-900">{testModal.channel?.name}</p>
                <p className="text-xs text-zinc-500 mt-0.5">Tipo: {testModal.channel?.type === 'whatsapp_official' ? 'API Oficial' : 'Não Oficial'}</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="to" className="text-sm font-semibold text-zinc-900">Número de Destino</label>
                <input 
                  id="to"
                  type="text" 
                  required
                  placeholder="Ex: 5511999999999"
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  value={testModal.to}
                  onChange={(e) => setTestModal({...testModal, to: e.target.value})}
                />
                <p className="text-xs text-zinc-500">Inclua o código do país (ex: 55 para Brasil).</p>
              </div>

              {testModal.isTemplate ? (
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                    <p className="text-sm font-medium text-blue-900">Template: {testModal.template?.name}</p>
                    <p className="text-xs text-blue-700 mt-1">Preencha as variáveis abaixo para enviar o template.</p>
                  </div>
                  
                  {testModal.variables.length > 0 ? (
                    <div className="space-y-3">
                      {testModal.variables.map((v, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <label className="text-xs font-semibold text-zinc-700">Variável {`{{${idx + 1}}}`}</label>
                          <input 
                            type="text" 
                            required
                            placeholder={`Valor para {{${idx + 1}}}`}
                            className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                            value={v}
                            onChange={(e) => {
                              const newVars = [...testModal.variables];
                              newVars[idx] = e.target.value;
                              setTestModal({...testModal, variables: newVars});
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-zinc-500 italic">Este template não possui variáveis.</p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-semibold text-zinc-900">Mensagem</label>
                  <textarea 
                    id="message"
                    required
                    rows={3}
                    placeholder="Olá! Esta é uma mensagem de teste."
                    className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                    value={testModal.message}
                    onChange={(e) => setTestModal({...testModal, message: e.target.value})}
                  />
                </div>
              )}

              {testModal.status === 'error' && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm flex items-start gap-2 border border-red-100">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <p>{testModal.errorMsg}</p>
                </div>
              )}

              {testModal.status === 'success' && (
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl text-sm flex items-center gap-2 border border-emerald-100">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <p className="font-medium">Mensagem enviada com sucesso!</p>
                </div>
              )}

              <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-end gap-3">
                <button 
                  type="button"
                  onClick={closeTestModal}
                  className="px-4 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={!testModal.to || (!testModal.isTemplate && !testModal.message) || (testModal.isTemplate && testModal.variables.some(v => !v)) || testModal.status === 'loading'}
                  className="px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
                >
                  {testModal.status === 'loading' ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Enviar Teste
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {templatesModal.isOpen && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 border border-zinc-200/50">
            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-white rounded-t-2xl">
              <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <LayoutTemplate className="w-4 h-4 text-blue-600" />
                </div>
                Templates Aprovados (Meta)
              </h2>
              <button 
                onClick={closeTemplatesModal}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="p-4 bg-zinc-50/50 rounded-xl border border-zinc-200/80 mb-6">
                <p className="text-sm font-semibold text-zinc-900">Canal: {templatesModal.channel?.name}</p>
                <p className="text-xs text-zinc-500 mt-0.5">ID do Número: {templatesModal.channel?.phoneNumberId || 'Não configurado'}</p>
              </div>

              {templatesModal.loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
                  <RefreshCw className="w-8 h-8 animate-spin mb-4 text-blue-500" />
                  <p>Buscando templates na API da Meta...</p>
                </div>
              ) : templatesModal.error ? (
                <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-start gap-3 border border-red-100">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium">Erro ao buscar templates</h4>
                    <p className="text-sm mt-1">{templatesModal.error}</p>
                  </div>
                </div>
              ) : templatesModal.templates.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 border border-zinc-200 border-dashed rounded-xl">
                  <LayoutTemplate className="w-12 h-12 mx-auto mb-3 text-zinc-300" />
                  <p>Nenhum template encontrado para esta conta.</p>
                </div>
              ) : (
                <div className="border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-zinc-500 bg-zinc-50/80 border-b border-zinc-200">
                      <tr>
                        <th className="px-4 py-3 font-medium">Nome do Template</th>
                        <th className="px-4 py-3 font-medium">Categoria</th>
                        <th className="px-4 py-3 font-medium">Idioma</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 bg-white">
                      {templatesModal.templates.map((tpl: any, idx: number) => (
                        <tr key={idx} className="hover:bg-zinc-50/50 transition-colors">
                          <td className="px-4 py-3 font-medium text-zinc-900">{tpl.name}</td>
                          <td className="px-4 py-3 text-zinc-600">{tpl.category}</td>
                          <td className="px-4 py-3 text-zinc-600">{tpl.language}</td>
                          <td className="px-4 py-3">
                            <span className={cn(
                              "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold",
                              tpl.status === 'APPROVED' ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                              tpl.status === 'PENDING' ? "bg-amber-50 text-amber-700 border border-amber-100" :
                              tpl.status === 'REJECTED' ? "bg-red-50 text-red-700 border border-red-100" :
                              "bg-zinc-100 text-zinc-700 border border-zinc-200"
                            )}>
                              {tpl.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {tpl.status === 'APPROVED' && (
                              <button
                                onClick={() => {
                                  closeTemplatesModal();
                                  setTestModal({
                                    isOpen: true,
                                    channel: templatesModal.channel,
                                    to: '',
                                    message: '',
                                    status: 'idle',
                                    errorMsg: '',
                                    isTemplate: true,
                                    template: tpl,
                                    variables: Array(getTemplateVariableCount(tpl)).fill('')
                                  });
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                              >
                                <Send className="w-3.5 h-3.5" />
                                Testar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            
            <div className="px-6 py-5 border-t border-zinc-100 flex justify-end shrink-0 bg-zinc-50/50 rounded-b-2xl">
              <button 
                onClick={closeTemplatesModal}
                className="px-4 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-colors shadow-sm"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {detailsModal.isOpen && detailsModal.channel && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 overflow-hidden border border-zinc-200/50">
            
            {/* Header */}
            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center shadow-sm">
                  {getChannelIcon(detailsModal.channel.type)}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-zinc-900">{detailsModal.channel.name}</h2>
                  <div className="flex items-center gap-2 text-xs font-medium mt-0.5">
                    <span className={cn(
                      "flex items-center gap-1.5 px-2 py-0.5 rounded-full border",
                      detailsModal.channel.status === 'connected' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                      detailsModal.channel.status === 'connecting' ? "bg-amber-50 text-amber-700 border-amber-100" : "bg-red-50 text-red-700 border-red-100"
                    )}>
                      {detailsModal.channel.status === 'connected' && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>}
                      {detailsModal.channel.status === 'connecting' && <RefreshCw className="w-3 h-3 animate-spin" />}
                      {detailsModal.channel.status === 'disconnected' && <AlertCircle className="w-3 h-3" />}
                      {detailsModal.channel.status === 'connected' ? 'Conectado' :
                       detailsModal.channel.status === 'connecting' ? 'Conectando...' : 'Desconectado'}
                    </span>
                    <span className="text-zinc-300">•</span>
                    <span className="text-zinc-500">{detailsModal.channel.identifier}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={closeDetailsModal}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-zinc-200 px-6 bg-white shrink-0">
              <button
                onClick={() => setDetailsModal(prev => ({ ...prev, activeTab: 'details' }))}
                className={cn(
                  "px-4 py-3.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                  detailsModal.activeTab === 'details' 
                    ? "border-indigo-600 text-indigo-600" 
                    : "border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300"
                )}
              >
                <Info className="w-4 h-4" />
                Detalhes
              </button>
              
              {detailsModal.channel.type === 'whatsapp_official' && (
                <button
                  onClick={() => {
                    setDetailsModal(prev => ({ ...prev, activeTab: 'templates' }));
                    if (detailsModal.templates.length === 0 && !detailsModal.templatesLoading) {
                      fetchTemplatesForDetails(detailsModal.channel);
                    }
                  }}
                  className={cn(
                    "px-4 py-3.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                    detailsModal.activeTab === 'templates' 
                      ? "border-indigo-600 text-indigo-600" 
                      : "border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300"
                  )}
                >
                  <LayoutTemplate className="w-4 h-4" />
                  Templates
                </button>
              )}

              <button
                onClick={() => setDetailsModal(prev => ({ ...prev, activeTab: 'settings' }))}
                className={cn(
                  "px-4 py-3.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                  detailsModal.activeTab === 'settings' 
                    ? "border-indigo-600 text-indigo-600" 
                    : "border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300"
                )}
              >
                <Settings className="w-4 h-4" />
                Configurações
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 bg-zinc-50/50">
              
              {/* DETAILS TAB */}
              {detailsModal.activeTab === 'details' && (
                <div className="space-y-6 max-w-2xl">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-zinc-900">Informações Básicas</h3>
                    {!detailsModal.editMode ? (
                      <button 
                        onClick={() => setDetailsModal(prev => ({ ...prev, editMode: true }))}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Editar
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setDetailsModal(prev => ({ ...prev, editMode: false, editedChannel: { ...prev.channel } }))}
                          className="text-sm font-medium text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                        >
                          Cancelar
                        </button>
                        <button 
                          onClick={handleSaveDetails}
                          className="text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <Save className="w-4 h-4" />
                          Salvar
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-zinc-900">Nome da Instância</label>
                      {detailsModal.editMode ? (
                        <input 
                          type="text" 
                          className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all shadow-sm"
                          value={detailsModal.editedChannel.name}
                          onChange={(e) => setDetailsModal(prev => ({ ...prev, editedChannel: { ...prev.editedChannel, name: e.target.value } }))}
                        />
                      ) : (
                        <div className="px-3.5 py-2.5 border border-zinc-200 text-sm text-zinc-900 bg-white rounded-xl shadow-sm">
                          {detailsModal.channel.name}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-zinc-900">Identificador</label>
                      <div className="px-3.5 py-2.5 border border-zinc-200 text-sm text-zinc-500 bg-zinc-50 rounded-xl cursor-not-allowed">
                        {detailsModal.channel.identifier}
                      </div>
                    </div>

                    {detailsModal.channel.type === 'whatsapp_official' && (
                      <>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-zinc-900">ID do Número de Telefone</label>
                          {detailsModal.editMode ? (
                            <input 
                              type="text" 
                              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all shadow-sm font-mono"
                              value={detailsModal.editedChannel.phoneNumberId || ''}
                              onChange={(e) => setDetailsModal(prev => ({ ...prev, editedChannel: { ...prev.editedChannel, phoneNumberId: e.target.value } }))}
                            />
                          ) : (
                            <div className="px-3.5 py-2.5 border border-zinc-200 text-sm text-zinc-900 bg-white rounded-xl shadow-sm font-mono">
                              {detailsModal.channel.phoneNumberId || 'Não configurado'}
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-zinc-900">WABA ID (WhatsApp Business Account ID)</label>
                          {detailsModal.editMode ? (
                            <input 
                              type="text" 
                              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all shadow-sm font-mono"
                              value={detailsModal.editedChannel.wabaId || ''}
                              onChange={(e) => setDetailsModal(prev => ({ ...prev, editedChannel: { ...prev.editedChannel, wabaId: e.target.value } }))}
                            />
                          ) : (
                            <div className="px-3.5 py-2.5 border border-zinc-200 text-sm text-zinc-900 bg-white rounded-xl shadow-sm font-mono">
                              {detailsModal.channel.wabaId || 'Não configurado'}
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-zinc-900">Token de Acesso</label>
                          {detailsModal.editMode ? (
                            <input 
                              type="password" 
                              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all shadow-sm font-mono"
                              value={detailsModal.editedChannel.accessToken || ''}
                              onChange={(e) => setDetailsModal(prev => ({ ...prev, editedChannel: { ...prev.editedChannel, accessToken: e.target.value } }))}
                            />
                          ) : (
                            <div className="px-3.5 py-2.5 border border-zinc-200 text-sm text-zinc-900 bg-white rounded-xl shadow-sm font-mono">
                              {detailsModal.channel.accessToken ? '••••••••••••••••' : 'Não configurado'}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* TEMPLATES TAB */}
              {detailsModal.activeTab === 'templates' && detailsModal.channel.type === 'whatsapp_official' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-zinc-900">Templates Aprovados</h3>
                    <button 
                      onClick={() => fetchTemplatesForDetails(detailsModal.channel)}
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className={cn("w-4 h-4", detailsModal.templatesLoading && "animate-spin")} />
                      Sincronizar
                    </button>
                  </div>

                  {detailsModal.templatesLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 text-zinc-500 bg-white rounded-2xl border border-zinc-200/80 shadow-sm">
                      <RefreshCw className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
                      <p>Buscando templates na API da Meta...</p>
                    </div>
                  ) : detailsModal.templatesError ? (
                    <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-start gap-3 border border-red-100">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium">Erro ao buscar templates</h4>
                        <p className="text-sm mt-1">{detailsModal.templatesError}</p>
                      </div>
                    </div>
                  ) : detailsModal.templates.length === 0 ? (
                    <div className="text-center py-12 text-zinc-500 bg-white rounded-2xl border border-zinc-200/80 border-dashed shadow-sm">
                      <LayoutTemplate className="w-12 h-12 mx-auto mb-3 text-zinc-300" />
                      <p>Nenhum template encontrado para esta conta.</p>
                    </div>
                  ) : (
                    <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-sm">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-zinc-500 bg-zinc-50/80 border-b border-zinc-200">
                          <tr>
                            <th className="px-4 py-3.5 font-medium">Nome do Template</th>
                            <th className="px-4 py-3.5 font-medium">Categoria</th>
                            <th className="px-4 py-3.5 font-medium">Idioma</th>
                            <th className="px-4 py-3.5 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                          {detailsModal.templates.map((tpl: any, idx: number) => (
                            <tr key={idx} className="hover:bg-zinc-50/50 transition-colors">
                              <td className="px-4 py-3.5 font-medium text-zinc-900">{tpl.name}</td>
                              <td className="px-4 py-3.5 text-zinc-600">{tpl.category}</td>
                              <td className="px-4 py-3.5 text-zinc-600">{tpl.language}</td>
                              <td className="px-4 py-3.5">
                                <span className={cn(
                                  "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold",
                                  tpl.status === 'APPROVED' ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                  tpl.status === 'PENDING' ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                  tpl.status === 'REJECTED' ? "bg-red-50 text-red-700 border border-red-100" :
                                  "bg-zinc-100 text-zinc-700 border border-zinc-200"
                                )}>
                                  {tpl.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* SETTINGS TAB */}
              {detailsModal.activeTab === 'settings' && (
                <div className="space-y-6 max-w-2xl">
                  <h3 className="text-base font-semibold text-zinc-900">Configurações Avançadas</h3>
                  
                  <div className="space-y-4">
                    <div className="p-5 bg-white border border-zinc-200/80 rounded-2xl shadow-sm space-y-3">
                      <h4 className="font-semibold text-zinc-900">Webhook URL</h4>
                      <p className="text-sm text-zinc-500">URL para receber eventos de mensagens recebidas e status de envio.</p>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          readOnly
                          value={`https://api.photoflow.com/webhooks/channels/${detailsModal.channel.id}`}
                          className="flex-1 px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm bg-zinc-50 text-zinc-500 font-mono focus:outline-none"
                        />
                        <button className="px-4 py-2.5 bg-white border border-zinc-200 text-zinc-700 rounded-xl text-sm font-medium hover:bg-zinc-50 transition-colors shadow-sm">
                          Copiar
                        </button>
                      </div>
                    </div>

                    <div className="p-5 bg-red-50/50 border border-red-100 rounded-2xl space-y-3">
                      <h4 className="font-semibold text-red-900">Zona de Perigo</h4>
                      <p className="text-sm text-red-700">A exclusão do canal é irreversível e interromperá todas as automações vinculadas.</p>
                      <button 
                        onClick={() => {
                          deleteChannel(detailsModal.channel.id);
                          closeDetailsModal();
                        }}
                        className="px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors flex items-center gap-2 shadow-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                        Excluir Canal Permanentemente
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Create Channel Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 border border-zinc-200/50">
            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-white rounded-t-2xl">
              <h2 className="text-lg font-semibold text-zinc-900">
                {showQrCode ? 'Ler QR Code' : 'Nova Instância'}
              </h2>
              <button 
                onClick={closeModal}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {!showQrCode ? (
              <form onSubmit={handleCreateChannel} className="p-6 space-y-6 overflow-y-auto">
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-zinc-900">Tipo de Canal</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setNewChannel({...newChannel, type: 'whatsapp'})}
                      className={cn(
                        "flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all",
                        newChannel.type === 'whatsapp' 
                          ? "border-emerald-500 bg-emerald-50/50 text-emerald-700 shadow-sm" 
                          : "border-zinc-200 hover:border-zinc-300 text-zinc-600 hover:bg-zinc-50"
                      )}
                    >
                      <MessageCircle className={cn("w-6 h-6", newChannel.type === 'whatsapp' ? "text-emerald-500" : "text-zinc-400")} />
                      <span className="font-medium text-xs text-center leading-tight">WhatsApp<br/>(QR Code)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewChannel({...newChannel, type: 'whatsapp_official'})}
                      className={cn(
                        "flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all",
                        newChannel.type === 'whatsapp_official' 
                          ? "border-emerald-500 bg-emerald-50/50 text-emerald-700 shadow-sm" 
                          : "border-zinc-200 hover:border-zinc-300 text-zinc-600 hover:bg-zinc-50"
                      )}
                    >
                      <MessageCircle className={cn("w-6 h-6", newChannel.type === 'whatsapp_official' ? "text-emerald-500" : "text-zinc-400")} />
                      <span className="font-medium text-xs text-center leading-tight">WhatsApp<br/>(API Oficial)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewChannel({...newChannel, type: 'instagram'})}
                      className={cn(
                        "flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all",
                        newChannel.type === 'instagram' 
                          ? "border-pink-500 bg-pink-50/50 text-pink-700 shadow-sm" 
                          : "border-zinc-200 hover:border-zinc-300 text-zinc-600 hover:bg-zinc-50"
                      )}
                    >
                      <Instagram className={cn("w-6 h-6", newChannel.type === 'instagram' ? "text-pink-500" : "text-zinc-400")} />
                      <span className="font-medium text-xs text-center leading-tight">Instagram<br/>(Conta)</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-semibold text-zinc-900">Nome da Instância</label>
                  <input 
                    id="name"
                    type="text" 
                    required
                    placeholder="Ex: WhatsApp Suporte"
                    className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    value={newChannel.name}
                    onChange={(e) => setNewChannel({...newChannel, name: e.target.value})}
                  />
                  <p className="text-xs text-zinc-500">Um nome para você identificar este canal internamente.</p>
                </div>

                {newChannel.type === 'whatsapp_official' && (
                  <div className="space-y-4 pt-2 border-t border-zinc-100">
                    <div className="space-y-2">
                      <label htmlFor="phoneNumberId" className="text-sm font-semibold text-zinc-900">ID do Número de Telefone</label>
                      <input 
                        id="phoneNumberId"
                        type="text" 
                        required
                        placeholder="Ex: 104567890123456"
                        className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
                        value={newChannel.phoneNumberId || ''}
                        onChange={(e) => setNewChannel({...newChannel, phoneNumberId: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="wabaId" className="text-sm font-semibold text-zinc-900">WABA ID (WhatsApp Business Account ID)</label>
                      <input 
                        id="wabaId"
                        type="text" 
                        required
                        placeholder="Ex: 104567890123456"
                        className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
                        value={newChannel.wabaId || ''}
                        onChange={(e) => setNewChannel({...newChannel, wabaId: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="accessToken" className="text-sm font-semibold text-zinc-900">Token de Acesso</label>
                      <input 
                        id="accessToken"
                        type="password" 
                        required
                        placeholder="EAA..."
                        className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
                        value={newChannel.accessToken || ''}
                        onChange={(e) => setNewChannel({...newChannel, accessToken: e.target.value})}
                      />
                    </div>
                  </div>
                )}

                <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-end gap-3 shrink-0">
                  <button 
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    disabled={!newChannel.name || (newChannel.type === 'whatsapp_official' && (!newChannel.accessToken || !newChannel.phoneNumberId || !newChannel.wabaId))}
                    className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    {newChannel.type === 'whatsapp' ? 'Gerar QR Code' : newChannel.type === 'whatsapp_official' ? 'Conectar API' : 'Conectar Conta'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-8 flex flex-col items-center text-center space-y-8">
                <div className="bg-zinc-50 p-8 rounded-3xl flex items-center justify-center border border-zinc-100 shadow-inner">
                  <QrCode className="w-48 h-48 text-zinc-800" />
                </div>
                
                <div className="space-y-3 max-w-sm">
                  <h3 className="font-semibold text-zinc-900 text-lg">Abra o WhatsApp no seu celular</h3>
                  <ol className="text-sm text-zinc-600 text-left list-decimal list-inside space-y-2 bg-zinc-50 p-4 rounded-xl border border-zinc-100">
                    <li>Toque em <strong>Mais opções</strong> ou <strong>Configurações</strong></li>
                    <li>Toque em <strong>Aparelhos conectados</strong></li>
                    <li>Toque em <strong>Conectar um aparelho</strong></li>
                    <li>Aponte a câmera para esta tela</li>
                  </ol>
                </div>

                <div className="w-full pt-6 border-t border-zinc-100 flex items-center justify-between">
                  <button 
                    type="button"
                    onClick={() => setShowQrCode(false)}
                    className="px-4 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-colors"
                  >
                    Voltar
                  </button>
                  <button 
                    type="button"
                    onClick={addChannel}
                    className="px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm"
                  >
                    Simular Conexão
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
