import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "./CourseManagement.css";
import "../../styles/admin/admin-modals.css";

/*
  Admin - Course Management Page
  ----------------------------
  Manage courses and assignments
*/

const EMPTY_COURSE = {
  courseCode: "",
  courseName: "",
  coordinatorName: "",
  studentCount: 0,
  department: "Computer Engineering",
  semester: "2024/25 Semester 1",
  credits: 3,
  status: "Active",
};

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [saving, setSaving] = useState(false);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/admin/courses");
      setCourses(data.courses || []);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const openAddModal = () => {
    setEditingCourse(null);
    setForm(EMPTY_COURSE);
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setForm({
      courseCode: course.courseCode || "",
      courseName: course.courseName || "",
      coordinatorName: course.coordinatorName || "",
      studentCount: course.studentCount ?? 0,
      department: course.department || "Computer Engineering",
      semester: course.semester || "2024/25 Semester 1",
      credits: course.credits ?? 3,
      status: course.status || "Active",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...form,
        studentCount: Number(form.studentCount) || 0,
        credits: Number(form.credits) || 3,
      };

      if (editingCourse) {
        const res = await apiRequest(`/admin/courses/${editingCourse._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setCourses((prev) =>
          prev.map((c) => (c._id === editingCourse._id ? res.course : c))
        );
        setFeedback({
          type: "success",
          message: `Updated ${res.course.courseCode}`,
        });
      } else {
        const res = await apiRequest("/admin/courses", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setCourses((prev) => [...prev, res.course]);
        setFeedback({
          type: "success",
          message: `Added ${res.course.courseCode}`,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course) => {
    if (
      !window.confirm(
        `Delete course ${course.courseCode} (${course.courseName})?`
      )
    ) {
      return;
    }
    setFeedback(null);
    try {
      await apiRequest(`/admin/courses/${course._id}`, { method: "DELETE" });
      setCourses((prev) => prev.filter((c) => c._id !== course._id));
      setFeedback({
        type: "success",
        message: `Deleted ${course.courseCode}`,
      });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  return (
    <div className="courses-container">
      {/* ===== PAGE HEADER ===== */}
      <div className="courses-header">
        <div>
          <h1>Course Management</h1>
          <p>Manage courses and assignments</p>
        </div>

        <button
          type="button"
          className="add-course-btn"
          onClick={openAddModal}
        >
          <img
            src="https://img.icons8.com/?size=22&id=3220&format=png&color=FFFFFF"
            alt="Add"
            className="btn-icon"
          />
          Add Course
        </button>
      </div>

      {feedback && (
        <div className={`admin-feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* ===== Courses TABLE CARD ===== */}
      <div className="courses-card">
        <h3>Active Courses</h3>
        <p className="card-subtitle">
          All courses currently running in the system
        </p>

        {loading ? (
          <p>Loading courses...</p>
        ) : (
          <table className="courses-table">
            <thead>
              <tr>
                <th>Course Code</th>
                <th>Course Name</th>
                <th>Coordinator</th>
                <th>Students</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {courses.length === 0 ? (
                <tr>
                  <td colSpan={7}>No courses found.</td>
                </tr>
              ) : (
                courses.map((course) => (
                  <tr key={course._id}>
                    <td>{course.courseCode}</td>
                    <td>{course.courseName}</td>
                    <td>{course.coordinatorName}</td>
                    <td>{course.studentCount}</td>
                    <td>{course.department}</td>
                    <td>{course.semester}</td>
                    <td className="action-icons">
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Edit course"
                        onClick={() => openEditModal(course)}
                      >
                        <img
                          src="https://img.icons8.com/?size=22&id=15042&format=png&color=1A1A1A"
                          alt="Edit"
                          className="table-icon"
                        />
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Delete course"
                        onClick={() => handleDelete(course)}
                      >
                        <img
                          src="https://img.icons8.com/?size=22&id=G3ke6AwujrRv&format=png&color=1A1A1A"
                          alt="Delete"
                          className="table-icon"
                        />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setModalOpen(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editingCourse ? "Edit Course" : "Add Course"}</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="admin-form-grid">
              <div className="admin-form-group">
                <label>Course Code</label>
                <input
                  type="text"
                  value={form.courseCode}
                  onChange={(e) =>
                    setForm({ ...form, courseCode: e.target.value })
                  }
                  placeholder="e.g. EEY4189"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Course Name</label>
                <input
                  type="text"
                  value={form.courseName}
                  onChange={(e) =>
                    setForm({ ...form, courseName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Coordinator</label>
                <input
                  type="text"
                  value={form.coordinatorName}
                  onChange={(e) =>
                    setForm({ ...form, coordinatorName: e.target.value })
                  }
                  placeholder="e.g. Dr. Sarah Alwis"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Enrolled Students</label>
                <input
                  type="number"
                  min={0}
                  value={form.studentCount}
                  onChange={(e) =>
                    setForm({ ...form, studentCount: e.target.value })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Department</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) =>
                    setForm({ ...form, department: e.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Semester</label>
                <input
                  type="text"
                  value={form.semester}
                  onChange={(e) =>
                    setForm({ ...form, semester: e.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Credits</label>
                <input
                  type="number"
                  min={1}
                  value={form.credits}
                  onChange={(e) =>
                    setForm({ ...form, credits: e.target.value })
                  }
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCourse
                    ? "Update Course"
                    : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
