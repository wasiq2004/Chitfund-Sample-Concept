
import React from 'react';
import { LayoutDashboard, Layers, UserPlus, MessageSquare, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'category', label: 'Category', icon: Layers },
    { id: 'add-user', label: 'Add New User', icon: UserPlus },
    { id: 'campaign', label: 'WhatsApp Campaign', icon: MessageSquare },
  ];

  return (
    <aside className="w-64 h-screen bg-white border-r border-gray-200 fixed left-0 top-0 flex flex-col z-50">
      <div className="p-6 flex items-center gap-3 border-b border-gray-100">
        <div className="w-10 h-10 bg-brand-blue rounded-lg flex items-center justify-center text-white">
          <ShieldCheck size={24} />
        </div>
        <div>
          <h1 className="font-bold text-gray-800 tracking-tight leading-none text-lg">ChitAdmin</h1>
          <p className="text-xs text-gray-500 font-medium mt-1">CRM SYSTEM</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-brand-blue text-white shadow-lg shadow-blue-100' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-brand-blue'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-white' : 'group-hover:text-brand-blue'} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="bg-blue-50 rounded-xl p-4">
          <p className="text-xs font-semibold text-brand-blue uppercase tracking-wider mb-2">Internal Support</p>
          <p className="text-xs text-gray-600 leading-relaxed">System status: <span className="text-green-600 font-bold">Operational</span></p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
