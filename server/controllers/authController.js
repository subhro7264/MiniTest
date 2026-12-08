const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
});
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

               // POST /api/auth/signup

exports.signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (
    !name?.trim() ||
    !EMAIL_RE.test(email || "") ||
    (password || "").length < 6
  ) {
    res.status(400);
    throw new Error(
      "Enter your name, a valid email and a password of at least 6 characters",
    );
  }
  const user = await User.create({ name, email, password }); //---->>>**** role is always "student" here****
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

                 // POST /api/auth/login

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({
    email: (email || "").toLowerCase().trim(),
  }).select("+password");
  if (!user || !(await user.matchPassword(password || ""))) {
    res.status(401);
    throw new Error("Incorrect email or password");
  }
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

                // GET /api/auth/me
exports.me = (req, res) => res.json({ user: publicUser(req.user) });
