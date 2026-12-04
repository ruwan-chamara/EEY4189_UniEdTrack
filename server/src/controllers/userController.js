const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { sanitizeUser } = require("./authController");

async function listUsers(req, res, next) {
  try {
    const { search, role, status } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { name: regex },
        { email: regex },
        { department: regex },
        { role: regex },
      ];
    }

    const users = await User.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select("-passwordHash").lean();
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { name, email, password, role, title, department, status, studentId } =
      req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const rawPassword = password && password.trim() ? password : "User@123";
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role: role || "Student",
      title: title || "",
      department: department || "Computer Engineering",
      status: status || "Active",
      studentId: studentId || undefined,
    });

    return res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const { name, email, password, role, title, department, status, studentId } =
      req.body;
    const user = await User.findById(req.params.id).select("+passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email.toLowerCase().trim();
    if (role !== undefined) user.role = role;
    if (title !== undefined) user.title = title;
    if (department !== undefined) user.department = department;
    if (status !== undefined) user.status = status;
    if (studentId !== undefined) user.studentId = studentId || undefined;
    if (password && password.trim()) {
      user.passwordHash = await bcrypt.hash(password, 10);
    }

    await user.save();
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    if (req.user && req.user._id.toString() === req.params.id) {
      return res
        .status(400)
        .json({ message: "You cannot delete the currently signed-in admin account" });
    }

    const deleted = await User.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json({ message: "User deleted successfully", id: req.params.id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
