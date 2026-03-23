import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { LucideIcon } from 'lucide-react';

interface BaseNodeProps {
  id: string;
  data: any;
  icon: LucideIcon;
  title: string;
  colorClass: string;
  children?: React.ReactNode;
  isConnectable?: boolean;
}

export default function BaseNode({ id, data, icon: Icon, title, colorClass, children, isConnectable = true }: BaseNodeProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-zinc-200 w-64 overflow-hidden group hover:shadow-md transition-shadow">
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="w-3 h-3 bg-zinc-400 border-2 border-white" />
      
      <div className={`px-4 py-3 border-b border-zinc-100 flex items-center justify-between ${colorClass}`}>
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4" />
          <span className="text-sm font-semibold">{title}</span>
        </div>
      </div>
      
      <div className="p-4 bg-white">
        {children}
      </div>

      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="w-3 h-3 bg-indigo-500 border-2 border-white" />
    </div>
  );
}
