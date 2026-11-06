import { render, screen } from '@testing-library/react';
import { EmptyState } from '@/components/ui/empty-state';
import { DatabaseIcon } from '@phosphor-icons/react/ssr';

describe('EmptyState', () => {
  it('renders icon and title', () => {
    render(<EmptyState icon={<DatabaseIcon data-testid="icon" size={48} />} title="No data" />);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByText('No data')).toBeInTheDocument();
  });
});
