import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { courseAPI } from '../services/api';
import Navbar from '../components/Navbar';

function ProgressBadge({ status }) {
  if (status === 'COMPLETED') {
    return <span className="badge bg-success small">✅ Completed</span>;
  }
  return <span className="badge bg-warning text-dark small">📖 In Progress</span>;
}

function EnrollmentCard({ enrollment, onComplete, completing }) {
  const isCompleted = enrollment.status === 'COMPLETED';

  return (
    <div className="col-sm-6 col-md-4">
      <div className="card border-0 shadow-sm h-100"
           style={{
             borderRadius: 14,
             borderLeft: '4px solid ' + (isCompleted ? '#198754' : '#fd7e14'),
             transition: 'transform 0.2s'
           }}>
        <div className="card-body p-3">

          <div className="d-flex justify-content-between align-items-start mb-2">
            <span className="badge small" style={{ background: '#e8f0fe', color: '#1a5fb4' }}>
              {enrollment.courseCategory || 'General'}
            </span>
            <ProgressBadge status={enrollment.status} />
          </div>

          <h6 className="fw-bold mb-2">{enrollment.courseTitle}</h6>

          <small className="text-muted d-flex align-items-center gap-1 mb-1">
            <i className="bi bi-person-fill" />{enrollment.courseInstructor || 'TBD'}
          </small>
          <small className="text-muted d-flex align-items-center gap-1 mb-1">
            <i className="bi bi-clock-fill" />{enrollment.courseDuration || 'Self-paced'}
          </small>
          <small className="text-muted d-flex align-items-center gap-1">
            <i className="bi bi-calendar3" />
            Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric'
            })}
          </small>

          <div className="mt-3">
            <div className="d-flex justify-content-between mb-1">
              <small className="text-muted">Progress</small>
              <small className="fw-semibold">{isCompleted ? '100%' : '—'}</small>
            </div>
            <div className="progress" style={{ height: 6, borderRadius: 4 }}>
              <div className="progress-bar"
                   style={{
                     width: isCompleted ? '100%' : '0%',
                     background: isCompleted ? '#198754' : '#fd7e14',
                     transition: 'width 0.8s ease'
                   }} />
            </div>
          </div>

        </div>

        <div className="card-footer bg-white border-0 pb-3 px-3">
          {isCompleted ? (
            <div className="text-center text-success fw-semibold small py-1">
              🎉 Course Completed!
            </div>
          ) : (
            <button
              className="btn btn-success btn-sm w-100"
              style={{ borderRadius: 8 }}
              disabled={completing === enrollment.courseId}
              onClick={() => onComplete(enrollment.courseId, enrollment.courseTitle)}
            >
              {completing === enrollment.courseId
                ? <><span className="spinner-border spinner-border-sm me-1" />Saving...</>
                : '✅ Mark as Completed'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MyCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [completing, setCompleting]   = useState(null);
  const [activeTab, setActiveTab]     = useState('all');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await courseAPI.myCourses();
      setEnrollments(res.data);
    } catch {
      toast.error('Failed to load your courses');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (courseId, title) => {
    if (!courseId) {
      toast.error('Invalid course — cannot mark complete');
      return;
    }
    setCompleting(courseId);
    try {
      await courseAPI.complete(courseId);
      toast.success('"' + title + '" marked as completed!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not mark as complete');
    } finally {
      setCompleting(null);
    }
  };

  const completed  = enrollments.filter(e => e.status === 'COMPLETED');
  const inProgress = enrollments.filter(e => e.status !== 'COMPLETED');
  const shown = activeTab === 'all'      ? enrollments
              : activeTab === 'progress' ? inProgress
              : completed;

  return (
    <>
      <Navbar />
      <div className="container-fluid px-4"
           style={{ paddingTop: 80, background: '#f4f6fb', minHeight: '100vh' }}>

        <div className="py-4">
          <h4 className="fw-bold mb-0">📋 My Courses</h4>
          <small className="text-muted">
            {enrollments.length} enrolled &bull; {completed.length} completed &bull; {inProgress.length} in progress
          </small>
        </div>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
        ) : enrollments.length === 0 ? (
          <div className="card border-0 shadow-sm text-center py-5" style={{ borderRadius: 14 }}>
            <div style={{ fontSize: '4rem' }}>📭</div>
            <h5 className="fw-semibold mt-2 mb-1">No courses yet</h5>
            <p className="text-muted mb-3">Start your learning journey by enrolling in a course.</p>
            <Link to="/courses" className="btn btn-primary d-inline-block mx-auto"
                  style={{ borderRadius: 8, width: 'fit-content' }}>
              Browse Courses
            </Link>
          </div>
        ) : (
          <>
            <ul className="nav nav-pills mb-4 gap-2">
              {[
                { key: 'all',      label: 'All (' + enrollments.length + ')' },
                { key: 'progress', label: 'In Progress (' + inProgress.length + ')' },
                { key: 'done',     label: 'Completed (' + completed.length + ')' },
              ].map(tab => (
                <li key={tab.key} className="nav-item">
                  <button
                    className={'nav-link ' + (activeTab === tab.key ? 'active' : 'text-secondary')}
                    style={{ borderRadius: 20, fontSize: '0.85rem' }}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="row g-3 pb-4">
              {shown.map(e => (
                <EnrollmentCard
                  key={e.id}
                  enrollment={e}
                  onComplete={handleComplete}
                  completing={completing}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}