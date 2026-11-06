import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ConfirmDialog } from '@/components/confirm-dialog';

describe('ConfirmDialog', () => {
  it('does not render when closed', () => {
    render(
      <ConfirmDialog
        open={false}
        onClose={jest.fn()}
        title="Delete?"
        description="Are you sure?"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={jest.fn()}
      />
    );
    expect(screen.queryByText('Are you sure?')).not.toBeInTheDocument();
  });

  it('renders and calls onConfirm', async () => {
    const onConfirm = jest.fn();
    const onClose = jest.fn();
    render(
      <ConfirmDialog
        open
        onClose={onClose}
        title="Delete?"
        description="Are you sure?"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={onConfirm}
        variant="destructive"
      />
    );
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /delete/i }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
  });

  it('calls onClose when cancel clicked', () => {
    const onClose = jest.fn();
    render(
      <ConfirmDialog
        open
        onClose={onClose}
        title="Delete?"
        description="Are you sure?"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={jest.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
