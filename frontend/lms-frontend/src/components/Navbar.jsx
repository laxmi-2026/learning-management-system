import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLink = (path, label) => (
    <li className="nav-item">
      <Link className={'nav-link px-3 ' + (location.pathname === path ? 'active fw-semibold' : '')}
            to={path}>
        {label}
      </Link>
    </li>
  );

  return (
    <nav className="navbar navbar-expand-lg navbar-dark fixed-top shadow"
         style={{ background:'linear-gradient(135deg,#1e3a5f,#2d6a9f)' }}>
      <div className="container-fluid px-4">

        <Link className="navbar-brand d-flex align-items-center gap-2" to="/dashboard">
          <span style={{ fontSize:'1.4rem' }}>🎓</span>
          <div>
            <span className="fw-bold">LearnHub</span>
            <span className="d-none d-lg-inline text-white-50 ms-1" style={{ fontSize:'0.7rem' }}>
              LMS
            </span>
          </div>
        </Link>

        <button className="navbar-toggler border-0" type="button"
                data-bs-toggle="collapse" data-bs-target="#navMenu">
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav mx-auto gap-1">
            {navLink('/dashboard',  '🏠 Dashboard')}
            {navLink('/courses',    '📚 Courses')}
            {navLink('/my-courses', '📋 My Courses')}
            {isAdmin() && (
              <li className="nav-item">
                <Link className={'nav-link px-3 ' + (location.pathname === '/admin' ? 'active fw-semibold' : '')}
                      to="/admin" style={{ color:'#ffd700' }}>
                  ⚙️ Admin
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            <span className="badge px-3 py-2"
                  style={{
                    background: isAdmin() ? '#ffd700' : 'rgba(255,255,255,0.2)',
                    color: isAdmin() ? '#1e3a5f' : 'white',
                    borderRadius: 20, fontSize:'0.75rem'
                  }}>
              {isAdmin() ? '👑' : '👤'} {user?.username}
            </span>
            <button className="btn btn-outline-light btn-sm px-3"
                    style={{ borderRadius:20 }} onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}