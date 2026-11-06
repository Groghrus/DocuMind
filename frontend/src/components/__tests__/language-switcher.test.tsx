import { render, screen, fireEvent } from '@testing-library/react';
import { LanguageSwitcher } from '@/components/language-switcher';

describe('LanguageSwitcher', () => {
  it('renders current locale label', () => {
    render(<LanguageSwitcher />);
    expect(screen.getByText('RU')).toBeInTheDocument();
  });

  it('switches locale cookie on click', () => {
    const originalCookie = document.cookie;
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: '',
    });
    render(<LanguageSwitcher />);
    fireEvent.click(screen.getByRole('button'));
    expect(document.cookie).toContain('locale=ru');
    document.cookie = originalCookie;
  });
});
