import PropTypes from 'prop-types';
import { BadgeCheck } from 'lucide-react';

function VerifiedBadge({ verified, compact = false }) {
  if (!verified) {
    return null;
  }

  return (
    <span className={`verified-badge ${compact ? 'compact' : ''}`} title="Verified profile">
      <BadgeCheck size={compact ? 14 : 16} />
      <span>Verified</span>
    </span>
  );
}

VerifiedBadge.propTypes = {
  verified: PropTypes.bool,
  compact: PropTypes.bool
};

export default VerifiedBadge;
