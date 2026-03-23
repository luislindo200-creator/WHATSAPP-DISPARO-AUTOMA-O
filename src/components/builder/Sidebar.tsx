import React from 'react';
import { MessageSquare, HelpCircle, SplitSquareHorizontal, Zap, Bot, Clock, Webhook } from 'lucide-react';

const nodeTypes = [
  { type: 'message', label: 'Mensagem', icon: MessageSquare, color: 'bg-blue-100 text-blue-600 border-blue-200' },
  { type: 'question', label: 'Pergunta', icon: HelpCircle, color: 'bg-indigo-100 text-indigo-600 border-indigo-200' },
  { type: 'condition', label: 'Condição', icon: SplitSquareHorizontal, color: 'bg-amber-100 text-amber-600 border-amber-200' },
  { type: 'action', label: 'Ação', icon: Zap, color: 'bg-green-100 text-green-600 border-green-200' },
  { type: 'agent', label: 'IA (Agente)', icon: Bot, color: 'bg-purple-100 text-purple-600 border-purple-200' },
  { type: 'delay', label: 'Delay', icon: Clock, color: 'bg-zinc-100 text-zinc-600 border-zinc-200' },
  { type: 'webhook', label: 'Webhook', icon: Webhook, color: 'bg-rose-100 text-rose-600 border-rose-200' },
];

export default function Sidebar() {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-64 bg-white border-r border-zinc-200 h-full flex flex-col overflow-y-auto shrink-0">
      <div className="p-4 border-b border-zinc-200">
        <h2 className="text-sm font-semibold text-zinc-900">Blocos</h2>
        <p className="text-xs text-zinc-500 mt-1">Arraste para o canvas</p>
      </div>
      <div className="p-4 space-y-3">
        {nodeTypes.map((node) => (
          <div
            key={node.type}
            className={`flex items-center gap-3 p-3 rounded-lg border cursor-grab hover:shadow-sm transition-all ${node.color}`}
            onDragStart={(event) => onDragStart(event, node.type)}
            draggable
          >
            <node.icon className="w-5 h-5" />
            <span className="text-sm font-medium">{node.label}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
