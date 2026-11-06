import { render, screen } from '@testing-library/react';
import { DocumentStatusBadge } from '@/components/document-status-badge';

describe('DocumentStatusBadge', () => {
  it('renders ready status', () => {
    render(<DocumentStatusBadge status="ready" />);
    expect(screen.getByText('documents.ready')).toBeInTheDocument();
  });

  it('renders failed status', () => {
    render(<DocumentStatusBadge status="failed" />);
    expect(screen.getByText('documents.failed')).toBeInTheDocument();
  });

  it('renders processing status for extracting', () => {
    render(<DocumentStatusBadge status="extracting" />);
    expect(screen.getByText('documents.processing')).toBeInTheDocument();
  });
});
