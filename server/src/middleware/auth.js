const jwt = require("jsonwebtoken");
const { User } = require("../models");

function readToken(req) {
  const cookies = req.headers.cookie || "";
  const cookie = cookies
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("auth_token="));
  return cookie ? decodeURIComponent(cookie.slice("auth_token=".length)) : null;
}

module.exports = async function requireAuth(req, res, next) {
  try {
    const token =
      readToken(req) || req.headers.authorization?.replace("Bearer ", "");
    if (!token)
      return res
        .status(401)
        .json({ error: { message: "Authentication required" } });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.userId, {
      attributes: ["id", "name", "email"],
    });
    if (!user)
      return res
        .status(401)
        .json({ error: { message: "Invalid authentication" } });
    req.user = user;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ error: { message: "Session expired or invalid" } });
  }
};
