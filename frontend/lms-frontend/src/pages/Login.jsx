import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm]                 = useState({ email: '', password: '' });
  const [errors, setErrors]             = useState({});
  const [loading, setLoading]           = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email)
      e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email))
      e.email = 'Enter a valid email address';
    if (!form.password)
      e.password = 'Password is required';
    else if (form.password.length < 6)
      e.password = 'Minimum 6 characters required';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      login(res.data);
      toast.success('Welcome back, ' + res.data.username + '!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center"
         style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d6a9f)' }}>

      <div className="card border-0 shadow-lg"
           style={{ width: '100%', maxWidth: 460, borderRadius: 20 }}>

        {/* ── Header: icon + title centered ── */}
        <div className="text-center pt-5 pb-3 px-4"
             style={{ borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ fontSize: '3rem' }}>🎓</div>
          <h3 className="fw-bold text-dark mb-1 mt-2">Welcome Back</h3>
          <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
            Sign in to LearnHub LMS
          </p>
        </div>

        {/* ── Form: everything left-aligned ── */}
        <div className="card-body p-4" style={{ textAlign: 'left' }}>
          <form onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <div className="mb-3">
              <label className="form-label fw-semibold"
                     style={{ fontSize: '0.88rem', color: '#344054', display: 'block' }}>
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={'form-control form-control-lg ' +
                  (errors.email ? 'is-invalid' : form.email ? 'is-valid' : '')}
                style={{ borderRadius: 10 }}
              />
              {errors.email && (
                <div className="invalid-feedback" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <i className="bi bi-exclamation-circle-fill" /> {errors.email}
                </div>
              )}
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="form-label fw-semibold"
                     style={{ fontSize: '0.88rem', color: '#344054', display: 'block' }}>
                Password
              </label>
              <div className="input-group input-group-lg">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={'form-control ' +
                    (errors.password ? 'is-invalid' : form.password ? 'is-valid' : '')}
                  style={{ borderRadius: '10px 0 0 10px' }}
                />
                <button type="button"
                        className="btn btn-outline-secondary"
                        style={{ borderRadius: '0 10px 10px 0' }}
                        onClick={() => setShowPassword(!showPassword)}>
                  <i className={'bi ' + (showPassword ? 'bi-eye-slash' : 'bi-eye')} />
                </button>
              </div>
              {errors.password && (
                <div className="text-danger mt-1"
                     style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <i className="bi bi-exclamation-circle-fill" /> {errors.password}
                </div>
              )}
            </div>

            {/* Submit button */}
            <button type="submit"
                    className="btn btn-lg w-100 text-white fw-semibold"
                    disabled={loading}
                    style={{
                      background: 'linear-gradient(135deg,#1e3a5f,#2d6a9f)',
                      border: 'none', borderRadius: 10, padding: '12px',
                      fontSize: '1rem', letterSpacing: '0.4px'
                    }}>
              {loading
                ? <><span className="spinner-border spinner-border-sm me-2" />Signing in...</>
                : '🔐 Sign In'}
            </button>

          </form>

          {/* Demo hint */}
          <div className="mt-3 p-3 rounded-3"
               style={{ background: '#f0f7ff', fontSize: '0.82rem',
                        display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <span>💡</span>
            <span>
              <strong>Demo:</strong> Register first then login.
              Choose <strong>Admin</strong> role to manage courses.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pb-4">
          <p className="text-muted mb-0" style={{ fontSize: '0.88rem' }}>
            No account?{' '}
            <Link to="/register" className="fw-semibold text-primary text-decoration-none">
              Create one here
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}