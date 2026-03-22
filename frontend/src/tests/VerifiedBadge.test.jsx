import { render, screen } from '@testing-library/react';
import VerifiedBadge from '../components/VerifiedBadge';

describe('VerifiedBadge', () => {
  test('does not render when not verified', () => {
    render(<VerifiedBadge verified={false} />);
    expect(screen.queryByText(/verified/i)).not.toBeInTheDocument();
  });

  test('renders when verified', () => {
    render(<VerifiedBadge verified compact />);
    expect(screen.getByText(/verified/i)).toBeInTheDocument();
  });
});
