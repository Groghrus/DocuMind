'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  HouseIcon,
  FileTextIcon,
  BrainIcon,
  ChatCircleIcon,
  CheckSquareIcon,
  ChartBarIcon,
  GearIcon,
} from '@phosphor-icons/react/ssr';
import { LogoutButton } from './logout-button';
import { getUserRole } from '@/lib/auth';

const navItems = [
  { href: '/dashboard', icon: HouseIcon, key: 'dashboard', color: 'text-blue-500' },
  { href: '/documents', icon: FileTextIcon, key: 'documents', color: 'text-emerald-500' },
  { href: '/knowledge', icon: BrainIcon, key: 'knowledge', color: 'text-violet-500' },
  { href: '/chat', icon: ChatCircleIcon, key: 'chat', color: 'text-amber-500' },
  { href: '/tasks', icon: CheckSquareIcon, key: 'tasks', color: 'text-rose-500' },
  { href: '/metrics', icon: ChartBarIcon, key: 'metrics', color: 'text-cyan-500' },
  { href: '/settings', icon: GearIcon, key: 'settings', color: 'text-slate-500' },
];

export function Sidebar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const role = getUserRole();
  const isAdmin = role === 'admin';

  const filteredNavItems = navItems.filter((item) => {
    if (item.key === 'metrics' && !isAdmin) return false;
    return true;
  });

  return (
    <aside className="w-64 h-screen border-r border-border bg-sidebar flex flex-col text-sidebar-foreground">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <h1 className="text-xl font-bold text-sidebar-primary">DocuMind</h1>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {filteredNavItems.map(({ href, icon: Icon, key, color }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
            >
              <Icon size={20} weight={isActive ? 'fill' : 'regular'} className={color} />
              {t(key)}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <LogoutButton />
      </div>
    </aside>
  );
}
