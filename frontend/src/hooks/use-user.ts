'use client';

import { useState, useEffect } from 'react';

interface User {
  email: string | null;
  role: string | null;
}

function parseToken(token: string | null): User {
  if (!token) return { email: null, role: null };
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { email: payload.sub || null, role: payload.role || null };
  } catch {
    return { email: null, role: null };
  }
}

export function useUser(): User & { isAdmin: boolean; loading: boolean } {
  const [user, setUser] = useState<User>({ email: null, role: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    setUser(parseToken(token));
    setLoading(false);
  }, []);

  return { ...user, isAdmin: user.role === 'admin', loading };
}
