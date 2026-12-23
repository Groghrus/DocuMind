'use client';

import { useEffect, useState } from 'react';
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
  ListIcon,
} from '@phosphor-icons/react/ssr';
import { LogoutButton } from './logout-button';
import { useUser } from '@/hooks/use-user';
import { getToken, getRefreshToken, setTokens, clearTokens, isTokenExpired } from '@/lib/api';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const navItems = [
  { href: '/dashboard', icon: HouseIcon, key: 'dashboard', adminOnly: false },
  { href: '/documents', icon: FileTextIcon, key: 'documents', adminOnly: false },
  { href: '/knowledge', icon: BrainIcon, key: 'knowledge', adminOnly: false },
  { href: '/chat', icon: ChatCircleIcon, key: 'chat', adminOnly: false },
  { href: '/tasks', icon: CheckSquareIcon, key: 'tasks', adminOnly: false },
  { href: '/metrics', icon: ChartBarIcon, key: 'metrics', adminOnly: true },
  { href: '/settings', icon: GearIcon, key: 'settings', adminOnly: false },
];

export function Sidebar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const { isAdmin } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-5 left-4 z-50 h-9 w-9 flex items-center justify-center rounded-pill bg-card text-foreground shadow-graf"
        aria-label="Open menu"
      >
        <ListIcon size={20} />
      </button>
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={cn(
          'w-64 h-screen bg-sidebar flex-col text-sidebar-foreground shrink-0 md:static md:flex',
          mobileOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden'
        )}
      >
      <div className="h-20 flex items-center px-6">
        <div className="flex items-center gap-2.5">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-foreground shrink-0">
            <path d="M12 2L21 7v10l-9 5-9-5V7l9-5z" />
            <path d="M12 22V12M12 12L21 7M12 12L3 7" />
          </svg>
          <h1 className="text-xl font-semibold tracking-[-0.025em] text-foreground">DocuMind</h1>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, key, adminOnly }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                  : 'text-sidebar-foreground/80 hover:bg-accent hover:text-foreground',
                adminOnly && !isAdmin && 'hidden'
              )}
            >
              <Icon
                size={20}
                weight="regular"
                className={isActive ? 'text-foreground' : 'text-muted-foreground'}
              />
              {t(key)}
            </Link>
          );
        })}
      </nav>
      <div className="p-4">
        <LogoutButton />
      </div>
      </aside>
    </>
  );
}
