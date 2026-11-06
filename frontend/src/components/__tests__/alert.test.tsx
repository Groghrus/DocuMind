import { render, screen } from '@testing-library/react';
import { Alert } from '@/components/ui/alert';

describe('Alert', () => {
  it('renders default alert', () => {
    render(<Alert>Info message</Alert>);
    expect(screen.getByText('Info message')).toBeInTheDocument();
  });

  it('renders destructive alert', () => {
    render(<Alert variant="destructive">Error message</Alert>);
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('renders success alert', () => {
    render(<Alert variant="success">Success message</Alert>);
    expect(screen.getByText('Success message')).toBeInTheDocument();
  });
});
