const Course = require("../models/Course");
const User = require("../models/User");

// Get all courses with optional search and filter options
async function listCourses(req, res, next) {
  try {
    // Get search and filter values from the URL query parameters
    const { search, department, semester, status } = req.query;

    // Create an empty filter object
    const filter = {};

    // Filter courses by department if a department is provided
    if (department) filter.department = department;

    // Filter courses by semester if a semester is provided
    if (semester) filter.semester = semester;

    // Filter courses by status if a status is provided
    if (status) filter.status = status;

    // Check whether the search field contains a value
    if (search && search.trim()) {
      // Create a case-insensitive regular expression for searching
      const regex = new RegExp(search.trim(), "i");

      // Search across multiple course-related fields
      filter.$or = [
        { courseCode: regex },
        { courseName: regex },
        { coordinatorName: regex },
        { department: regex },
        { semester: regex },
      ];
    }

    // Find courses matching the filters
    // Sort courses by course code in ascending order
    // lean() returns plain JavaScript objects instead of Mongoose documents
    const courses = await Course.find(filter)
      .sort({ courseCode: 1 })
      .lean();

    // Send the list of courses as a JSON response
    return res.json({ courses });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Get a single course using its MongoDB ID
async function getCourseById(req, res, next) {
  try {
    // Find the course using the ID provided in the URL
    const course = await Course.findById(req.params.id).lean();

    // Check whether the course exists
    if (!course) {
      // Return a 404 error if the course is not found
      return res.status(404).json({ message: "Course not found" });
    }

    // Return the requested course
    return res.json({ course });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Find and identify the course coordinator
async function resolveCoordinator(coordinatorId, coordinatorName) {

  // First, try to find the coordinator using their MongoDB ID
  if (coordinatorId) {
    const user = await User.findById(coordinatorId).lean();

    // If the user exists, return their ID and name
    if (user) {
      return {
        coordinatorId: user._id,
        coordinatorName: coordinatorName || user.name
      };
    }
  }

  // If no valid ID is found, search using the coordinator's name
  if (coordinatorName) {
    const matched = await User.findOne({
      // Match the name without considering uppercase or lowercase letters
      name: new RegExp(`^${coordinatorName.trim()}$`, "i"),

      // Only search for users with the Coordinator role
      role: "Coordinator",
    }).lean();

    // If a matching coordinator is found, return their details
    if (matched) {
      return {
        coordinatorId: matched._id,
        coordinatorName: matched.name
      };
    }
  }

  // If no matching user is found, return the provided name
  // and set the coordinator ID to null
  return {
    coordinatorId: null,
    coordinatorName: coordinatorName || ""
  };
}


// Create a new course
async function createCourse(req, res, next) {
  try {
    // Get course details from the request body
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

    // Validate required fields before creating the course
    if (!courseCode || !courseName || (!coordinatorName && !coordinatorId)) {
      // Return a 400 error if required details are missing
      return res.status(400).json({
        message: "Course code, course name, and coordinator are required",
      });
    }

    // Find the coordinator and get their correct ID and name
    const resolved = await resolveCoordinator(coordinatorId, coordinatorName);

    // Create and save the new course in the database
    const course = await Course.create({

      // Convert course code to uppercase and remove extra spaces
      courseCode: courseCode.toUpperCase().trim(),

      // Remove extra spaces from the course name
      courseName: courseName.trim(),

      // Store the resolved coordinator ID and name
      coordinatorId: resolved.coordinatorId,
      coordinatorName: resolved.coordinatorName,

      // Convert student count to a number (default is 0)
      studentCount: Number(studentCount) || 0,

      // Set default department if no department is provided
      department: department || "Computer Engineering",

      // Set default semester if no semester is provided
      semester: semester || "2024/25 Semester 1",

      // Set default credits to 3 if no value is provided
      credits: Number(credits) || 3,

      // Set default course status to Active
      status: status || "Active",
    });

    // Return the created course with HTTP status 201 (Created)
    return res.status(201).json({ course });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Update an existing course using its MongoDB ID
async function updateCourse(req, res, next) {
  try {
    // Find the existing course using the ID from the URL
    const course = await Course.findById(req.params.id);

    // Check whether the course exists
    if (!course) {
      // Return a 404 error if the course is not found
      return res.status(404).json({ message: "Course not found" });
    }

    // Get updated course details from the request body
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

    // Update course code only if a new value is provided
    if (courseCode !== undefined) {
      course.courseCode = courseCode.toUpperCase().trim();
    }

    // Update course name only if a new value is provided
    if (courseName !== undefined) {
      course.courseName = courseName.trim();
    }

    // Update coordinator details if an ID or name is provided
    if (coordinatorId !== undefined || coordinatorName !== undefined) {

      // Resolve the coordinator using the new details
      // If a new value is not provided, use the existing value
      const resolved = await resolveCoordinator(
        coordinatorId ?? course.coordinatorId,
        coordinatorName ?? course.coordinatorName
      );

      // Update coordinator ID and name
      course.coordinatorId = resolved.coordinatorId;
      course.coordinatorName = resolved.coordinatorName;
    }

    // Update student count if a new value is provided
    if (studentCount !== undefined) {
      course.studentCount = Number(studentCount);
    }

    // Update department if a new value is provided
    if (department !== undefined) {
      course.department = department;
    }

    // Update semester if a new value is provided
    if (semester !== undefined) {
      course.semester = semester;
    }

    // Update course credits if a new value is provided
    if (credits !== undefined) {
      course.credits = Number(credits);
    }

    // Update course status if a new value is provided
    if (status !== undefined) {
      course.status = status;
    }

    // Save all updated course details in the database
    await course.save();

    // Return the updated course
    return res.json({ course });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Delete a course using its MongoDB ID
async function deleteCourse(req, res, next) {
  try {
    // Find the course by ID and delete it from the database
    // lean() returns the deleted document as a plain object
    const deleted = await Course.findByIdAndDelete(req.params.id).lean();

    // Check whether a course was deleted
    if (!deleted) {
      // Return a 404 error if the course does not exist
      return res.status(404).json({ message: "Course not found" });
    }

    // Return a success message and the deleted course ID
    return res.json({
      message: "Course deleted successfully",
      id: req.params.id
    });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Export all controller functions
// These functions can be used in the course routes
module.exports = {
  listCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};