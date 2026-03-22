import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';

function ProposalForm({ onSubmit, loading = false }) {
  const [pitch, setPitch] = useState('');
  const [rate, setRate] = useState('');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');

  const selectedNames = useMemo(() => files.map((file) => file.name).join(', '), [files]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const numericRate = Number(rate);
    if (!pitch.trim() || !Number.isFinite(numericRate) || numericRate < 0) {
      setError('Pitch and a valid non-negative rate are required.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('pitch', pitch.trim());
      formData.append('rate', String(numericRate));
      files.forEach((file) => formData.append('portfolio', file));

      await onSubmit(formData);
      setPitch('');
      setRate('');
      setFiles([]);
    } catch (submissionError) {
      setError(submissionError?.response?.data?.error || 'Failed to submit proposal');
    }
  };

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <h3>Submit Proposal</h3>
      <div className="field">
        <label htmlFor="proposal-pitch">Pitch</label>
        <textarea
          id="proposal-pitch"
          value={pitch}
          onChange={(event) => setPitch(event.target.value)}
          placeholder="Summarize your approach, timeline, and value."
        />
      </div>
      <div className="field">
        <label htmlFor="proposal-rate">Rate</label>
        <input
          id="proposal-rate"
          type="number"
          min="0"
          step="0.01"
          value={rate}
          onChange={(event) => setRate(event.target.value)}
          placeholder="500"
        />
      </div>
      <div className="field">
        <label htmlFor="proposal-portfolio">Portfolio Files</label>
        <input
          id="proposal-portfolio"
          type="file"
          multiple
          onChange={(event) => setFiles(Array.from(event.target.files || []))}
        />
        {selectedNames ? <p className="helper-text">Selected: {selectedNames}</p> : null}
      </div>

      {error ? <p className="error-text">{error}</p> : null}
      <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit Proposal'}</button>
    </form>
  );
}

ProposalForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool
};

export default ProposalForm;
