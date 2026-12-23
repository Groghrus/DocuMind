import { render, screen } from '@testing-library/react';
import { Sidebar } from '@/components/sidebar';

describe('Sidebar', () => {
  it('renders main navigation items', () => {
    window.localStorage.setItem('token', '');
    render(<Sidebar />);
    expect(screen.getByText('nav.dashboard')).toBeInTheDocument();
    expect(screen.getByText('nav.documents')).toBeInTheDocument();
    expect(screen.getByText('nav.knowledge')).toBeInTheDocument();
    expect(screen.getByText('nav.chat')).toBeInTheDocument();
    expect(screen.getByText('nav.tasks')).toBeInTheDocument();
    expect(screen.getByText('nav.settings')).toBeInTheDocument();
  });

  it('does not show metrics navigation', () => {
    render(<Sidebar />);
    expect(screen.queryByText('nav.metrics')).not.toBeInTheDocument();
  });
});
