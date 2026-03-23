import React from 'react';
import { HelpCircle } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import BaseNode from './BaseNode';

export default function QuestionNode({ id, data, isConnectable }: any) {
  const { updateNodeData } = useReactFlow();

  const onQuestionChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
    updateNodeData(id, { question: evt.target.value });
  };

  const onVariableChange = (evt: React.ChangeEvent<HTMLSelectElement>) => {
    updateNodeData(id, { variable: evt.target.value });
  };

  return (
    <BaseNode
      id={id}
      data={data}
      icon={HelpCircle}
      title="Pergunta"
      colorClass="bg-indigo-50 text-indigo-700"
      isConnectable={isConnectable}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`q-${id}`} className="text-xs font-medium text-zinc-500">Pergunta ao cliente</label>
          <input 
            id={`q-${id}`}
            type="text"
            className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 nodrag"
            placeholder="Ex: Qual a data do evento?"
            value={data.question || ''}
            onChange={onQuestionChange}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`save-${id}`} className="text-xs font-medium text-zinc-500">Salvar resposta como</label>
          <select 
            id={`save-${id}`}
            className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white nodrag"
            value={data.variable || 'nome'}
            onChange={onVariableChange}
          >
            <option value="nome">Nome</option>
            <option value="telefone">Telefone</option>
            <option value="data_evento">Data do Evento</option>
            <option value="tipo_ensaio">Tipo de Ensaio</option>
            <option value="custom">Variável Customizada...</option>
          </select>
        </div>
      </div>
    </BaseNode>
  );
}
