import React, { useState, useCallback, useRef } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Connection,
  Edge,
  Node,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { v4 as uuidv4 } from 'uuid';

import Sidebar from '../components/builder/Sidebar';
import MessageNode from '../components/builder/nodes/MessageNode';
import QuestionNode from '../components/builder/nodes/QuestionNode';
import ConditionNode from '../components/builder/nodes/ConditionNode';
import ActionNode from '../components/builder/nodes/ActionNode';
import AgentNode from '../components/builder/nodes/AgentNode';
import DelayNode from '../components/builder/nodes/DelayNode';
import WebhookNode from '../components/builder/nodes/WebhookNode';
import { ArrowLeft, Save, Play, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';

const nodeTypes = {
  message: MessageNode,
  question: QuestionNode,
  condition: ConditionNode,
  action: ActionNode,
  agent: AgentNode,
  delay: DelayNode,
  webhook: WebhookNode,
};

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'message',
    data: { label: 'Mensagem de Boas-vindas', content: 'Olá! Sou o assistente virtual do estúdio. Como posso ajudar?' },
    position: { x: 250, y: 50 },
  },
  {
    id: '2',
    type: 'question',
    data: { question: 'Qual o seu nome?', variable: 'nome' },
    position: { x: 250, y: 250 },
  },
  {
    id: '3',
    type: 'question',
    data: { question: 'Qual tipo de ensaio você tem interesse?', variable: 'tipo_ensaio' },
    position: { x: 250, y: 450 },
  },
  {
    id: '4',
    type: 'condition',
    data: { variable: 'tipo_ensaio', value: 'Casamento' },
    position: { x: 250, y: 650 },
  },
  {
    id: '5',
    type: 'action',
    data: { action: 'create_project' },
    position: { x: 50, y: 900 },
  },
  {
    id: '6',
    type: 'agent',
    data: { agent: 'orcamento', prompt: 'Gere um orçamento para casamento baseado na tabela padrão.' },
    position: { x: 50, y: 1100 },
  },
  {
    id: '7',
    type: 'message',
    data: { content: 'Entendi! Para outros ensaios, nossa equipe entrará em contato em breve.' },
    position: { x: 450, y: 900 },
  }
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
  { id: 'e2-3', source: '2', target: '3', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
  { id: 'e3-4', source: '3', target: '4', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
  { id: 'e4-5', source: '4', sourceHandle: 'true', target: '5', animated: true, style: { stroke: '#22c55e', strokeWidth: 2 } },
  { id: 'e4-7', source: '4', sourceHandle: 'false', target: '7', animated: true, style: { stroke: '#f43f5e', strokeWidth: 2 } },
  { id: 'e5-6', source: '5', target: '6', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
];

let id = 8;
const getId = () => `dndnode_${id++}`;

export default function AutomationBuilder() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [selectedInstance, setSelectedInstance] = useState('1');

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } } as Edge, eds)),
    [setEdges],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      if (!reactFlowInstance) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: getId(),
        type,
        position,
        data: { label: `${type} node` },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes],
  );

  return (
    <div className="flex flex-col h-screen bg-zinc-50">
      {/* Header */}
      <header className="h-16 bg-white/80 backdrop-blur-md border-b border-zinc-200/60 flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <Link to="/automations" className="text-zinc-500 hover:text-zinc-900 transition-colors bg-zinc-100 hover:bg-zinc-200 p-1.5 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">Atendimento Inicial</h1>
              <div className="flex items-center gap-1.5 bg-zinc-100 px-2.5 py-1 rounded-md border border-zinc-200/60 shadow-sm">
                <Smartphone className="w-3.5 h-3.5 text-zinc-500" />
                <select 
                  className="bg-transparent border-none outline-none text-xs font-medium text-zinc-700 cursor-pointer focus:ring-0 p-0"
                  value={selectedInstance}
                  onChange={(e) => setSelectedInstance(e.target.value)}
                >
                  <option value="1">WhatsApp Principal</option>
                  <option value="2">Instagram Oficial</option>
                  <option value="3">WhatsApp Suporte</option>
                </select>
              </div>
            </div>
            <p className="text-xs font-medium text-zinc-500 mt-0.5">Salvo há 2 minutos</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200/60 rounded-xl hover:bg-zinc-50 transition-colors shadow-sm">
            <Play className="w-4 h-4" />
            Testar Fluxo
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all shadow-sm hover:shadow-md active:scale-[0.98]">
            <Save className="w-4 h-4" />
            Salvar
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <ReactFlowProvider>
          <Sidebar />
          <div className="flex-1 h-full" ref={reactFlowWrapper}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onInit={setReactFlowInstance}
              onDrop={onDrop}
              onDragOver={onDragOver}
              nodeTypes={nodeTypes}
              fitView
              className="bg-zinc-50"
            >
              <Background color="#e4e4e7" gap={16} size={1} />
              <Controls className="bg-white border-zinc-200 shadow-sm rounded-lg" />
            </ReactFlow>
          </div>
        </ReactFlowProvider>
      </div>
    </div>
  );
}
