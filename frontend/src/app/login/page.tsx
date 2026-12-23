'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { EnvelopeIcon, LockIcon, UserCircleIcon, EyeIcon, EyeSlashIcon } from '@phosphor-icons/react/ssr';
import axios from 'axios';
import { setTokens } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Tooltip } from '@/components/ui/tooltip';
import { useToast } from '@/components/ui/toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function LoginPage() {
  const t = useTranslations('auth');
  const tc = useTranslations('common');
  const tu = useTranslations('ui');
  const { toast } = useToast();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('session_expired')) {
      setSessionExpired(true);
      sessionStorage.removeItem('session_expired');
    }
  }, []);

  const validate = () => {
    const errs: { email?: string; password?: string } = {};
    if (!email.trim()) errs.email = t('emailRequired');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = t('invalidEmail');
    if (!password) errs.password = t('passwordRequired');
    else if (password.length < 6) errs.password = t('passwordTooShort');
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent, guestEmail?: string, guestPass?: string) => {
    e?.preventDefault();
    if (!guestEmail && !validate()) return;
    setLoading(true);
    setError('');
    try {
      if (mode === 'register' && !guestEmail) {
        await axios.post(`${API_URL}/api/auth/register`, { email, password });
        toast(t('registerSuccess'), 'success');
      }
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email: guestEmail || email,
        password: guestPass || password,
      });
      setTokens(res.data.access_token, res.data.refresh_token);
      router.push('/dashboard');
    } catch (err) {
      const detail = axios.isAxiosError(err) ? err.response?.data?.detail : null;
      setError(typeof detail === 'string' ? detail : t('invalidCredentials'));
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
            <p className="text-muted-foreground mt-3 text-base">
              {mode === 'login' ? t('loginTitle') : t('registerTitle')}
            </p>
          </div>

          {sessionExpired && <Alert className="mb-4">{t('sessionExpired')}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">{tc('email')}</label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: undefined })); }}
                  className="pl-10"
                  placeholder="email@example.com"
                  aria-invalid={!!fieldErrors.email}
                />
              </div>
              {fieldErrors.email && <p className="text-xs text-destructive mt-1">{fieldErrors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{tc('password')}</label>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: undefined })); }}
                  className="pl-10 pr-10"
                  placeholder="••••••••"
                  aria-invalid={!!fieldErrors.password}
                />
                <Tooltip label={showPassword ? tu('hidePassword') : tu('showPassword')} side="bottom">
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? tu('hidePassword') : tu('showPassword')}
                  >
                    {showPassword ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
                  </button>
                </Tooltip>
              </div>
              {fieldErrors.password && <p className="text-xs text-destructive mt-1">{fieldErrors.password}</p>}
            </div>

            {error && <Alert variant="destructive">{error}</Alert>}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? tc('loading') : mode === 'login' ? t('loginButton') : t('registerButton')}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-2 text-sm">
            <span className="text-muted-foreground">{mode === 'login' ? t('noAccount') : t('hasAccount')}</span>
            <button
              onClick={() => { setMode((m) => (m === 'login' ? 'register' : 'login')); setError(''); setFieldErrors({}); }}
              className="font-semibold underline underline-offset-4 hover:opacity-80"
            >
              {mode === 'login' ? tc('register') : tc('login')}
            </button>
          </div>

          <div className="mt-4">
            <Button
              variant="outline"
              onClick={(e) => handleSubmit(e as unknown as React.FormEvent, 'guest@example.com', 'guest123')}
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
