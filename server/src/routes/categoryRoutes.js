const express = require("express");
const {
  updateCategory,
  deleteCategory,
} = require("../controllers/projectController");
const requireAuth = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

module.exports = router;
