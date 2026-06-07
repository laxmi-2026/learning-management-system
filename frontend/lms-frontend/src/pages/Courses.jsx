import { useEffect, useState, useRef } from 'react';
import { toast } from 'react-toastify';
import { courseAPI } from '../services/api';
import Navbar from '../components/Navbar';

const CATEGORY_COLORS = {
  'Java'        : { bg:'#fff3cd', text:'#856404' },
  'Spring Boot' : { bg:'#d4edda', text:'#155724' },
  'React'       : { bg:'#d1ecf1', text:'#0c5460' },
  'Angular'     : { bg:'#f8d7da', text:'#721c24' },
  'Python'      : { bg:'#e2d9f3', text:'#4a235a' },
  'AWS'         : { bg:'#fde8d8', text:'#a04000' },
  'DevOps'      : { bg:'#d6eaf8', text:'#1a5276' },
};

const CATEGORIES_FILTER = ['All','Java','Spring Boot','React','Angular','Python','AWS','DevOps','Database','Other'];

function CourseCard({ course, onEnroll, enrolling }) {
  const color = CATEGORY_COLORS[course.category] || { bg:'#e8f0fe', text:'#1a5fb4' };
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="col-sm-6 col-md-4 col-lg-3">
      <div className="card border-0 shadow-sm h-100 d-flex flex-column course-card"
           style={{ borderRadius:14, transition:'transform 0.2s,box-shadow 0.2s' }}>
        <div className="card-body p-3 flex-grow-1">

          <div className="d-flex justify-content-between align-items-start mb-2">
            <span className="badge small" style={{ background:color.bg, color:color.text }}>
              {course.category || 'General'}
            </span>
            <span className={'badge small ' + (course.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary')}>
              {course.status}
            </span>
          </div>

          <h6 className="fw-bold mb-2" style={{ lineHeight:1.3 }}>{course.title}</h6>

          {/* Expandable description */}
          {course.description && (
            <div className="mb-2">
              <p className="text-muted small mb-1" style={{ lineHeight:1.4 }}>
                {expanded
                  ? course.description
                  : course.description.length > 80
                    ? course.description.substring(0,80) + '...'
                    : course.description}
              </p>
              {course.description.length > 80 && (
                <button className="btn btn-link btn-sm p-0 text-primary"
                        style={{ fontSize:'0.75rem' }}
                        onClick={() => setExpanded(!expanded)}>
                  {expanded ? 'Show less ▲' : 'Read more ▼'}
                </button>
              )}
            </div>
          )}

          <div className="mt-auto pt-2" style={{ borderTop:'1px solid #f0f0f0' }}>
            <small className="text-muted d-flex align-items-center gap-1 mb-1">
              <i className="bi bi-person-fill" />{course.instructor || 'Instructor TBD'}
            </small>
            <small className="text-muted d-flex align-items-center gap-1">
              <i className="bi bi-clock-fill" />{course.duration || 'Self-paced'}
            </small>
          </div>

        </div>
        <div className="card-footer bg-white border-0 p-3 pt-0">
          <button className="btn btn-primary btn-sm w-100"
                  style={{ background:'linear-gradient(135deg,#1e3a5f,#2d6a9f)',border:'none',borderRadius:8 }}
                  disabled={enrolling === course.id}
                  onClick={() => onEnroll(course.id, course.title)}>
            {enrolling === course.id
              ? <><span className="spinner-border spinner-border-sm me-1"/>Enrolling...</>
              : '+ Enroll Now'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Courses() {
  const [allCourses, setAllCourses]   = useState([]);
  const [courses, setCourses]         = useState([]);
  const [search, setSearch]           = useState('');
  const [activeCategory, setCategory] = useState('All');
  const [loading, setLoading]         = useState(true);
  const [enrolling, setEnrolling]     = useState(null);
  const searchTimer                   = useRef(null);

  useEffect(() => { loadCourses(); }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await courseAPI.getAll();
      setAllCourses(res.data);
      setCourses(res.data);
    } catch {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  // Filter by both search text and category
  const applyFilters = (searchVal, categoryVal, data = allCourses) => {
    let filtered = data;
    if (categoryVal !== 'All') {
      filtered = filtered.filter(c => c.category === categoryVal);
    }
    if (searchVal.trim()) {
      const kw = searchVal.toLowerCase();
      filtered = filtered.filter(c =>
        c.title?.toLowerCase().includes(kw) ||
        c.instructor?.toLowerCase().includes(kw) ||
        c.category?.toLowerCase().includes(kw) ||
        String(c.id).includes(kw)
      );
    }
    setCourses(filtered);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => applyFilters(val, activeCategory), 300);
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    applyFilters(search, cat);
  };

  const handleEnroll = async (courseId, courseTitle) => {
    setEnrolling(courseId);
    try {
      await courseAPI.enroll(courseId);
      toast.success('Enrolled in "' + courseTitle + '"!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Already enrolled or enrollment failed');
    } finally {
      setEnrolling(null);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container-fluid px-4"
           style={{ paddingTop:80, background:'#f4f6fb', minHeight:'100vh' }}>

        <div className="py-4">
          <h4 className="fw-bold mb-0">📚 All Courses</h4>
          <small className="text-muted">{courses.length} of {allCourses.length} courses</small>
        </div>

        {/* Search */}
        <div className="card border-0 shadow-sm mb-3 p-3" style={{ borderRadius:12 }}>
          <div className="input-group mb-3">
            <span className="input-group-text bg-white border-end-0">
              <i className="bi bi-search text-muted" />
            </span>
            <input type="text" className="form-control border-start-0"
                   placeholder="Search by title, instructor, category or ID..."
                   value={search} onChange={handleSearchChange} />
            {search && (
              <button className="btn btn-outline-secondary"
                      onClick={() => { setSearch(''); applyFilters('', activeCategory); }}>
                <i className="bi bi-x" />
              </button>
            )}
          </div>

          {/* Category pills */}
          <div className="d-flex flex-wrap gap-2">
            {CATEGORIES_FILTER.map(cat => (
              <button key={cat}
                      className={'btn btn-sm ' + (activeCategory === cat ? 'btn-primary' : 'btn-outline-secondary')}
                      style={{ borderRadius:20, fontSize:'0.8rem' }}
                      onClick={() => handleCategoryChange(cat)}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-2" />
            <p className="text-muted">Loading courses...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <div style={{ fontSize:'3rem' }}>📭</div>
            <p className="fw-semibold mb-2">No courses found</p>
            <button className="btn btn-sm btn-outline-primary" style={{ borderRadius:8 }}
                    onClick={() => { setSearch(''); setCategory('All'); applyFilters('','All'); }}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className="row g-3 pb-4">
            {courses.map(c => (
              <CourseCard key={c.id} course={c} onEnroll={handleEnroll} enrolling={enrolling} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        .course-card:hover { transform:translateY(-4px); box-shadow:0 8px 24px rgba(0,0,0,0.12) !important; }
      `}</style>
    </>
  );
}