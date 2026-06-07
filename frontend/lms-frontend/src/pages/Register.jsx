import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../services/api';

function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6)  score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
  return score;
}

const STRENGTH_CONFIG = [
  { label: '',       color: '#dee2e6' },
  { label: 'Weak',   color: '#dc3545' },
  { label: 'Medium', color: '#fd7e14' },
  { label: 'Strong', color: '#198754' },
];

const labelStyle = {
  fontSize: '0.88rem',
  color: '#344054',
  fontWeight: 600,
  display: 'block',
  marginBottom: 6,
  textAlign: 'left'
};

export default function Register() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirmPassword: '', role: ''
  });
  const [errors, setErrors]             = useState({});
  const [loading, setLoading]           = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [touched, setTouched]           = useState({});
  const navigate = useNavigate();

  const strength     = getPasswordStrength(form.password);
  const strengthInfo = STRENGTH_CONFIG[strength];

  const validate = (f = form) => {
    const e = {};
    if (!f.username)
      e.username = 'Username is required';
    else if (f.username.length < 3)
      e.username = 'Minimum 3 characters required';
    else if (!/^[a-zA-Z0-9_]+$/.test(f.username))
      e.username = 'Only letters, numbers and underscores';

    if (!f.email)
      e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(f.email))
      e.email = 'Enter a valid email address';

    if (!f.password)
      e.password = 'Password is required';
    else if (f.password.length < 6)
      e.password = 'Minimum 6 characters required';

    if (!f.confirmPassword)
      e.confirmPassword = 'Please confirm your password';
    else if (f.password !== f.confirmPassword)
      e.confirmPassword = 'Passwords do not match';

    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);
    if (touched[name]) {
      const errs = validate(updated);
      setErrors(prev => ({ ...prev, [name]: errs[name] || '' }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const errs = validate();
    setErrors(prev => ({ ...prev, [name]: errs[name] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setTouched({ username: true, email: true, password: true, confirmPassword: true });
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await authAPI.register({
        username: form.username,
        email:    form.email,
        password: form.password,
        role:     form.role
      });
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object' && !data.message) {
        Object.values(data).forEach(m => toast.error(m));
      } else {
        toast.error(data?.message || data || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (name) =>
    'form-control form-control-lg ' +
    (errors[name] ? 'is-invalid' : touched[name] && !errors[name] && form[name] ? 'is-valid' : '');

  const errorMsg = (msg) => (
    <div className="text-danger mt-1"
         style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4 }}>
      <i className="bi bi-exclamation-circle-fill" /> {msg}
    </div>
  );

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-4"
         style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d6a9f)' }}>

      <div className="card border-0 shadow-lg"
           style={{ width: '100%', maxWidth: 480, borderRadius: 20 }}>

        {/* ── Header: icon + title centered ── */}
        <div className="text-center pt-5 pb-3 px-4"
             style={{ borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ fontSize: '3rem' }}>🎓</div>
          <h3 className="fw-bold text-dark mb-1 mt-2">Create Account</h3>
          <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
            Join LearnHub LMS
          </p>
        </div>

        {/* ── Form: everything left-aligned ── */}
        <div className="card-body p-4" style={{ textAlign: 'left' }}>
          <form onSubmit={handleSubmit} noValidate>

            {/* Username */}
            <div className="mb-3">
              <label style={labelStyle}>
                Username <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g. johnsmith"
                className={fieldClass('username')}
                style={{ borderRadius: 10 }}
              />
              {errors.username
                ? errorMsg(errors.username)
                : <div className="form-text" style={{ textAlign: 'left', fontSize: '0.8rem' }}>
                    Letters, numbers and underscores only
                  </div>}
            </div>

            {/* Email */}
            <div className="mb-3">
              <label style={labelStyle}>
                Email Address <span className="text-danger">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="you@example.com"
                className={fieldClass('email')}
                style={{ borderRadius: 10 }}
              />
              {errors.email && errorMsg(errors.email)}
            </div>

            {/* Password */}
            <div className="mb-3">
              <label style={labelStyle}>
                Password <span className="text-danger">*</span>
              </label>
              <div className="input-group input-group-lg">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Minimum 6 characters"
                  className={'form-control ' + (errors.password ? 'is-invalid' : '')}
                  style={{ borderRadius: '10px 0 0 10px' }}
                />
                <button type="button"
                        className="btn btn-outline-secondary"
                        style={{ borderRadius: '0 10px 10px 0' }}
                        onClick={() => setShowPassword(!showPassword)}>
                  <i className={'bi ' + (showPassword ? 'bi-eye-slash' : 'bi-eye')} />
                </button>
              </div>

              {/* Strength bars */}
              {form.password && (
                <div className="mt-2" style={{ textAlign: 'left' }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3].map(i => (
                      <div key={i} style={{
                        height: 5, flex: 1, borderRadius: 4,
                        background: i <= strength ? strengthInfo.color : '#dee2e6',
                        transition: 'background 0.3s'
                      }} />
                    ))}
                  </div>
                  <small style={{ color: strengthInfo.color, fontWeight: 600 }}>
                    {strengthInfo.label} password
                  </small>
                </div>
              )}
              {errors.password && errorMsg(errors.password)}
            </div>

            {/* Confirm Password */}
            <div className="mb-3">
              <label style={labelStyle}>
                Confirm Password <span className="text-danger">*</span>
              </label>
              <div className="input-group input-group-lg">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Re-enter your password"
                  className={'form-control ' + (
                    errors.confirmPassword ? 'is-invalid'
                    : touched.confirmPassword && form.confirmPassword && !errors.confirmPassword
                      ? 'is-valid' : ''
                  )}
                  style={{ borderRadius: '10px 0 0 10px' }}
                />
                <button type="button"
                        className="btn btn-outline-secondary"
                        style={{ borderRadius: '0 10px 10px 0' }}
                        onClick={() => setShowConfirm(!showConfirm)}>
                  <i className={'bi ' + (showConfirm ? 'bi-eye-slash' : 'bi-eye')} />
                </button>
              </div>
              {errors.confirmPassword && errorMsg(errors.confirmPassword)}
            </div>

            {/* Account type cards */}
            <div className="mb-4">
              <label style={labelStyle}>Account Type</label>
              <div className="row g-2">
                {[
                  { value: '',      icon: '👨‍🎓', label: 'Student',
                    desc: 'Browse and enroll in courses' },
                  { value: 'ADMIN', icon: '👑',   label: 'Admin',
                    desc: 'Create and manage courses' },
                ].map(opt => (
                  <div key={opt.value} className="col-6">
                    <div
                      onClick={() => setForm({ ...form, role: opt.value })}
                      style={{
                        border: '2px solid ' +
                          (form.role === opt.value ? '#2d6a9f' : '#dee2e6'),
                        background: form.role === opt.value ? '#eef5ff' : '#fff',
                        borderRadius: 12, padding: '12px 8px',
                        textAlign: 'center', cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}>
                      <div style={{ fontSize: '1.6rem' }}>{opt.icon}</div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{opt.label}</div>
                      <div style={{ color: '#6c757d', fontSize: '0.72rem' }}>{opt.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button type="submit"
                    className="btn btn-lg w-100 text-white fw-semibold"
                    disabled={loading}
                    style={{
                      background: 'linear-gradient(135deg,#1e3a5f,#2d6a9f)',
                      border: 'none', borderRadius: 10,
                      padding: '12px', fontSize: '1rem', letterSpacing: '0.4px'
                    }}>
              {loading
                ? <><span className="spinner-border spinner-border-sm me-2" />Creating account...</>
                : '🚀 Create Account'}
            </button>

          </form>
        </div>

        {/* Footer */}
        <div className="text-center pb-4">
          <p className="text-muted mb-0" style={{ fontSize: '0.88rem' }}>
            Already have an account?{' '}
            <Link to="/login" className="fw-semibold text-primary text-decoration-none">
              Sign in
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}