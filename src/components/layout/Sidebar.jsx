import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  FileText,
  CheckCircle2,
  XCircle,
  Settings,
  LayoutDashboard,
  ShieldCheck,
  ClipboardList
} from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Overview', path: '/', icon: LayoutDashboard },
    { name: 'Pending Queue', path: '/claims', icon: FileText },
    { name: 'Global Audit', path: '/all-claims', icon: ClipboardList },
    { name: 'EDI Batches', path: '/batches', icon: BarChart3 },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 flex items-center gap-3 mb-8">
        <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
          <ShieldCheck size={24} className="text-white" />
        </div>
        <span className="text-xl font-bold text-white tracking-tight">Insurance</span>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
              ${isActive
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                : 'text-gray-400 hover:bg-gray-900 hover:text-gray-100'}
            `}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-6 border-t border-gray-800">
        <div className="bg-gray-900/50 rounded-2xl p-4 border border-gray-800">
          <p className="text-xs font-bold text-gray-500 uppercase mb-1">Status</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-gray-300">Backend Connected</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
