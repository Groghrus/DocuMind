import { render, screen } from '@testing-library/react';
import { LoadingState } from '@/components/ui/loading-state';

describe('LoadingState', () => {
  it('renders spinner and text', () => {
    render(<LoadingState>Loading...</LoadingState>);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
