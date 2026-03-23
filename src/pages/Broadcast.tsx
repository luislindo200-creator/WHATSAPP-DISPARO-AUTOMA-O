import React, { useState, useMemo, useEffect } from 'react';
import { Send, Users, MessageSquare, AlertCircle, CheckCircle2, RefreshCw, Play, Pause, Smartphone, X, LayoutTemplate } from 'lucide-react';
import { cn } from '../lib/utils';
import { sendWhatsAppMessage, fetchWhatsAppTemplates, WhatsAppChannel } from '../services/whatsappService';

// Mock channels (in a real app, this would come from a global state or API)
const mockChannels: WhatsAppChannel[] = [
  {
    id: 1,
    name: 'WhatsApp Principal',
    type: 'whatsapp',
    phoneNumberId: '',
    accessToken: '',
    apiUrl: 'http://localhost:8080'
  },
  {
    id: 3,
    name: 'WhatsApp Suporte',
    type: 'whatsapp_official',
    phoneNumberId: '123456789',
    accessToken: 'mock_token',
  }
];

interface ContactStatus {
  number: string;
  status: 'pending' | 'sending' | 'success' | 'error';
  errorMsg?: string;
}

export default function Broadcast() {
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [rawNumbers, setRawNumbers] = useState('');
  const [message, setMessage] = useState('');
  
  const [isSending, setIsSending] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [contacts, setContacts] = useState<ContactStatus[]>([]);
  
  // Template states
  const [templates, setTemplates] = useState<any[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>('');
  const [templateVariables, setTemplateVariables] = useState<Record<string, string>>({});

  const selectedChannel = useMemo(() => 
    mockChannels.find(c => c.id.toString() === selectedChannelId),
  [selectedChannelId]);

  const isOfficial = selectedChannel?.type === 'whatsapp_official';

  useEffect(() => {
    if (isOfficial && selectedChannel?.wabaId && selectedChannel?.accessToken) {
      setIsLoadingTemplates(true);
      fetchWhatsAppTemplates(selectedChannel.wabaId, selectedChannel.accessToken)
        .then(data => {
          // Filter only approved templates
          setTemplates(data.filter((t: any) => t.status === 'APPROVED'));
        })
        .catch(err => {
          console.error("Erro ao buscar templates:", err);
          setTemplates([]);
        })
        .finally(() => {
          setIsLoadingTemplates(false);
        });
    } else {
      setTemplates([]);
    }
    setSelectedTemplateName('');
    setTemplateVariables({});
    setMessage('');
  }, [selectedChannelId, isOfficial, selectedChannel]);

  const selectedTemplate = useMemo(() => 
    templates.find(t => t.name === selectedTemplateName),
  [selectedTemplateName, templates]);

  const extractedVariables = useMemo(() => {
    const vars: { type: string, index: number, label: string }[] = [];
    if (!selectedTemplate || !selectedTemplate.components) return vars;

    selectedTemplate.components.forEach((component: any) => {
      const text = component.text || '';
      const matches = text.match(/\{\{(\d+)\}\}/g);
      if (matches) {
        matches.forEach((match: string) => {
          const index = parseInt(match.replace(/[{}]/g, ''), 10);
          const key = `${component.type}-${index}`;
          if (!vars.find(v => v.type === component.type && v.index === index)) {
            vars.push({ type: component.type, index, label: `${component.type} - Variável {{${index}}}` });
          }
        });
      }
    });
    return vars.sort((a, b) => a.index - b.index);
  }, [selectedTemplate]);

  const handleVariableChange = (type: string, index: number, value: string) => {
    setTemplateVariables(prev => ({
      ...prev,
      [`${type}-${index}`]: value
    }));
  };

  // Parse numbers from textarea
  const parsedNumbers = useMemo(() => {
    if (!rawNumbers.trim()) return [];
    // Split by comma, newline, or semicolon
    const split = rawNumbers.split(/[\n,;]+/);
    const cleaned = split
      .map(n => n.replace(/\D/g, '')) // Remove non-digits
      .filter(n => n.length >= 8); // Basic validation
    
    // Remove duplicates
    return [...new Set(cleaned)];
  }, [rawNumbers]);

  const handlePrepare = () => {
    if (parsedNumbers.length === 0) return;
    
    const initialContacts = parsedNumbers.map(num => ({
      number: num,
      status: 'pending' as const
    }));
    
    setContacts(initialContacts);
  };

  const startBroadcast = async () => {
    if (!selectedChannelId || contacts.length === 0) return;
    if (!isOfficial && !message) return;
    if (isOfficial && !selectedTemplate) return;
    
    const channel = mockChannels.find(c => c.id.toString() === selectedChannelId);
    if (!channel) return;

    setIsSending(true);
    setIsPaused(false);

    let messagePayload: any = message;

    if (isOfficial && selectedTemplate) {
      const components: any[] = [];
      selectedTemplate.components.forEach((comp: any) => {
        const compVars = extractedVariables.filter(v => v.type === comp.type);
        if (compVars.length > 0) {
          const parameters = compVars.map(v => ({
            type: 'text',
            text: templateVariables[`${comp.type}-${v.index}`] || ''
          }));
          components.push({
            type: comp.type.toLowerCase(),
            parameters
          });
        }
      });

      messagePayload = {
        name: selectedTemplate.name,
        language: {
          code: selectedTemplate.language
        }
      };
      
      if (components.length > 0) {
        messagePayload.components = components;
      }
    }

    // We need to keep track of the current state inside the loop
    // so we use a local copy of the contacts array to iterate
    let currentContacts = [...contacts];

    for (let i = 0; i < currentContacts.length; i++) {
      if (currentContacts[i].status !== 'pending') continue;

      // Update status to sending
      updateContactStatus(currentContacts[i].number, 'sending');

      try {
        await sendWhatsAppMessage(channel, currentContacts[i].number, messagePayload, isOfficial);
        updateContactStatus(currentContacts[i].number, 'success');
      } catch (error: any) {
        updateContactStatus(currentContacts[i].number, 'error', error.message);
      }

      // Add a small delay between messages to avoid rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    setIsSending(false);
  };

  const updateContactStatus = (number: string, status: ContactStatus['status'], errorMsg?: string) => {
    setContacts(prev => prev.map(c => 
      c.number === number ? { ...c, status, errorMsg } : c
    ));
  };

  const resetBroadcast = () => {
    setIsSending(false);
    setIsPaused(false);
    setContacts([]);
  };

  const stats = {
    total: contacts.length,
    pending: contacts.filter(c => c.status === 'pending').length,
    success: contacts.filter(c => c.status === 'success').length,
    error: contacts.filter(c => c.status === 'error').length,
  };

  const progress = stats.total > 0 ? ((stats.success + stats.error) / stats.total) * 100 : 0;

  return (
    <div className="flex flex-col h-full bg-zinc-50 relative">
      <header className="px-8 py-6 border-b border-zinc-200/60 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2 tracking-tight">
            <Send className="w-6 h-6 text-indigo-600" />
            Disparos em Massa
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Envie mensagens para múltiplos contatos simultaneamente.</p>
        </div>
      </header>

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Configuration Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-zinc-200/60 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-zinc-900 mb-6 flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-zinc-400" />
                Configuração da Campanha
              </h2>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700">Canal de Envio</label>
                  <select 
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    value={selectedChannelId}
                    onChange={(e) => setSelectedChannelId(e.target.value)}
                    disabled={isSending || contacts.length > 0}
                  >
                    <option value="">Selecione um canal...</option>
                    {mockChannels.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.type === 'whatsapp_official' ? 'Oficial' : 'Não Oficial'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 flex justify-between">
                    <span>Números de Destino</span>
                    <span className="text-zinc-500">{parsedNumbers.length} válidos</span>
                  </label>
                  <textarea 
                    rows={4}
                    placeholder="Cole os números aqui (separados por vírgula ou linha)...&#10;Ex: 5511999999999, 5511888888888"
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none font-mono"
                    value={rawNumbers}
                    onChange={(e) => setRawNumbers(e.target.value)}
                    disabled={isSending || contacts.length > 0}
                  />
                </div>

                {isOfficial ? (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-zinc-700 flex items-center gap-2">
                        <LayoutTemplate className="w-4 h-4 text-zinc-400" />
                        Template da Mensagem
                      </label>
                      <select 
                        className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                        value={selectedTemplateName}
                        onChange={(e) => setSelectedTemplateName(e.target.value)}
                        disabled={isSending || contacts.length > 0 || isLoadingTemplates}
                      >
                        <option value="">Selecione um template...</option>
                        {templates.map(t => (
                          <option key={t.name} value={t.name}>
                            {t.name} ({t.language})
                          </option>
                        ))}
                      </select>
                      {isLoadingTemplates && <p className="text-xs text-zinc-500 animate-pulse">Carregando templates...</p>}
                    </div>

                    {selectedTemplate && extractedVariables.length > 0 && (
                      <div className="p-4 bg-zinc-50 rounded-lg border border-zinc-200 space-y-3">
                        <h3 className="text-sm font-medium text-zinc-900 mb-2">Variáveis do Template</h3>
                        {extractedVariables.map(v => (
                          <div key={`${v.type}-${v.index}`} className="space-y-1">
                            <label className="text-xs font-medium text-zinc-700">{v.label}</label>
                            <input 
                              type="text"
                              className="w-full px-3 py-1.5 border border-zinc-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder={`Valor para {{${v.index}}}`}
                              value={templateVariables[`${v.type}-${v.index}`] || ''}
                              onChange={(e) => handleVariableChange(v.type, v.index, e.target.value)}
                              disabled={isSending || contacts.length > 0}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {selectedTemplate && extractedVariables.length === 0 && (
                      <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
                        <p className="text-sm text-zinc-600">Este template não possui variáveis.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-zinc-700">Mensagem</label>
                    <textarea 
                      rows={6}
                      placeholder="Olá! Temos uma novidade para você..."
                      className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      disabled={isSending || contacts.length > 0}
                    />
                  </div>
                )}

                {contacts.length === 0 ? (
                  <button 
                    onClick={handlePrepare}
                    disabled={!selectedChannelId || parsedNumbers.length === 0 || (isOfficial ? !selectedTemplateName : !message)}
                    className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/20"
                  >
                    <Users className="w-4 h-4" />
                    Preparar Disparo ({parsedNumbers.length})
                  </button>
                ) : (
                  <div className="flex gap-3">
                    {!isSending && stats.pending > 0 ? (
                      <button 
                        onClick={startBroadcast}
                        className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/20"
                      >
                        <Play className="w-4 h-4" />
                        {stats.pending === stats.total ? 'Iniciar Disparo' : 'Continuar'}
                      </button>
                    ) : isSending ? (
                      <button 
                        disabled
                        className="flex-1 py-2.5 bg-indigo-600/50 text-white rounded-xl font-medium cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Enviando...
                      </button>
                    ) : null}
                    
                    <button 
                      onClick={resetBroadcast}
                      disabled={isSending}
                      className="px-4 py-2.5 bg-white border border-zinc-200/60 text-zinc-700 rounded-xl font-medium hover:bg-zinc-50 transition-colors disabled:opacity-50"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Status Panel */}
          <div className="lg:col-span-7 space-y-6">
            {contacts.length > 0 ? (
              <div className="bg-white rounded-2xl border border-zinc-200/60 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-12rem)]">
                <div className="p-6 border-b border-zinc-200/60 bg-zinc-50/50">
                  <h2 className="text-lg font-semibold text-zinc-900 mb-6">Progresso do Disparo</h2>
                  
                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-zinc-700">{Math.round(progress)}% Concluído</span>
                      <span className="text-zinc-500">{stats.success + stats.error} de {stats.total}</span>
                    </div>
                    <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-4 gap-4 mt-8">
                    <div className="bg-white p-4 rounded-xl border border-zinc-200/60 text-center shadow-sm">
                      <span className="block text-2xl font-bold text-zinc-900">{stats.total}</span>
                      <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mt-1 block">Total</span>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-zinc-200/60 text-center shadow-sm">
                      <span className="block text-2xl font-bold text-amber-500">{stats.pending}</span>
                      <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mt-1 block">Pendentes</span>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-zinc-200/60 text-center shadow-sm">
                      <span className="block text-2xl font-bold text-emerald-500">{stats.success}</span>
                      <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mt-1 block">Sucesso</span>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-zinc-200/60 text-center shadow-sm">
                      <span className="block text-2xl font-bold text-rose-500">{stats.error}</span>
                      <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mt-1 block">Erros</span>
                    </div>
                  </div>
                </div>

                {/* Contacts List */}
                <div className="flex-1 overflow-auto p-0">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-zinc-500 bg-zinc-50 sticky top-0 border-b border-zinc-200">
                      <tr>
                        <th className="px-6 py-3 font-medium">Número</th>
                        <th className="px-6 py-3 font-medium">Status</th>
                        <th className="px-6 py-3 font-medium">Detalhes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {contacts.map((contact, index) => (
                        <tr key={index} className="hover:bg-zinc-50/50 transition-colors">
                          <td className="px-6 py-3 font-medium text-zinc-900 font-mono">
                            {contact.number}
                          </td>
                          <td className="px-6 py-3">
                            {contact.status === 'pending' && (
                              <span className="inline-flex items-center gap-1.5 text-zinc-500 bg-zinc-100 px-2.5 py-1 rounded-full text-xs font-medium">
                                <AlertCircle className="w-3.5 h-3.5" /> Pendente
                              </span>
                            )}
                            {contact.status === 'sending' && (
                              <span className="inline-flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full text-xs font-medium">
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Enviando
                              </span>
                            )}
                            {contact.status === 'success' && (
                              <span className="inline-flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full text-xs font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Sucesso
                              </span>
                            )}
                            {contact.status === 'error' && (
                              <span className="inline-flex items-center gap-1.5 text-red-600 bg-red-50 px-2.5 py-1 rounded-full text-xs font-medium">
                                <X className="w-3.5 h-3.5" /> Erro
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-3 text-zinc-500 text-xs">
                            {contact.errorMsg || (contact.status === 'success' ? 'Mensagem entregue' : '-')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-2xl border border-zinc-200/60 shadow-sm">
                <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center mb-4 border border-zinc-100">
                  <MessageSquare className="w-8 h-8 text-zinc-300" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 mb-2">Nenhum disparo em andamento</h3>
                <p className="text-sm text-zinc-500 max-w-sm">
                  Preencha as configurações ao lado e clique em "Preparar Disparo" para visualizar a lista de contatos e iniciar o envio.
                </p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
