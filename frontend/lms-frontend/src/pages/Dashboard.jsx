import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

function StatCard({ icon, label, value, color, delay = 0 }) {
  return (
    <div className="col-6 col-md-3">
      <div className="card border-0 text-white h-100"
           style={{
             background: 'linear-gradient(135deg,' + color + 'dd,' + color + '99)',
             borderRadius: 14,
             animation: 'fadeInUp 0.5s ease ' + delay + 's both'
           }}>
        <div className="card-body p-3">
          <div style={{ fontSize:'2rem', fontWeight:700, lineHeight:1 }}>{value ?? '—'}</div>
          <div style={{ fontSize:'0.78rem', opacity:0.9, marginTop:4 }}>{icon} {label}</div>
        </div>
      </div>
    </div>
  );
}

function QuickAction({ to, icon, title, desc, color }) {
  return (
    <div className="col-md-4">
      <Link to={to}
            className="card border-0 shadow-sm text-decoration-none d-block h-100 p-3"
            style={{ borderRadius:14, transition:'transform 0.2s,box-shadow 0.2s',
                     borderLeft:'4px solid ' + color }}>
        <div className="d-flex align-items-center gap-2 mb-1">
          <span style={{ fontSize:'1.3rem' }}>{icon}</span>
          <h6 className="fw-bold mb-0" style={{ color }}>{title}</h6>
        </div>
        <small className="text-muted">{desc}</small>
      </Link>
    </div>
  );
}

function CoursePreviewCard({ course, index }) {
  const COLORS = {
    'Java':'#fff3cd','Spring Boot':'#d4edda','React':'#d1ecf1',
    'Python':'#e2d9f3','AWS':'#fde8d8','default':'#e8f0fe'
  };
  return (
    <div className="col-sm-6 col-md-3">
      <div className="card border-0 shadow-sm h-100"
           style={{ borderRadius:14, animation:'fadeInUp 0.4s ease ' + (index*0.1) + 's both' }}>
        <div className="card-body p-3">
          <span className="badge mb-2 small"
                style={{ background: COLORS[course.category]||COLORS.default, color:'#333' }}>
            {course.category || 'General'}
          </span>
          <h6 className="fw-bold mb-1" style={{ fontSize:'0.9rem', lineHeight:1.3 }}>
            {course.title}
          </h6>
          <small className="text-muted d-block">👨‍🏫 {course.instructor || 'TBD'}</small>
          <small className="text-muted d-block">⏱ {course.duration || 'Self-paced'}</small>
        </div>
        <div className="card-footer bg-white border-0 pb-3 px-3">
          <Link to="/courses" className="btn btn-sm btn-outline-primary w-100"
                style={{ borderRadius:8 }}>View Course</Link>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats]     = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    const load = async () => {
      try {
        const [coursesRes] = await Promise.all([courseAPI.getAll()]);
        setCourses(coursesRes.data.slice(0, 4));
        if (isAdmin()) {
          const statsRes = await courseAPI.stats();
          setStats(statsRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <>
      <Navbar />
      <div className="container-fluid px-4"
           style={{ paddingTop:80, background:'#f4f6fb', minHeight:'100vh' }}>

        {/* Welcome */}
        <div className="py-4">
          <h3 className="fw-bold mb-1">
            {isAdmin() ? '👑' : '👋'} {greeting}, {user?.username}!
          </h3>
          <p className="text-muted mb-0">
            {isAdmin()
              ? 'Manage your LMS platform from here.'
              : 'Ready to learn something new today?'}
          </p>
        </div>

        {/* Admin stats */}
        {isAdmin() && stats && (
          <div className="row g-3 mb-4">
            <StatCard icon="📚" label="Total Courses"     value={stats.totalCourses}     color="#1e3a5f" delay={0}   />
            <StatCard icon="✅" label="Active Courses"    value={stats.activeCourses}    color="#1a7a4a" delay={0.1} />
            <StatCard icon="👥" label="Total Users"       value={stats.totalUsers}       color="#7b3fa0" delay={0.2} />
            <StatCard icon="📝" label="Total Enrollments" value={stats.totalEnrollments} color="#8a5500" delay={0.3} />
          </div>
        )}

        {/* Quick actions */}
        <div className="row g-3 mb-4">
          <QuickAction to="/courses"    icon="📚" title="Browse Courses"  desc="Explore all available courses and enroll" color="#2d6a9f" />
          <QuickAction to="/my-courses" icon="📋" title="My Learning"     desc="Track enrolled and completed courses"      color="#1a7a4a" />
          {isAdmin() && <QuickAction to="/admin" icon="⚙️" title="Admin Panel" desc="Add, edit and manage all courses"    color="#b8860b" />}
        </div>

        {/* Featured courses */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">🔥 Featured Courses</h5>
          <Link to="/courses" className="btn btn-sm btn-outline-primary" style={{ borderRadius:8 }}>
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-2" />
            <p className="text-muted">Loading courses...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="card border-0 shadow-sm text-center py-5 text-muted" style={{ borderRadius:14 }}>
            <div style={{ fontSize:'3rem' }}>📭</div>
            <p className="fw-semibold mb-1">No courses available yet</p>
            {isAdmin() && <Link to="/admin" className="btn btn-sm btn-primary mt-2" style={{ borderRadius:8 }}>Add First Course</Link>}
          </div>
        ) : (
          <div className="row g-3 pb-4">
            {courses.map((c, i) => <CoursePreviewCard key={c.id} course={c} index={i} />)}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity:0; transform:translateY(20px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>
    </>
  );
}