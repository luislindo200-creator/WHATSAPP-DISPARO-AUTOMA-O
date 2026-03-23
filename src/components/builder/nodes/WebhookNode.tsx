import React from 'react';
import { Webhook } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import BaseNode from './BaseNode';

export default function WebhookNode({ id, data, isConnectable }: any) {
  const { updateNodeData } = useReactFlow();

  const onUrlChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
    updateNodeData(id, { url: evt.target.value });
  };

  const onMethodChange = (evt: React.ChangeEvent<HTMLSelectElement>) => {
    updateNodeData(id, { method: evt.target.value });
  };

  return (
    <BaseNode
      id={id}
      data={data}
      icon={Webhook}
      title="Webhook"
      colorClass="bg-rose-50 text-rose-700"
      isConnectable={isConnectable}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`url-${id}`} className="text-xs font-medium text-zinc-500">URL do Webhook</label>
          <input 
            id={`url-${id}`}
            type="url"
            className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 nodrag"
            placeholder="https://api.exemplo.com/webhook"
            value={data.url || ''}
            onChange={onUrlChange}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`method-${id}`} className="text-xs font-medium text-zinc-500">Método HTTP</label>
          <select 
            id={`method-${id}`}
            className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white nodrag"
            value={data.method || 'POST'}
            onChange={onMethodChange}
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
        </div>
      </div>
    </BaseNode>
  );
}
