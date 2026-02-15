'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ListTodo,
  Kanban,
  Calendar,
  Users,
  Building2,
  Handshake,
  Plus,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Activities', href: '/activities', icon: ListTodo },
  { name: 'Pipeline', href: '/pipeline', icon: Kanban },
  { name: 'Calendar', href: '/calendar', icon: Calendar },
  { name: 'Deals', href: '/deals', icon: Handshake },
  { name: 'Contacts', href: '/contacts', icon: Users },
  { name: 'Organizations', href: '/organizations', icon: Building2 },
];

interface SidebarProps {
  onAddActivity: () => void;
}

export default function Sidebar({ onAddActivity }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-56 bg-[#1a1a2e] text-gray-300 flex flex-col z-30">
      <div className="p-4 border-b border-white/10">
        <h1 className="text-lg font-bold text-white tracking-tight">CRM Pipeline</h1>
      </div>

      <button
        onClick={onAddActivity}
        className="mx-3 mt-4 flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
      >
        <Plus size={16} />
        Add Activity
      </button>

      <nav className="flex-1 mt-4 px-2 space-y-0.5">
        {navigation.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-indigo-600/20 text-white font-medium'
                  : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'
              }`}
            >
              <item.icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-2 px-2 py-1">
          <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-medium text-white">
            JD
          </div>
          <div className="text-xs">
            <div className="text-gray-300 font-medium">John Doe</div>
            <div className="text-gray-500">Sales Rep</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
