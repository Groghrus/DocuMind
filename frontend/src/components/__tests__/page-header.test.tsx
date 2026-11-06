import { render, screen } from '@testing-library/react';
import { PageHeader } from '@/components/page-header';

describe('PageHeader', () => {
  it('renders title', () => {
    render(<PageHeader title="Dashboard" />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('renders actions', () => {
    render(<PageHeader title="Page" actions={<button>Action</button>} />);
    expect(screen.getByRole('button', { name: /action/i })).toBeInTheDocument();
  });
});
