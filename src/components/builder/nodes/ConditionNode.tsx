import React from 'react';
import { SplitSquareHorizontal } from 'lucide-react';
import { Handle, Position, useReactFlow } from '@xyflow/react';

export default function ConditionNode({ id, data, isConnectable }: any) {
  const { updateNodeData } = useReactFlow();

  const onVariableChange = (evt: React.ChangeEvent<HTMLSelectElement>) => {
    updateNodeData(id, { variable: evt.target.value });
  };

  const onValueChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
    updateNodeData(id, { value: evt.target.value });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-zinc-200 w-64 overflow-hidden group hover:shadow-md transition-shadow">
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="w-3 h-3 bg-zinc-400 border-2 border-white" />
      
      <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between bg-amber-50 text-amber-700">
        <div className="flex items-center gap-2">
          <SplitSquareHorizontal className="w-4 h-4" />
          <span className="text-sm font-semibold">Condição</span>
        </div>
      </div>
      
      <div className="p-4 bg-white flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`var-${id}`} className="text-xs font-medium text-zinc-500">Se variável</label>
          <select 
            id={`var-${id}`}
            className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white nodrag"
            value={data.variable || 'tipo_ensaio'}
            onChange={onVariableChange}
          >
            <option value="tipo_ensaio">Tipo de Ensaio</option>
            <option value="valor">Valor do Orçamento</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`op-${id}`} className="text-xs font-medium text-zinc-500">For igual a</label>
          <input 
            id={`op-${id}`}
            type="text"
            className="w-full text-sm p-2 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 nodrag"
            placeholder="Ex: Casamento"
            value={data.value || ''}
            onChange={onValueChange}
          />
        </div>
      </div>

      <div className="relative h-6 bg-zinc-50 border-t border-zinc-100 flex justify-between px-4 items-center">
        <span className="text-[10px] font-medium text-zinc-500 uppercase">Verdadeiro</span>
        <span className="text-[10px] font-medium text-zinc-500 uppercase">Falso</span>
        
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="true" 
          style={{ left: '25%' }}
          isConnectable={isConnectable} 
          className="w-3 h-3 bg-green-500 border-2 border-white" 
        />
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="false" 
          style={{ left: '75%' }}
          isConnectable={isConnectable} 
          className="w-3 h-3 bg-rose-500 border-2 border-white" 
        />
      </div>
    </div>
  );
}
