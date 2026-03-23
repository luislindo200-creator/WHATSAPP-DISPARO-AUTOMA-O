import { Users, FolderKanban, Wallet, TrendingUp, Calendar as CalendarIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const stats = [
    { name: 'Novos Leads', value: '24', change: '+12%', trend: 'up', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { name: 'Projetos Ativos', value: '12', change: '+2', trend: 'up', icon: FolderKanban, color: 'text-violet-600', bg: 'bg-violet-50' },
    { name: 'Faturamento', value: 'R$ 15.400', change: '+8%', trend: 'up', icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { name: 'Eventos no Mês', value: '8', change: '-1', trend: 'down', icon: CalendarIcon, color: 'text-rose-600', bg: 'bg-rose-50' },
  ];

  const recentActivity = [
    { id: 1, type: 'lead', title: 'Novo lead via WhatsApp', desc: 'Maria Silva (Casamento)', time: 'Há 10 min' },
    { id: 2, type: 'payment', title: 'Pagamento recebido', desc: 'João e Ana - Parcela 2/3', time: 'Há 2 horas' },
    { id: 3, type: 'project', title: 'Ensaio finalizado', desc: 'Formatura Medicina - Turma 2024', time: 'Ontem' },
    { id: 4, type: 'automation', title: 'Automação disparada', desc: 'Follow-up Orçamento - Pedro', time: 'Ontem' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-1">Bem-vindo de volta! Aqui está o resumo do seu estúdio.</p>
        </div>
        <button className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm shadow-zinc-900/10">
          Novo Projeto
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-2xl shadow-sm border border-zinc-200/60 p-6 transition-all hover:shadow-md hover:border-zinc-200">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.bg, stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <span className={cn("flex items-center text-xs font-semibold px-2 py-1 rounded-full", stat.trend === 'up' ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50')}>
                {stat.trend === 'up' ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
                {stat.change}
              </span>
            </div>
            <h3 className="text-sm font-medium text-zinc-500">{stat.name}</h3>
            <p className="text-2xl font-bold text-zinc-900 mt-1 tracking-tight">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-zinc-200/60 p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-semibold text-zinc-900">Faturamento vs Meta</h2>
            <div className="p-2 bg-zinc-50 rounded-lg">
              <TrendingUp className="w-4 h-4 text-zinc-400" />
            </div>
          </div>
          <div className="h-64 flex items-end justify-between gap-3">
            {/* Placeholder for a chart */}
            {[40, 60, 45, 80, 55, 90, 75].map((height, i) => (
              <div key={i} className="w-full bg-zinc-100 rounded-t-lg relative group transition-all duration-300 hover:bg-zinc-200">
                <div 
                  className="absolute bottom-0 w-full bg-indigo-500 rounded-t-lg transition-all duration-300 group-hover:bg-indigo-600" 
                  style={{ height: `${height}%` }}
                ></div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-zinc-400 font-medium px-2">
            <span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sáb</span><span>Dom</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200/60 p-6">
          <h2 className="text-lg font-semibold text-zinc-900 mb-6">Atividade Recente</h2>
          <div className="space-y-6">
            {recentActivity.map((activity, i) => (
              <div key={activity.id} className="flex gap-4 relative">
                {i !== recentActivity.length - 1 && (
                  <div className="absolute left-[5px] top-6 bottom-[-24px] w-px bg-zinc-100"></div>
                )}
                <div className="w-3 h-3 mt-1.5 rounded-full bg-indigo-500 shrink-0 ring-4 ring-indigo-50 z-10"></div>
                <div>
                  <p className="text-sm font-medium text-zinc-900">{activity.title}</p>
                  <p className="text-sm text-zinc-500 mt-0.5">{activity.desc}</p>
                  <p className="text-xs text-zinc-400 mt-1.5 font-medium">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
