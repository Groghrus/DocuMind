import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LogoutButton } from '@/components/logout-button';
import { clearTokens } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  clearTokens: jest.fn(),
}));

describe('LogoutButton', () => {
  it('renders logout button', () => {
    render(<LogoutButton />);
    expect(screen.getByText('common.logout')).toBeInTheDocument();
  });

  it('opens confirm dialog and logs out', async () => {
    render(<LogoutButton />);
    fireEvent.click(screen.getByText('common.logout'));
    expect(screen.getByText('common.logoutConfirm')).toBeInTheDocument();
    const confirmButton = screen.getAllByRole('button', { name: /common.logout/i }).pop();
    fireEvent.click(confirmButton!);
    await waitFor(() => expect(clearTokens).toHaveBeenCalledTimes(1));
  });
});
