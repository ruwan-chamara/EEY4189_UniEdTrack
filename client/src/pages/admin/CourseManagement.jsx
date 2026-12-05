import { useState } from "react";
import "./CourseManagement.css";
import "../../styles/admin/admin-modals.css";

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

const INITIAL_COURSES = [
  {
    _id: "c1",
    courseCode: "EEY4189",
    courseName: "Software Design",
    coordinatorName: "Dr. Sarah Alwis",
    studentCount: 45,
    department: "Computer Engineering",
    semester: "2024/25 Semester 1",
    credits: 3,
    status: "Active",
  },
  {
    _id: "c2",
    courseCode: "EEI4641",
    courseName: "Database Systems",
    coordinatorName: "Dr. Sarah Alwis",
    studentCount: 38,
    department: "Computer Engineering",
    semester: "2024/25 Semester 1",
    credits: 3,
    status: "Active",
  },
  {
    _id: "c3",
    courseCode: "MHZ4269",
    courseName: "Calculus II",
    coordinatorName: "Dr.R.H.Perera",
    studentCount: 52,
    department: "Computer Engineering",
    semester: "2024/25 Semester 1",
    credits: 3,
    status: "Active",
  },
  {
    _id: "c4",
    courseCode: "EEX3265",
    courseName: "Computer Networks",
    coordinatorName: "Dr.R.H.Perera",
    studentCount: 38,
    department: "Computer Engineering",
    semester: "2024/25 Semester 1",
    credits: 3,
    status: "Active",
  },
];

const CourseManagement = ({ searchQuery = "" }) => {
  const [courses, setCourses] = useState(INITIAL_COURSES);
  const [feedback, setFeedback] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [saving, setSaving] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => {
    if (!normalizedQuery) return true;
    return (
      course.courseCode.toLowerCase().includes(normalizedQuery) ||
      course.courseName.toLowerCase().includes(normalizedQuery) ||
      course.coordinatorName.toLowerCase().includes(normalizedQuery) ||
      course.department.toLowerCase().includes(normalizedQuery) ||
      course.semester.toLowerCase().includes(normalizedQuery)
    );
  });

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

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      ...form,
      courseCode: form.courseCode.trim(),
      courseName: form.courseName.trim(),
      coordinatorName: form.coordinatorName.trim(),
      studentCount: Number(form.studentCount) || 0,
      credits: Number(form.credits) || 3,
    };

    if (editingCourse) {
      const updatedCourse = { ...editingCourse, ...payload };
      setCourses((prev) =>
        prev.map((c) => (c._id === editingCourse._id ? updatedCourse : c))
      );
      setFeedback({
        type: "success",
        message: `Updated ${updatedCourse.courseCode}`,
      });
    } else {
      const newCourse = {
        ...payload,
        _id: `course-${Date.now()}`,
      };
      setCourses((prev) => [...prev, newCourse]);
      setFeedback({
        type: "success",
        message: `Added ${newCourse.courseCode}`,
      });
    }

    setSaving(false);
    setModalOpen(false);
  };

  const handleDelete = (course) => {
    if (
      !window.confirm(
        `Delete course ${course.courseCode} (${course.courseName})?`
      )
    ) {
      return;
    }

    setFeedback(null);
    setCourses((prev) => prev.filter((c) => c._id !== course._id));
    setFeedback({
      type: "success",
      message: `Deleted ${course.courseCode}`,
    });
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
          <span className="add-plus">+</span>
          Add Course
        </button>
      </div>

      {feedback && (
        <div className={`admin-feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* ===== COURSES TABLE CARD ===== */}
      <div className="courses-card">
        <h3>Active Courses</h3>
        <p className="card-subtitle">
          All courses currently running in the system
        </p>

        <div className="courses-table-wrapper">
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
              {filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    {normalizedQuery
                      ? `No courses match "${searchQuery}".`
                      : "No courses found."}
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => (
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
                        aria-label={`Edit ${course.courseCode}`}
                        onClick={() => openEditModal(course)}
                      >
                        <svg
                          className="table-action-svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Delete course"
                        aria-label={`Delete ${course.courseCode}`}
                        onClick={() => handleDelete(course)}
                      >
                        <svg
                          className="table-action-svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== ADD / EDIT COURSE MODAL ===== */}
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
                  placeholder="e.g. Software Design"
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