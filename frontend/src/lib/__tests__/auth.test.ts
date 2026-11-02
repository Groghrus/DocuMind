import { getUserRole, getUserEmail } from '@/lib/auth';

describe('auth helpers', () => {
  const token =
    'header.' +
    btoa(JSON.stringify({ sub: 'admin@example.com', role: 'admin', exp: 9999999999 })) +
    '.signature';

  it('returns role from token', () => {
    window.localStorage.setItem('token', token);
    expect(getUserRole()).toBe('admin');
  });

  it('returns email from token', () => {
    window.localStorage.setItem('token', token);
    expect(getUserEmail()).toBe('admin@example.com');
  });

  it('returns null when no token', () => {
    window.localStorage.removeItem('token');
    expect(getUserRole()).toBeNull();
    expect(getUserEmail()).toBeNull();
  });

  it('returns null for invalid token', () => {
    window.localStorage.setItem('token', 'invalid');
    expect(getUserRole()).toBeNull();
  });
});
