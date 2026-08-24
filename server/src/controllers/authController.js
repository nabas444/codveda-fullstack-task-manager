const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, Project } = require("../models");

const cookieOptions = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function setAuthCookie(res, user) {
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.cookie("auth_token", token, cookieOptions);
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      throw Object.assign(new Error("Name, email and password are required"), {
        statusCode: 400,
      });
    }
    if (password.length < 8)
      throw Object.assign(new Error("Password must be at least 8 characters"), {
        statusCode: 400,
      });
    if (confirmPassword !== undefined && password !== confirmPassword)
      throw Object.assign(new Error("Passwords do not match"), {
        statusCode: 400,
      });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ where: { email: normalizedEmail } }))
      throw Object.assign(
        new Error("An account with that email already exists"),
        { statusCode: 409 },
      );
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
    });
    await Project.update({ userId: user.id }, { where: { userId: null } });
    setAuthCookie(res, user);
    res.status(201).json({ data: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const user = await User.findOne({
      where: { email: req.body.email?.trim().toLowerCase() },
    });
    if (
      !user ||
      !(await bcrypt.compare(req.body.password || "", user.passwordHash))
    )
      throw Object.assign(new Error("Invalid email or password"), {
        statusCode: 401,
      });
    setAuthCookie(res, user);
    res.status(200).json({ data: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.me = (req, res) => res.status(200).json({ data: publicUser(req.user) });
exports.logout = (req, res) =>
  res.clearCookie("auth_token", cookieOptions).status(204).send();
