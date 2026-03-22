import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProposalForm from '../components/ProposalForm';

describe('ProposalForm', () => {
  test('shows validation error for missing pitch/rate', async () => {
    const user = userEvent.setup();
    render(<ProposalForm onSubmit={vi.fn()} loading={false} />);

    await user.click(screen.getByRole('button', { name: /submit proposal/i }));

    expect(screen.getByText(/pitch and a valid non-negative rate are required/i)).toBeInTheDocument();
  });

  test('submits form data when valid', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ProposalForm onSubmit={onSubmit} loading={false} />);

    await user.type(screen.getByLabelText(/pitch/i), 'I can deliver this quickly');
    await user.type(screen.getByLabelText(/rate/i), '450');
    await user.click(screen.getByRole('button', { name: /submit proposal/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toBeInstanceOf(FormData);
  });
});
