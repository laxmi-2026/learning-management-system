import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { courseAPI } from '../services/api';
import Navbar from '../components/Navbar';

const EMPTY_FORM = { title:'', description:'', category:'', duration:'', instructor:'', status:'ACTIVE' };
const CATEGORIES = ['Java','Spring Boot','React','Angular','Python','DevOps','AWS','Database','Other'];

function FormField({ label, required, error, children, hint }) {
  return (
    <div className="mb-3">
      <label className="form-label fw-semibold small">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      {children}
      {error && <div className="text-danger small mt-1"><i className="bi bi-exclamation-circle me-1"/>{error}</div>}
      {hint && !error && <div className="form-text">{hint}</div>}
    </div>
  );
}

export default function Admin() {
  const [courses, setCourses]       = useState([]);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [editId, setEditId]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm]     = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => { loadCourses(); }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await courseAPI.getAllAdmin();
      setCourses(res.data);
    } catch {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const e = {};
    if (!form.title.trim())      e.title      = 'Course title is required';
    if (form.title.length > 100) e.title      = 'Title must be under 100 characters';
    if (!form.category)          e.category   = 'Please select a category';
    if (!form.instructor.trim()) e.instructor = 'Instructor name is required';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (formErrors[name]) setFormErrors({ ...formErrors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSubmitting(true);
    try {
      if (editId) {
        await courseAPI.update(editId, form);
        toast.success('Course updated successfully!');
      } else {
        await courseAPI.create(form);
        toast.success('Course created successfully!');
      }
      resetForm();
      loadCourses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (course) => {
    setForm({
      title:       course.title       || '',
      description: course.description || '',
      category:    course.category    || '',
      duration:    course.duration    || '',
      instructor:  course.instructor  || '',
      status:      course.status      || 'ACTIVE',
    });
    setFormErrors({});
    setEditId(course.id);
    setShowForm(true);
    window.scrollTo({ top:0, behavior:'smooth' });
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm('Delete "' + title + '"?\n\nThis cannot be undone.')) return;
    setDeletingId(id);
    try {
      await courseAPI.remove(id);
      toast.success('"' + title + '" deleted');
      loadCourses();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setEditId(null);
    setShowForm(false);
  };

  // Client-side filter for table
  const displayed = courses.filter(c => {
    const matchSearch = !searchTerm
      || c.title?.toLowerCase().includes(searchTerm.toLowerCase())
      || c.instructor?.toLowerCase().includes(searchTerm.toLowerCase())
      || c.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <>
      <Navbar />
      <div className="container-fluid px-4"
           style={{ paddingTop:80, background:'#f4f6fb', minHeight:'100vh' }}>

        {/* Header */}
        <div className="py-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h4 className="fw-bold mb-0">⚙️ Admin — Course Management</h4>
            <small className="text-muted">{courses.length} total courses</small>
          </div>
          <button className="btn btn-primary"
                  style={{ background:'linear-gradient(135deg,#1e3a5f,#2d6a9f)',border:'none',borderRadius:8 }}
                  onClick={() => { resetForm(); setShowForm(!showForm); }}>
            {showForm ? '✕ Close Form' : '+ Add New Course'}
          </button>
        </div>

        {/* Sliding form panel */}
        <div style={{
          maxHeight: showForm ? 800 : 0,
          overflow: 'hidden',
          transition: 'max-height 0.4s ease',
        }}>
          <div className="card border-0 shadow mb-4" style={{ borderRadius:14 }}>
            <div className="card-header py-3"
                 style={{ background:'linear-gradient(135deg,#1e3a5f,#2d6a9f)', borderRadius:'14px 14px 0 0' }}>
              <h6 className="text-white mb-0 fw-semibold">
                {editId ? '✏️ Edit Course #' + editId : '➕ Add New Course'}
              </h6>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3">

                  <div className="col-md-6">
                    <FormField label="Course Title" required error={formErrors.title}
                               hint="Give your course a clear, descriptive title">
                      <input type="text" className={'form-control ' + (formErrors.title ? 'is-invalid' : form.title ? 'is-valid' : '')}
                             name="title" value={form.title} onChange={handleChange}
                             placeholder="e.g. Spring Boot Mastery" style={{ borderRadius:8 }} />
                    </FormField>
                  </div>

                  <div className="col-md-6">
                    <FormField label="Category" required error={formErrors.category}>
                      <select className={'form-select ' + (formErrors.category ? 'is-invalid' : '')}
                              name="category" value={form.category} onChange={handleChange}
                              style={{ borderRadius:8 }}>
                        <option value="">-- Select Category --</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </FormField>
                  </div>

                  <div className="col-md-5">
                    <FormField label="Instructor Name" required error={formErrors.instructor}>
                      <input type="text"
                             className={'form-control ' + (formErrors.instructor ? 'is-invalid' : form.instructor ? 'is-valid' : '')}
                             name="instructor" value={form.instructor} onChange={handleChange}
                             placeholder="e.g. John Doe" style={{ borderRadius:8 }} />
                    </FormField>
                  </div>

                  <div className="col-md-4">
                    <FormField label="Duration" hint="e.g. 10 hours, 4 weeks">
                      <input type="text" className="form-control" name="duration"
                             value={form.duration} onChange={handleChange}
                             placeholder="e.g. 10 hours" style={{ borderRadius:8 }} />
                    </FormField>
                  </div>

                  <div className="col-md-3">
                    <FormField label="Status">
                      <select className="form-select" name="status"
                              value={form.status} onChange={handleChange}
                              style={{ borderRadius:8 }}>
                        <option value="ACTIVE">✅ Active</option>
                        <option value="INACTIVE">⏸ Inactive</option>
                      </select>
                    </FormField>
                  </div>

                  <div className="col-12">
                    <FormField label="Description">
                      <textarea className="form-control" name="description"
                                value={form.description} onChange={handleChange}
                                rows={3} placeholder="What will students learn?"
                                style={{ borderRadius:8 }} />
                      <div className="text-end">
                        <small className={'text-muted ' + (form.description.length > 450 ? 'text-danger' : '')}>
                          {form.description.length}/500
                        </small>
                      </div>
                    </FormField>
                  </div>

                  <div className="col-12 d-flex gap-2 flex-wrap">
                    <button type="submit" className="btn text-white px-4"
                            disabled={submitting}
                            style={{ background:'linear-gradient(135deg,#1e3a5f,#2d6a9f)',border:'none',borderRadius:8 }}>
                      {submitting
                        ? <><span className="spinner-border spinner-border-sm me-2"/>Saving...</>
                        : editId ? '✅ Update Course' : '💾 Save Course'}
                    </button>
                    <button type="button" className="btn btn-outline-secondary"
                            style={{ borderRadius:8 }} onClick={resetForm}>
                      Cancel
                    </button>
                  </div>

                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Table filters */}
        <div className="card border-0 shadow-sm mb-3 p-3" style={{ borderRadius:12 }}>
          <div className="row g-2 align-items-center">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0">
                  <i className="bi bi-search text-muted" />
                </span>
                <input type="text" className="form-control border-start-0"
                       placeholder="Search courses..."
                       value={searchTerm}
                       onChange={e => setSearchTerm(e.target.value)} />
                {searchTerm && (
                  <button className="btn btn-outline-secondary" onClick={() => setSearchTerm('')}>
                    <i className="bi bi-x" />
                  </button>
                )}
              </div>
            </div>
            <div className="col-auto ms-md-auto d-flex gap-2">
              {['ALL','ACTIVE','INACTIVE'].map(s => (
                <button key={s}
                        className={'btn btn-sm ' + (statusFilter === s ? 'btn-primary' : 'btn-outline-secondary')}
                        style={{ borderRadius:20, fontSize:'0.8rem' }}
                        onClick={() => setStatusFilter(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Courses Table */}
        <div className="card border-0 shadow-sm mb-4" style={{ borderRadius:14 }}>
          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" />
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0 align-middle">
                  <thead>
                    <tr className="table-light">
                      <th className="ps-3">ID</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Instructor</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th className="text-center pe-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayed.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-5 text-muted">
                          <div style={{ fontSize:'2.5rem' }}>📭</div>
                          <p className="mb-1 fw-semibold">No courses found</p>
                          <small>Try adjusting your search or filters.</small>
                        </td>
                      </tr>
                    ) : displayed.map(course => (
                      <tr key={course.id}>
                        <td className="ps-3 text-muted small">#{course.id}</td>
                        <td>
                          <div className="fw-semibold">{course.title}</div>
                          {course.description && (
                            <small className="text-muted">
                              {course.description.substring(0, 60)}{course.description.length > 60 ? '...' : ''}
                            </small>
                          )}
                        </td>
                        <td>
                          <span className="badge small" style={{ background:'#e8f0fe', color:'#1a5fb4' }}>
                            {course.category || '—'}
                          </span>
                        </td>
                        <td className="small">{course.instructor || '—'}</td>
                        <td className="small">{course.duration || '—'}</td>
                        <td>
                          <span className={'badge small ' + (course.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary')}>
                            {course.status}
                          </span>
                        </td>
                        <td className="text-center pe-3">
                          <button className="btn btn-sm btn-outline-primary me-1"
                                  style={{ borderRadius:6 }} title="Edit"
                                  onClick={() => handleEdit(course)}>
                            <i className="bi bi-pencil-fill" />
                          </button>
                          <button className="btn btn-sm btn-outline-danger"
                                  style={{ borderRadius:6 }} title="Delete"
                                  disabled={deletingId === course.id}
                                  onClick={() => handleDelete(course.id, course.title)}>
                            {deletingId === course.id
                              ? <span className="spinner-border spinner-border-sm" />
                              : <i className="bi bi-trash-fill" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {displayed.length > 0 && (
            <div className="card-footer bg-white text-muted small py-2 px-3">
              Showing {displayed.length} of {courses.length} courses
            </div>
          )}
        </div>

      </div>
    </>
  );
}