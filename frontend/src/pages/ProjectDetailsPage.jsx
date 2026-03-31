import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projectsAPI } from '../services/api';
import ProjectDetail from '../components/ProjectDetail';
import ProposalForm from '../components/ProposalForm';
import ProposalList from '../components/ProposalList';
import { useAuth } from '../hooks/useAuth';

function ProjectDetailsPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [project, setProject] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingProposals, setLoadingProposals] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const isOwner = Boolean(user?.id && project?.clientId?._id && String(user.id) === String(project.clientId._id));

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setError('');
        const response = await projectsAPI.getById(id);
        setProject(response.data.project);
      } catch (loadError) {
        setError(loadError.response?.data?.error || 'Failed to load project details');
      }
    };

    fetchProject();
  }, [id]);

  useEffect(() => {
    const loadProposals = async () => {
      if (!isAuthenticated || !isOwner) {
        return;
      }

      try {
        setLoadingProposals(true);
        const response = await projectsAPI.getProposals(id);
        setProposals(response.data.proposals || []);
      } catch (loadError) {
        setError(loadError.response?.data?.error || 'Failed to load proposals');
      } finally {
        setLoadingProposals(false);
      }
    };

    loadProposals();
  }, [id, isAuthenticated, isOwner]);

  const handleSubmitProposal = async (formData) => {
    try {
      setSubmitting(true);
      setToast('');
      await projectsAPI.submitProposal(id, formData);
      setToast('Proposal submitted');
    } catch (submissionError) {
      setError(submissionError.response?.data?.error || 'Failed to submit proposal');
      throw submissionError;
    } finally {
      setSubmitting(false);
    }
  };

  const handleHire = async (talentId) => {
    try {
      setToast('');
      await projectsAPI.assignTalent(id, talentId);
      const [projectResponse, proposalsResponse] = await Promise.all([
        projectsAPI.getById(id),
        projectsAPI.getProposals(id)
      ]);
      setProject(projectResponse.data.project);
      setProposals(proposalsResponse.data.proposals || []);
      setToast('Talent assigned');
    } catch (hireError) {
      setError(hireError.response?.data?.error || 'Failed to assign talent');
    }
  };

  const handleAcceptProject = async () => {
    try {
      setToast('');
      await projectsAPI.acceptProject(id);
      const response = await projectsAPI.getById(id);
      setProject(response.data.project);
      setToast('Project accepted');
    } catch (acceptError) {
      setError(acceptError.response?.data?.error || 'Failed to accept project');
    }
  };

  return (
    <main className="page-container">
      <header className="topbar">
        <div>
          <h1 className="page-title">Project Details</h1>
          <p className="page-subtitle">Detailed project context, location and distance data.</p>
        </div>
        <div className="topbar-links">
          <Link className="badge" to="/browse">Back to Browse</Link>
        </div>
      </header>
      <section className="panel">
        {error ? <p className="error-text">{error}</p> : <ProjectDetail project={project} />}
        {isAuthenticated && user?.role === 'admin' && project?.status !== 'accepted' ? (
          <div className="toolbar">
            <button type="button" onClick={handleAcceptProject}>Accept Project</button>
          </div>
        ) : null}
        {toast ? <p className="success-text">{toast}</p> : null}
      </section>

      {isAuthenticated && user?.role === 'talent' && !isOwner && project?.status === 'open' ? (
        <section className="panel">
          <ProposalForm onSubmit={handleSubmitProposal} loading={submitting} />
        </section>
      ) : null}

      {isAuthenticated && isOwner ? (
        <section className="panel stack">
          <h2>Submitted Proposals</h2>
          {loadingProposals ? <p className="helper-text">Loading proposals...</p> : null}
          {!loadingProposals ? (
            <ProposalList
              proposals={proposals}
              assignedTalentId={project?.assignedTalentId?._id}
              onHire={handleHire}
            />
          ) : null}
        </section>
      ) : null}

      {isAuthenticated && !isOwner && user?.role === 'client' ? (
        <section className="panel">
          <p className="helper-text">Only this project owner can view proposals and assign a talent.</p>
        </section>
      ) : null}
    </main>
  );
}

export default ProjectDetailsPage;
