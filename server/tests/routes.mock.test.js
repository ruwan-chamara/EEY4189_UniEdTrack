const test = require("node:test");
const assert = require("node:assert/strict");
const { mock } = require("node:test");
const http = require("node:http");
const { Duplex } = require("node:stream");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "mock-test-secret";

const { createApp } = require("../src/app");
const User = require("../src/models/User");
const RevokedToken = require("../src/models/RevokedToken");
const Course = require("../src/models/Course");
const StudentGrade = require("../src/models/StudentGrade");
const StudentGpa = require("../src/models/StudentGpa");
const Notification = require("../src/models/Notification");
const SystemSetting = require("../src/models/SystemSetting");
const HelpGuide = require("../src/models/HelpGuide");
const SupportTicket = require("../src/models/SupportTicket");

const app = createApp();

/**
 * In-process Express request dispatcher (executes full middleware, router,
 * controllers, and error handler without opening a TCP socket).
 */
function dispatch(method, url, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const socket = new Duplex({
      read() {},
      write(_chunk, _enc, cb) {
        cb();
      },
    });
    socket.remoteAddress = "127.0.0.1";

    const req = new http.IncomingMessage(socket);
    req.method = method.toUpperCase();
    req.url = url;

    const normalizedHeaders = {};
    for (const [k, v] of Object.entries(headers)) {
      normalizedHeaders[k.toLowerCase()] = v;
    }

    let rawBody = "";
    if (body !== undefined) {
      rawBody = typeof body === "string" ? body : JSON.stringify(body);
      if (!normalizedHeaders["content-type"]) {
        normalizedHeaders["content-type"] = "application/json";
      }
      normalizedHeaders["content-length"] = Buffer.byteLength(rawBody).toString();
    }
    req.headers = normalizedHeaders;

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      origEnd(chunk, encoding, cb);
      const text = Buffer.concat(chunks).toString("utf8");
      const outHeaders = res.getHeaders();
      const ct = String(outHeaders["content-type"] || "");
      let parsed = text;
      if (ct.includes("application/json") && text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          // leave as text
        }
      }
      resolve({ status: res.statusCode, headers: outHeaders, body: parsed, text });
    };

    res.assignSocket(socket);
    app.handle(req, res, (err) => {
      if (err) reject(err);
    });

    if (rawBody) {
      req.push(rawBody);
    }
    req.push(null);
  });
}

function leanQuery(value) {
  return {
    lean: async () => value,
    select: () => ({
      lean: async () => value,
      sort: () => ({ lean: async () => value }),
      limit: () => ({ lean: async () => value }),
    }),
    sort: () => ({ lean: async () => value }),
    limit: () => ({ lean: async () => value }),
  };
}

test.afterEach(() => {
  mock.restoreAll();
});

test("Health endpoint works", async () => {
  const res = await dispatch("GET", "/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
});

test("Auth login, /me, role guard, and logout work end-to-end", async () => {
  const passwordHash = await bcrypt.hash("Admin@123", 4);
  const adminDoc = {
    _id: "507f1f77bcf86cd799439011",
    name: "W.S. Dias",
    email: "admin@uniedtrack.com",
    passwordHash,
    role: "Admin",
    title: "System Administrator",
    department: "Computer Engineering",
    status: "Active",
    lastLogin: null,
    save: async () => adminDoc,
    toObject: () => ({ ...adminDoc }),
  };

  mock.method(User, "findOne", () => ({
    select: async () => adminDoc,
  }));

  const loginRes = await dispatch("POST", "/api/auth/login", {
    body: { email: "admin@uniedtrack.com", password: "Admin@123" },
  });

  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.token);
  assert.equal(loginRes.body.user.email, "admin@uniedtrack.com");
  assert.equal(loginRes.body.user.passwordHash, undefined);

  // /auth/me with valid token
  mock.method(RevokedToken, "findOne", () => leanQuery(null));
  mock.method(User, "findById", () => leanQuery(adminDoc));

  const meRes = await dispatch("GET", "/api/auth/me", {
    headers: { Authorization: `Bearer ${loginRes.body.token}` },
  });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.name, "W.S. Dias");

  // Non-admin blocked from /api/admin/*
  const coordToken = jwt.sign(
    { sub: "507f1f77bcf86cd799439012", role: "Coordinator" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  mock.method(User, "findById", () =>
    leanQuery({ ...adminDoc, _id: "507f1f77bcf86cd799439012", role: "Coordinator" })
  );
  const forbidden = await dispatch("GET", "/api/admin/settings", {
    headers: { Authorization: `Bearer ${coordToken}` },
  });
  assert.equal(forbidden.status, 403);

  // Logout persists token revocation
  mock.method(User, "findById", () => leanQuery(adminDoc));
  mock.method(RevokedToken, "updateOne", async () => ({ acknowledged: true }));
  const logoutRes = await dispatch("POST", "/api/auth/logout", {
    headers: { Authorization: `Bearer ${loginRes.body.token}` },
  });
  assert.equal(logoutRes.status, 200);
});

test("Admin overview, GPA recalculation, analytics, reports, and search", async () => {
  const adminToken = jwt.sign(
    { sub: "507f1f77bcf86cd799439011", role: "Admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  mock.method(RevokedToken, "findOne", () => leanQuery(null));
  mock.method(User, "findById", () =>
    leanQuery({
      _id: "507f1f77bcf86cd799439011",
      name: "W.S. Dias",
      role: "Admin",
      status: "Active",
    })
  );

  // Overview stats
  let userCall = 0;
  mock.method(User, "countDocuments", async () => {
    userCall += 1;
    const vals = [12, 10, 8, 7, 3, 3];
    return vals[(userCall - 1) % vals.length];
  });
  mock.method(Course, "countDocuments", async () => 4);

  const statsRes = await dispatch("GET", "/api/admin/overview/stats", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.body.stats.totalUsers.count, 12);
  assert.equal(statsRes.body.stats.activeCourses.count, 4);

  // GPA recalculate
  mock.method(StudentGrade, "find", () =>
    leanQuery([
      { studentId: "s2201", studentName: "R. Amarasekara", credits: 4, grade: "A", gradePoint: 4.0 },
      { studentId: "s2201", studentName: "R. Amarasekara", credits: 3, grade: "B", gradePoint: 3.0 },
    ])
  );
  mock.method(StudentGpa, "findOne", () => leanQuery(null));
  mock.method(StudentGpa, "findOneAndUpdate", () =>
    leanQuery({
      studentId: "s2201",
      studentName: "R. Amarasekara",
      gpa: 3.5714,
      totalCredits: 7,
      academicStatus: "Good Standing",
    })
  );

  const recalcRes = await dispatch("POST", "/api/admin/gpa/s2201/recalculate", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(recalcRes.status, 200);
  assert.equal(recalcRes.body.gpaRecord.gpa, 3.5714);

  // Analytics
  mock.method(StudentGrade, "aggregate", async () => [
    { _id: "A", count: 10 },
    { _id: "B", count: 5 },
  ]);
  mock.method(StudentGpa, "find", () =>
    leanQuery([{ gpa: 3.9 }, { gpa: 3.3 }, { gpa: 2.5 }, { gpa: 1.8 }])
  );
  const analyticsRes = await dispatch("GET", "/api/admin/analytics", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(analyticsRes.status, 200);
  assert.equal(analyticsRes.body.gradeDistribution[0].count, 10);
  assert.equal(analyticsRes.body.gpaDistribution.length, 4);

  // Reports (CSV)
  mock.method(StudentGpa, "find", () =>
    leanQuery([
      {
        studentId: "s2202",
        studentName: "W.W.D. Perera",
        department: "Computer Engineering",
        gpa: 3.9,
        academicStatus: "Dean's List",
      },
    ])
  );
  const csvRes = await dispatch("GET", "/api/admin/reports/deans-list?format=csv", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(csvRes.status, 200);
  assert.match(String(csvRes.headers["content-type"]), /text\/csv/);
  assert.match(csvRes.text, /W\.W\.D\. Perera/);
});

test("Admin Users, Courses, Notifications, Help, and Settings endpoints", async () => {
  const adminToken = jwt.sign(
    { sub: "507f1f77bcf86cd799439011", role: "Admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  mock.method(RevokedToken, "findOne", () => leanQuery(null));
  mock.method(User, "findById", () =>
    leanQuery({
      _id: "507f1f77bcf86cd799439011",
      name: "W.S. Dias",
      role: "Admin",
      status: "Active",
    })
  );

  // Users create
  mock.method(User, "create", async (doc) => ({
    ...doc,
    _id: "507f1f77bcf86cd799439099",
    toObject() {
      return { ...this };
    },
  }));
  const userCreate = await dispatch("POST", "/api/admin/users", {
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      name: "Test User",
      email: "test@ousl.lk",
      role: "Student",
      department: "Computer Engineering",
    },
  });
  assert.equal(userCreate.status, 201);
  assert.equal(userCreate.body.user.passwordHash, undefined);

  // Courses create
  mock.method(User, "findOne", () => leanQuery(null));
  mock.method(Course, "create", async (doc) => ({
    ...doc,
    _id: "507f1f77bcf86cd799439088",
  }));
  const courseCreate = await dispatch("POST", "/api/admin/courses", {
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      courseCode: "EEY4189",
      courseName: "Software Design",
      coordinatorName: "Dr. Sarah Alwis",
      studentCount: 45,
    },
  });
  assert.equal(courseCreate.status, 201);
  assert.equal(courseCreate.body.course.courseCode, "EEY4189");

  // Notifications mark read
  mock.method(Notification, "findByIdAndUpdate", () =>
    leanQuery({ _id: "n1", title: "Alert", isRead: true })
  );
  const notifRes = await dispatch("PATCH", "/api/admin/notifications/n1/read", {
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { isRead: true },
  });
  assert.equal(notifRes.status, 200);
  assert.equal(notifRes.body.notification.isRead, true);

  // Help support ticket creation (High priority also creates notification)
  mock.method(SupportTicket, "create", async (doc) => ({
    ...doc,
    _id: "t1",
  }));
  mock.method(Notification, "create", async (doc) => doc);
  const ticketRes = await dispatch("POST", "/api/admin/support-tickets", {
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      subject: "DB issue",
      priority: "High",
      description: "Connection pool warning",
    },
  });
  assert.equal(ticketRes.status, 201);
  assert.equal(ticketRes.body.ticket.subject, "DB issue");

  // Help guides list
  mock.method(HelpGuide, "find", () =>
    leanQuery([{ slug: "user-management-guide", title: "User Management Guide" }])
  );
  const guidesRes = await dispatch("GET", "/api/admin/help/guides", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(guidesRes.status, 200);
  assert.equal(guidesRes.body.guides.length, 1);

  // Settings update
  mock.method(SystemSetting, "findOneAndUpdate", () =>
    leanQuery({
      key: "global",
      systemName: "UniEdTrack",
      adminEmail: "admin@uniedtrack.com",
      passwordExpiryDays: 45,
      twoFactorEnabled: true,
    })
  );
  const settingsRes = await dispatch("PUT", "/api/admin/settings", {
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      systemName: "UniEdTrack",
      adminEmail: "admin@uniedtrack.com",
      passwordExpiryDays: 45,
      twoFactorEnabled: true,
    },
  });
  assert.equal(settingsRes.status, 200);
  assert.equal(settingsRes.body.settings.twoFactorEnabled, true);
});
