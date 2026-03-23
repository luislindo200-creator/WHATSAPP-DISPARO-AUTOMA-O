import React, { useState } from 'react';
import { Bot, Sparkles, Settings2, ChevronDown, ChevronUp } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import BaseNode from './BaseNode';

export default function AgentNode({ id, data, isConnectable }: any) {
  const { updateNodeData } = useReactFlow();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleChange = (field: string) => (evt: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    updateNodeData(id, { [field]: evt.target.value });
  };

  return (
    <BaseNode
      id={id}
      data={data}
      icon={Bot}
      title="Agente IA"
      colorClass="bg-purple-50 text-purple-700"
      isConnectable={isConnectable}
    >
      <div className="flex flex-col gap-3 min-w-[240px]">
        {/* Função do Agente */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`agent-${id}`} className="text-xs font-medium text-zinc-500">Função do Agente</label>
          <select 
            id={`agent-${id}`}
            className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white nodrag"
            value={data.agent || 'comercial'}
            onChange={handleChange('agent')}
          >
            <option value="comercial">Agente Comercial</option>
            <option value="orcamento">Gerador de Orçamentos</option>
            <option value="atendimento">Suporte/Dúvidas</option>
            <option value="custom">Agente Customizado...</option>
          </select>
        </div>
        
        {/* Prompt */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`prompt-${id}`} className="text-xs font-medium text-zinc-500 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-purple-500" />
            Instruções Específicas
          </label>
          <textarea 
            id={`prompt-${id}`}
            className="w-full text-xs p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none h-20 nodrag"
            placeholder="Ex: Ofereça um desconto de 10% se o cliente fechar hoje. Nunca prometa prazos menores que 7 dias."
            value={data.prompt || ''}
            onChange={handleChange('prompt')}
          />
        </div>

        {/* Advanced Settings Toggle */}
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center justify-between w-full text-xs font-medium text-zinc-500 hover:text-zinc-700 pt-2 border-t border-zinc-100 transition-colors nodrag"
        >
          <span className="flex items-center gap-1.5">
            <Settings2 className="w-3.5 h-3.5" />
            Configurações Avançadas
          </span>
          {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {/* Advanced Settings Content */}
        {showAdvanced && (
          <div className="flex flex-col gap-3 pt-1 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Modelo de IA */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`model-${id}`} className="text-xs font-medium text-zinc-500">Modelo de IA</label>
              <select 
                id={`model-${id}`}
                className="w-full text-xs p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white nodrag"
                value={data.model || 'gpt-4o'}
                onChange={handleChange('model')}
              >
                <option value="gpt-4o">GPT-4o (OpenAI)</option>
                <option value="gpt-4o-mini">GPT-4o Mini (OpenAI)</option>
                <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Anthropic)</option>
                <option value="claude-3-haiku">Claude 3 Haiku (Anthropic)</option>
                <option value="gemini-pro">Gemini Pro (Google)</option>
                <option value="gemini-flash">Gemini Flash (Google)</option>
              </select>
            </div>

            {/* Tom de Voz */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`tone-${id}`} className="text-xs font-medium text-zinc-500">Tom de Voz</label>
              <select 
                id={`tone-${id}`}
                className="w-full text-xs p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white nodrag"
                value={data.tone || 'friendly'}
                onChange={handleChange('tone')}
              >
                <option value="friendly">Amigável e Empático</option>
                <option value="professional">Profissional e Direto</option>
                <option value="persuasive">Persuasivo (Vendas)</option>
                <option value="enthusiastic">Entusiasta e Animado</option>
              </select>
            </div>

            {/* Temperatura */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor={`temp-${id}`} className="text-xs font-medium text-zinc-500">Criatividade</label>
                <span className="text-[10px] font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-600">
                  {data.temperature || '0.7'}
                </span>
              </div>
              <input 
                id={`temp-${id}`}
                type="range"
                min="0"
                max="1"
                step="0.1"
                className="w-full accent-purple-500 nodrag"
                value={data.temperature || '0.7'}
                onChange={handleChange('temperature')}
              />
              <div className="flex justify-between text-[9px] text-zinc-400 uppercase tracking-wider">
                <span>Preciso</span>
                <span>Criativo</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </BaseNode>
  );
}
