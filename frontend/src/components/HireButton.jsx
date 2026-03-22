import { useState } from 'react';
import PropTypes from 'prop-types';

function HireButton({ talentName, onConfirm, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const confirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} disabled={disabled || loading}>
        {loading ? 'Assigning...' : 'Hire Talent'}
      </button>

      {open ? (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-content">
            <div className="panel stack">
              <h3>Confirm Assignment</h3>
              <p className="helper-text">Assign {talentName} to this project? This marks all other proposals as rejected.</p>
              <div className="toolbar">
                <button type="button" onClick={confirm} disabled={loading}>
                  {loading ? 'Assigning...' : 'Confirm Hire'}
                </button>
                <button type="button" className="btn-muted" onClick={() => setOpen(false)} disabled={loading}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

HireButton.propTypes = {
  talentName: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  disabled: PropTypes.bool
};

export default HireButton;
