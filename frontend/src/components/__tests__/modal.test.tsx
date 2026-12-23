import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '@/components/modal';

describe('Modal', () => {
  it('does not render when closed', () => {
    render(
      <Modal open={false} onClose={jest.fn()} title="Title">
        Content
      </Modal>
    );
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('renders when open', () => {
    render(
      <Modal open onClose={jest.fn()} title="Title">
        Content
      </Modal>
    );
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Title')).toBeInTheDocument();
  });

  it('calls onClose when close button clicked', () => {
    const onClose = jest.fn();
    render(
      <Modal open onClose={onClose} title="Title">
        Content
      </Modal>
    );
    fireEvent.click(screen.getByLabelText('ui.close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
