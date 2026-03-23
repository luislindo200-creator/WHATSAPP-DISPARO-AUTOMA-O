import React from 'react';
import { MessageSquare } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import BaseNode from './BaseNode';

export default function MessageNode({ id, data, isConnectable }: any) {
  const { updateNodeData } = useReactFlow();

  const onChange = (evt: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateNodeData(id, { content: evt.target.value });
  };

  return (
    <BaseNode
      id={id}
      data={data}
      icon={MessageSquare}
      title="Mensagem"
      colorClass="bg-blue-50 text-blue-700"
      isConnectable={isConnectable}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`msg-${id}`} className="text-xs font-medium text-zinc-500">Texto da mensagem</label>
        <textarea 
          id={`msg-${id}`}
          className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20 nodrag"
          placeholder="Digite a mensagem..."
          value={data.content || ''}
          onChange={onChange}
        />
      </div>
    </BaseNode>
  );
}
