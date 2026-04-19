import PropTypes from 'prop-types';
import HireButton from './HireButton';
import VerifiedBadge from './VerifiedBadge';

function ProposalList({ proposals, assignedTalentId, onHire }) {
  if (!proposals.length) {
    return <p className="empty-state">No proposals submitted yet.</p>;
  }

  return (
    <div className="projects-grid">
      {proposals.map((proposal) => {
        const isAssigned = proposal.status === 'assigned' || String(assignedTalentId || '') === String(proposal.talentId?._id || '');
        const talentCity = proposal.talentId?.location?.city || '';
        return (
          <article key={proposal._id} className="project-card">
            <h3>
              {proposal.talentId?.name || 'Talent'}
              <VerifiedBadge verified={proposal.talentId?.verified} compact />
            </h3>
            <p><strong>Rate:</strong> ${proposal.rate}</p>
            <p><strong>Status:</strong> <span className={`badge ${isAssigned ? 'success' : 'warn'}`}>{proposal.status}</span></p>
            {proposal.distanceKm !== null && proposal.distanceKm !== undefined ? (
              <p><strong>Distance:</strong> {proposal.distanceKm} km{talentCity ? ` • ${talentCity}` : ''}</p>
            ) : null}
            <p>{proposal.pitch}</p>

            {proposal.portfolio?.length ? (
              <div className="stack">
                <strong>Portfolio</strong>
                <div className="portfolio-grid">
                  {proposal.portfolio.map((url) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer" className="badge">
                      Open Sample
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            <HireButton
              talentName={proposal.talentId?.name || 'this talent'}
              onConfirm={() => onHire(proposal.talentId?._id)}
              disabled={isAssigned}
            />
          </article>
        );
      })}
    </div>
  );
}

ProposalList.propTypes = {
  proposals: PropTypes.arrayOf(PropTypes.shape({
    _id: PropTypes.string,
    pitch: PropTypes.string,
    rate: PropTypes.number,
    status: PropTypes.string,
    distanceKm: PropTypes.number,
    portfolio: PropTypes.arrayOf(PropTypes.string),
    talentId: PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      verified: PropTypes.bool,
      location: PropTypes.shape({
        city: PropTypes.string
      })
    })
  })).isRequired,
  assignedTalentId: PropTypes.string,
  onHire: PropTypes.func.isRequired
};

export default ProposalList;
