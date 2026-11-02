'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { EnvelopeIcon, LockIcon, UserCircleIcon } from '@phosphor-icons/react/ssr';
import axios from 'axios';
import { setTokens } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function LoginPage() {
  const t = useTranslations('auth');
  const tc = useTranslations('common');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent, guestEmail?: string, guestPass?: string) => {
    e?.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email: guestEmail || email,
        password: guestPass || password,
      });
      setTokens(res.data.access_token, res.data.refresh_token);
      router.push('/dashboard');
    } catch {
      setError(t('invalidCredentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-2xl shadow-lg p-8 border border-border text-card-foreground">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary">DocuMind</h1>
            <p className="text-muted-foreground mt-2">{t('loginTitle')}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">{tc('email')}</label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-border rounded-lg bg-input focus:ring-2 focus:ring-ring focus:border-transparent"
                  placeholder="email@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{tc('password')}</label>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-border rounded-lg bg-input focus:ring-2 focus:ring-ring focus:border-transparent"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <p className="text-destructive text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary hover:opacity-90 text-primary-foreground rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {loading ? tc('loading') : t('loginButton')}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <button
              onClick={(e) => handleLogin(e as any, 'guest@example.com', 'guest123')}
              disabled={loading}
              className="w-full py-2.5 border border-border rounded-lg font-medium hover:bg-accent transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <UserCircleIcon size={20} className="text-primary" />
              {tc('guestLogin')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
