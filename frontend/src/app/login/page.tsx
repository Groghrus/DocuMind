'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { EnvelopeIcon, LockIcon, UserCircleIcon } from '@phosphor-icons/react/ssr';
import axios from 'axios';
import { setTokens } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';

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
    <div className="relative min-h-screen flex items-center justify-center bg-background text-foreground px-4">
      <div
        className="absolute top-0 left-0 right-0 py-2.5 px-4 text-center text-sm font-medium text-white"
        style={{ background: 'linear-gradient(89.97deg, rgb(25, 160, 95) 0.02%, rgb(13, 127, 140) 123.85%)' }}
      >
        DocuMind — AI-платформа обработки документов и базы знаний
      </div>
      <div className="w-full max-w-md">
        <div className="bg-card rounded-card shadow-graf p-8 text-card-foreground">
          <div className="mb-8">
            <h1 className="text-[40px] font-semibold leading-[1.1] tracking-[-1px] text-foreground">DocuMind</h1>
            <p className="text-muted-foreground mt-3 text-base">{t('loginTitle')}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">{tc('email')}</label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  placeholder="email@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{tc('password')}</label>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && <Alert variant="destructive">{error}</Alert>}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? tc('loading') : t('loginButton')}
            </Button>
          </form>

          <div className="mt-4">
            <Button
              variant="outline"
              onClick={(e) => handleLogin(e as unknown as React.FormEvent, 'guest@example.com', 'guest123')}
              disabled={loading}
              className="w-full"
            >
              <UserCircleIcon size={20} className="text-muted-foreground" />
              {tc('guestLogin')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
