import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import RegisterForm from '../components/RegisterForm';

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRegister = async (payload) => {
    const response = await authAPI.register(payload);
    login(response.data.token, response.data.user);
    navigate('/dashboard');
  };

  return (
    <main className="auth-container">
      <header style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 className="page-title">Create Your Account</h1>
        <p className="page-subtitle">Join the premium talent marketplace today</p>
      </header>

      <section className="centered-panel">
        <div className="panel-animated">
          <div className="border-line"></div>
          <div className="panel-content">
            <RegisterForm onSubmit={handleRegister} />
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <p className="helper-text">
                Already have an account? <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>Sign in here</Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Register;
