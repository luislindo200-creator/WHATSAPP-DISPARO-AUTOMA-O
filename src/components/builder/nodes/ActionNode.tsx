import React from 'react';
import { Zap } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import BaseNode from './BaseNode';

export default function ActionNode({ id, data, isConnectable }: any) {
  const { updateNodeData } = useReactFlow();

  const onActionChange = (evt: React.ChangeEvent<HTMLSelectElement>) => {
    updateNodeData(id, { action: evt.target.value });
  };

  return (
    <BaseNode
      id={id}
      data={data}
      icon={Zap}
      title="Ação do Sistema"
      colorClass="bg-green-50 text-green-700"
      isConnectable={isConnectable}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`act-${id}`} className="text-xs font-medium text-zinc-500">Executar ação</label>
          <select 
            id={`act-${id}`}
            className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 bg-white nodrag"
            value={data.action || 'create_client'}
            onChange={onActionChange}
          >
            <optgroup label="CRM & Projetos">
              <option value="create_client">Criar Cliente no CRM</option>
              <option value="create_project">Criar Projeto Kanban</option>
              <option value="update_status">Atualizar Status do Projeto</option>
              <option value="add_tag">Adicionar Tag ao Cliente</option>
              <option value="create_task">Criar Tarefa Interna</option>
            </optgroup>
            
            <optgroup label="Comunicação">
              <option value="send_whatsapp">Enviar Mensagem WhatsApp</option>
              <option value="send_email">Enviar E-mail</option>
              <option value="send_quote">Enviar Orçamento/Proposta</option>
              <option value="send_feedback">Enviar Pesquisa de Satisfação</option>
              <option value="notify_team">Notificar Equipe (Interno)</option>
            </optgroup>
            
            <optgroup label="Financeiro & Contratos">
              <option value="create_payment">Gerar Link de Pagamento/Pix</option>
              <option value="generate_contract">Gerar e Enviar Contrato</option>
            </optgroup>
            
            <optgroup label="Agenda & Entregas">
              <option value="schedule_event">Agendar Ensaio/Reunião</option>
              <option value="create_gallery">Criar Galeria de Fotos</option>
            </optgroup>
          </select>
        </div>
        
        <div className="bg-zinc-50 p-3 rounded-md border border-dashed border-zinc-300">
          <p className="text-xs text-zinc-500 text-center">
            Configurações adicionais aparecerão aqui dependendo da ação selecionada.
          </p>
        </div>
      </div>
    </BaseNode>
  );
}
