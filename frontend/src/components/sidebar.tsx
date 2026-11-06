'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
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
import { useUser } from '@/hooks/use-user';
import { getToken, getRefreshToken, setTokens, clearTokens, isTokenExpired } from '@/lib/api';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const navItems = [
  { href: '/dashboard', icon: HouseIcon, key: 'dashboard', color: 'text-blue-500', adminOnly: false },
  { href: '/documents', icon: FileTextIcon, key: 'documents', color: 'text-emerald-500', adminOnly: false },
  { href: '/knowledge', icon: BrainIcon, key: 'knowledge', color: 'text-violet-500', adminOnly: false },
  { href: '/chat', icon: ChatCircleIcon, key: 'chat', color: 'text-amber-500', adminOnly: false },
  { href: '/tasks', icon: CheckSquareIcon, key: 'tasks', color: 'text-rose-500', adminOnly: false },
  { href: '/metrics', icon: ChartBarIcon, key: 'metrics', color: 'text-cyan-500', adminOnly: true },
  { href: '/settings', icon: GearIcon, key: 'settings', color: 'text-slate-500', adminOnly: false },
];

export function Sidebar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const { isAdmin } = useUser();

  // Proactive token refresh on mount
  useEffect(() => {
    const token = getToken();
    if (isTokenExpired(token)) {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        axios
          .post(`${API_URL}/api/auth/refresh`, { refresh_token: refreshToken })
          .then((res) => {
            setTokens(res.data.access_token, res.data.refresh_token);
          })
          .catch(() => {
            clearTokens();
          });
      }
    }
  }, []);

  return (
    <aside className="w-64 h-screen border-r border-border bg-sidebar flex flex-col text-sidebar-foreground">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <h1 className="text-xl font-bold text-sidebar-primary">DocuMind</h1>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, key, color, adminOnly }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                adminOnly && !isAdmin && 'hidden'
              )}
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
