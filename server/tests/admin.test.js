const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret";

const { createApp } = require("../src/app");
const { seedIfEmpty } = require("../src/utils/seedData");

let mongod;
let app;
let adminToken;
let coordinatorToken;

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedIfEmpty();
  app = createApp();
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

test("GET /api/health returns ok", async () => {
  const res = await request(app).get("/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
});

test("Auth: login, me, role check, and logout revocation", async () => {
  const badLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@uniedtrack.com", password: "wrong" });
  assert.equal(badLogin.status, 401);

  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@uniedtrack.com", password: "Admin@123" });
  assert.equal(adminLogin.status, 200);
  assert.ok(adminLogin.body.token);
  assert.equal(adminLogin.body.user.role, "Admin");
  adminToken = adminLogin.body.token;

  const coordLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "R.Peris@ousl.lk", password: "User@123" });
  assert.equal(coordLogin.status, 200);
  coordinatorToken = coordLogin.body.token;

  const meRes = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.email, "admin@uniedtrack.com");

  // Unauthenticated access rejected
  const unauthRes = await request(app).get("/api/admin/overview/stats");
  assert.equal(unauthRes.status, 401);

  // Non-admin access rejected
  const forbiddenRes = await request(app)
    .get("/api/admin/overview/stats")
    .set("Authorization", `Bearer ${coordinatorToken}`);
  assert.equal(forbiddenRes.status, 403);

  // Logout revokes coordinator token
  const logoutRes = await request(app)
    .post("/api/auth/logout")
    .set("Authorization", `Bearer ${coordinatorToken}`);
  assert.equal(logoutRes.status, 200);

  const afterLogoutMe = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${coordinatorToken}`);
  assert.equal(afterLogoutMe.status, 401);
});

test("Overview stats, GPA recalculation, analytics, reports, and search", async () => {
  const statsRes = await request(app)
    .get("/api/admin/overview/stats")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(statsRes.status, 200);
  assert.ok(statsRes.body.stats.totalUsers.count >= 11);
  assert.equal(statsRes.body.stats.activeCourses.count, 4);

  const gpaRes = await request(app)
    .get("/api/admin/gpa")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(gpaRes.status, 200);
  assert.ok(gpaRes.body.gpas.length >= 6);

  // Update a grade and recalculate
  const gradeRes = await request(app)
    .put("/api/admin/gpa/s2201/grades")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ courseCode: "EEI4641", score: 95, credits: 3 });
  assert.equal(gradeRes.status, 200);
  assert.equal(gradeRes.body.grade.grade, "A");

  const recalcRes = await request(app)
    .post("/api/admin/gpa/s2201/recalculate")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(recalcRes.status, 200);
  assert.ok(recalcRes.body.gpaRecord.gpa >= 3.9);

  const analyticsRes = await request(app)
    .get("/api/admin/analytics")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(analyticsRes.status, 200);
  assert.equal(analyticsRes.body.gradeDistribution.length, 5);
  assert.equal(analyticsRes.body.gpaDistribution.length, 4);

  const jsonReport = await request(app)
    .get("/api/admin/reports/deans-list")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(jsonReport.status, 200);
  assert.equal(jsonReport.body.type, "deans-list");
  assert.ok(jsonReport.body.rows.length > 0);

  const csvReport = await request(app)
    .get("/api/admin/reports/gpa-summary?format=csv")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(csvReport.status, 200);
  assert.match(csvReport.headers["content-type"], /text\/csv/);
  assert.match(csvReport.text, /Student ID,Student Name/);

  const searchRes = await request(app)
    .get("/api/admin/search?q=EEY4189")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.courses.length, 1);
});

test("Notifications CRUD and mark-as-read", async () => {
  const createRes = await request(app)
    .post("/api/admin/notifications")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      title: "Test Alert",
      message: "Integration test notification",
      severity: "medium",
    });
  assert.equal(createRes.status, 201);
  const id = createRes.body.notification._id;

  const readRes = await request(app)
    .patch(`/api/admin/notifications/${id}/read`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ isRead: true });
  assert.equal(readRes.status, 200);
  assert.equal(readRes.body.notification.isRead, true);

  const delRes = await request(app)
    .delete(`/api/admin/notifications/${id}`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(delRes.status, 200);
});

test("User Management CRUD", async () => {
  const createRes = await request(app)
    .post("/api/admin/users")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      name: "K. Fernando",
      email: "k.fernando@ousl.lk",
      role: "Student",
      department: "Computer Engineering",
      status: "Active",
      studentId: "s2299",
    });
  assert.equal(createRes.status, 201);
  const userId = createRes.body.user._id;
  assert.equal(createRes.body.user.passwordHash, undefined);

  const updateRes = await request(app)
    .put(`/api/admin/users/${userId}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ status: "Inactive" });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.user.status, "Inactive");

  const delRes = await request(app)
    .delete(`/api/admin/users/${userId}`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(delRes.status, 200);
});

test("Course Management CRUD", async () => {
  const createRes = await request(app)
    .post("/api/admin/courses")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      courseCode: "EEX4465",
      courseName: "Operating Systems",
      coordinatorName: "Dr. Sarah Alwis",
      studentCount: 60,
      department: "Computer Engineering",
      semester: "2024/25 Semester 2",
      credits: 3,
    });
  assert.equal(createRes.status, 201);
  const courseId = createRes.body.course._id;

  const updateRes = await request(app)
    .put(`/api/admin/courses/${courseId}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ studentCount: 64 });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.course.studentCount, 64);

  const delRes = await request(app)
    .delete(`/api/admin/courses/${courseId}`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(delRes.status, 200);
});

test("Help guides, Support tickets, and System settings", async () => {
  const guidesRes = await request(app)
    .get("/api/admin/help/guides")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(guidesRes.status, 200);
  assert.ok(guidesRes.body.guides.length >= 2);

  const guideRes = await request(app)
    .get("/api/admin/help/guides/user-management-guide")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(guideRes.status, 200);
  assert.equal(guideRes.body.guide.title, "User Management Guide");

  const ticketRes = await request(app)
    .post("/api/admin/support-tickets")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      subject: "Need report export assistance",
      category: "GPA & Grades",
      priority: "High",
      description: "Testing support ticket submission",
    });
  assert.equal(ticketRes.status, 201);
  const ticketId = ticketRes.body.ticket._id;

  const patchTicket = await request(app)
    .patch(`/api/admin/support-tickets/${ticketId}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ status: "Resolved", resolutionNote: "Fixed" });
  assert.equal(patchTicket.status, 200);
  assert.equal(patchTicket.body.ticket.status, "Resolved");

  const getSettings = await request(app)
    .get("/api/admin/settings")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(getSettings.status, 200);
  assert.equal(getSettings.body.settings.systemName, "UniEdTrack");

  const putSettings = await request(app)
    .put("/api/admin/settings")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      systemName: "UniEdTrack Pro",
      adminEmail: "admin@uniedtrack.com",
      passwordExpiryDays: 60,
      twoFactorEnabled: true,
    });
  assert.equal(putSettings.status, 200);
  assert.equal(putSettings.body.settings.systemName, "UniEdTrack Pro");
  assert.equal(putSettings.body.settings.passwordExpiryDays, 60);
  assert.equal(putSettings.body.settings.twoFactorEnabled, true);
});
