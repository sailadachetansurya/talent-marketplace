import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProposalList from '../components/ProposalList';

const baseProposal = {
  _id: 'proposal-1',
  pitch: 'Experienced with similar projects',
  rate: 500,
  status: 'submitted',
  portfolio: ['https://example.com/item.png'],
  talentId: {
    _id: 'talent-1',
    name: 'Sam Talent',
    verified: true
  }
};

describe('ProposalList', () => {
  test('renders empty state when no proposals exist', () => {
    render(<ProposalList proposals={[]} assignedTalentId="" onHire={vi.fn()} />);
    expect(screen.getByText(/no proposals submitted yet/i)).toBeInTheDocument();
  });

  test('calls onHire after confirm in modal', async () => {
    const user = userEvent.setup();
    const onHire = vi.fn().mockResolvedValue(undefined);

    render(
      <ProposalList
        proposals={[baseProposal]}
        assignedTalentId=""
        onHire={onHire}
      />
    );

    await user.click(screen.getByRole('button', { name: /hire talent/i }));
    await user.click(screen.getByRole('button', { name: /confirm hire/i }));

    expect(onHire).toHaveBeenCalledWith('talent-1');
  });
});
