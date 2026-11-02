import { render, screen } from '@testing-library/react';
import { Sidebar } from '@/components/sidebar';

describe('Sidebar', () => {
  it('renders navigation for admin', () => {
    const token =
      'header.' +
      btoa(JSON.stringify({ sub: 'admin@example.com', role: 'admin', exp: 9999999999 })) +
      '.signature';
    window.localStorage.setItem('token', token);
    render(<Sidebar />);
    expect(screen.getByText('nav.dashboard')).toBeInTheDocument();
    expect(screen.getByText('nav.metrics')).toBeInTheDocument();
  });

  it('hides metrics for non-admin', () => {
    const token =
      'header.' +
      btoa(JSON.stringify({ sub: 'user@example.com', role: 'user', exp: 9999999999 })) +
      '.signature';
    window.localStorage.setItem('token', token);
    render(<Sidebar />);
    expect(screen.getByText('nav.dashboard')).toBeInTheDocument();
    const metricsLink = screen.getByText('nav.metrics').closest('a');
    expect(metricsLink).toHaveClass('hidden');
  });
});
