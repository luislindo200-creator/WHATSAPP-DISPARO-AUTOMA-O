import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FolderKanban, 
  Calendar, 
  MessageSquareShare,
  Bot,
  Smartphone,
  Settings,
  Send,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { cn } from './lib/utils';

// Pages
import Dashboard from './pages/Dashboard';
import CRM from './pages/CRM';
import Projects from './pages/Projects';
import CalendarPage from './pages/Calendar';
import Automations from './pages/Automations';
import Agents from './pages/Agents';
import Channels from './pages/Channels';
import Broadcast from './pages/Broadcast';

function Sidebar() {
  const location = useLocation();
  
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Users, label: 'CRM', path: '/crm' },
    { icon: FolderKanban, label: 'Projetos', path: '/projects' },
    { icon: Calendar, label: 'Agenda', path: '/calendar' },
    { icon: Smartphone, label: 'Canais', path: '/channels' },
    { icon: Send, label: 'Disparos', path: '/broadcast' },
    { icon: MessageSquareShare, label: 'Automações', path: '/automations' },
    { icon: Bot, label: 'Agentes IA', path: '/agents' },
  ];

  return (
    <div className="w-64 bg-[#0A0A0B] text-zinc-400 h-screen flex flex-col border-r border-zinc-800/50">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <span className="text-white font-bold text-lg">P</span>
        </div>
        <span className="text-white font-semibold text-lg tracking-tight">PhotoFlow</span>
      </div>
      
      <div className="px-4 pb-2">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-2 px-2">Menu Principal</p>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                isActive 
                  ? "bg-white/10 text-white" 
                  : "hover:bg-white/5 hover:text-zinc-200"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-indigo-500 rounded-r-full" />
              )}
              <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-indigo-400" : "text-zinc-500 group-hover:text-zinc-300")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-white/5 rounded-2xl p-1 border border-white/5">
          <button className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium w-full hover:bg-white/5 transition-colors text-zinc-300 hover:text-white">
            <Settings className="w-4 h-4 text-zinc-500" />
            Configurações
          </button>
          <div className="h-px bg-white/5 my-1 mx-2" />
          <div className="flex items-center gap-3 px-2 py-2 w-full mt-1 cursor-pointer hover:bg-white/5 rounded-xl transition-colors group">
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" 
              alt="User" 
              className="w-8 h-8 rounded-full bg-zinc-800"
            />
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-zinc-200">Luís Lindo</p>
              <p className="text-[10px] text-zinc-500">Admin</p>
            </div>
            <LogOut className="w-4 h-4 text-zinc-600 group-hover:text-rose-400 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <div className="flex h-screen bg-[#FAFAFA] text-zinc-900 font-sans overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
        <Sidebar />
        <main className="flex-1 overflow-auto relative">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/crm" element={<CRM />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/channels" element={<Channels />} />
            <Route path="/broadcast" element={<Broadcast />} />
            <Route path="/automations/*" element={<Automations />} />
            <Route path="/agents" element={<Agents />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
