import React from 'react';
import { Clock } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import BaseNode from './BaseNode';

export default function DelayNode({ id, data, isConnectable }: any) {
  const { updateNodeData } = useReactFlow();

  const onAmountChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
    updateNodeData(id, { amount: evt.target.value });
  };

  const onUnitChange = (evt: React.ChangeEvent<HTMLSelectElement>) => {
    updateNodeData(id, { unit: evt.target.value });
  };

  return (
    <BaseNode
      id={id}
      data={data}
      icon={Clock}
      title="Aguardar"
      colorClass="bg-zinc-100 text-zinc-700"
      isConnectable={isConnectable}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`delay-${id}`} className="text-xs font-medium text-zinc-500">Tempo de espera</label>
          <div className="flex items-center gap-2">
            <input 
              id={`delay-${id}`}
              type="number"
              className="w-20 text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-500 nodrag"
              placeholder="Ex: 5"
              value={data.amount || 5}
              onChange={onAmountChange}
            />
            <select 
              id={`unit-${id}`}
              className="flex-1 text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-500 bg-white nodrag"
              value={data.unit || 'minutes'}
              onChange={onUnitChange}
            >
              <option value="seconds">Segundos</option>
              <option value="minutes">Minutos</option>
              <option value="hours">Horas</option>
              <option value="days">Dias</option>
            </select>
          </div>
        </div>
      </div>
    </BaseNode>
  );
}
