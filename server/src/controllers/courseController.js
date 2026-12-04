const Course = require("../models/Course");
const User = require("../models/User");

async function listCourses(req, res, next) {
  try {
    const { search, department, semester, status } = req.query;
    const filter = {};
    if (department) filter.department = department;
    if (semester) filter.semester = semester;
    if (status) filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { courseCode: regex },
        { courseName: regex },
        { coordinatorName: regex },
        { department: regex },
        { semester: regex },
      ];
    }

    const courses = await Course.find(filter).sort({ courseCode: 1 }).lean();
    return res.json({ courses });
  } catch (err) {
    return next(err);
  }
}

async function getCourseById(req, res, next) {
  try {
    const course = await Course.findById(req.params.id).lean();
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    return res.json({ course });
  } catch (err) {
    return next(err);
  }
}

async function resolveCoordinator(coordinatorId, coordinatorName) {
  if (coordinatorId) {
    const user = await User.findById(coordinatorId).lean();
    if (user) {
      return { coordinatorId: user._id, coordinatorName: coordinatorName || user.name };
    }
  }
  if (coordinatorName) {
    const matched = await User.findOne({
      name: new RegExp(`^${coordinatorName.trim()}$`, "i"),
      role: "Coordinator",
    }).lean();
    if (matched) {
      return { coordinatorId: matched._id, coordinatorName: matched.name };
    }
  }
  return { coordinatorId: null, coordinatorName: coordinatorName || "" };
}

async function createCourse(req, res, next) {
  try {
    const {
      courseCode,
      courseName,
      coordinatorId,
      coordinatorName,
      studentCount,
      department,
      semester,
      credits,
      status,
    } = req.body;

    if (!courseCode || !courseName || (!coordinatorName && !coordinatorId)) {
      return res.status(400).json({
        message: "Course code, course name, and coordinator are required",
      });
    }

    const resolved = await resolveCoordinator(coordinatorId, coordinatorName);

    const course = await Course.create({
      courseCode: courseCode.toUpperCase().trim(),
      courseName: courseName.trim(),
      coordinatorId: resolved.coordinatorId,
      coordinatorName: resolved.coordinatorName,
      studentCount: Number(studentCount) || 0,
      department: department || "Computer Engineering",
      semester: semester || "2024/25 Semester 1",
      credits: Number(credits) || 3,
      status: status || "Active",
    });

    return res.status(201).json({ course });
  } catch (err) {
    return next(err);
  }
}

async function updateCourse(req, res, next) {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const {
      courseCode,
      courseName,
      coordinatorId,
      coordinatorName,
      studentCount,
      department,
      semester,
      credits,
      status,
    } = req.body;

    if (courseCode !== undefined) course.courseCode = courseCode.toUpperCase().trim();
    if (courseName !== undefined) course.courseName = courseName.trim();
    if (coordinatorId !== undefined || coordinatorName !== undefined) {
      const resolved = await resolveCoordinator(
        coordinatorId ?? course.coordinatorId,
        coordinatorName ?? course.coordinatorName
      );
      course.coordinatorId = resolved.coordinatorId;
      course.coordinatorName = resolved.coordinatorName;
    }
    if (studentCount !== undefined) course.studentCount = Number(studentCount);
    if (department !== undefined) course.department = department;
    if (semester !== undefined) course.semester = semester;
    if (credits !== undefined) course.credits = Number(credits);
    if (status !== undefined) course.status = status;

    await course.save();
    return res.json({ course });
  } catch (err) {
    return next(err);
  }
}

async function deleteCourse(req, res, next) {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ message: "Course not found" });
    }
    return res.json({ message: "Course deleted successfully", id: req.params.id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
