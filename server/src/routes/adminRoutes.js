const express = require("express");
const { authenticate, requireAdmin } = require("../middleware/auth");

const {
  getOverviewStats,
  listStudentGpas,
  recalculateStudentGpa,
  recalculateAllGpas,
  upsertStudentGrade,
  getAnalytics,
  generateReport,
  globalSearch,
} = require("../controllers/overviewController");

const {
  listNotifications,
  createNotification,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

const {
  listCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");

const {
  listGuides,
  getGuideBySlug,
  listSupportTickets,
  createSupportTicket,
  updateSupportTicket,
} = require("../controllers/helpController");

const {
  getSettings,
  updateSettings,
} = require("../controllers/settingsController");

const router = express.Router();

// Protect all admin endpoints
router.use(authenticate, requireAdmin);

// Global header search
router.get("/search", globalSearch);

// System Overview: Stats, GPA, Analytics, Reports
router.get("/overview/stats", getOverviewStats);
router.get("/gpa", listStudentGpas);
router.post("/gpa/recalculate-all", recalculateAllGpas);
router.post("/gpa/:studentId/recalculate", recalculateStudentGpa);
router.put("/gpa/:studentId/grades", upsertStudentGrade);
router.get("/analytics", getAnalytics);
router.get("/reports/:type", generateReport);

// Notifications
router.get("/notifications", listNotifications);
router.post("/notifications", createNotification);
router.patch("/notifications/read-all", markAllNotificationsRead);
router.patch("/notifications/:id/read", markNotificationRead);
router.delete("/notifications/:id", deleteNotification);

// User Management
router.get("/users", listUsers);
router.get("/users/:id", getUserById);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Course Management
router.get("/courses", listCourses);
router.get("/courses/:id", getCourseById);
router.post("/courses", createCourse);
router.put("/courses/:id", updateCourse);
router.delete("/courses/:id", deleteCourse);

// Help & Issues
router.get("/help/guides", listGuides);
router.get("/help/guides/:slug", getGuideBySlug);
router.get("/support-tickets", listSupportTickets);
router.post("/support-tickets", createSupportTicket);
router.patch("/support-tickets/:id", updateSupportTicket);

// System Settings
router.get("/settings", getSettings);
router.put("/settings", updateSettings);

module.exports = router;
