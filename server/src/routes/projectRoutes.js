const express = require("express");
const {
  getProjects,
  createProject,
  createCategory,
  updateProject,
  deleteProject,
  updateCategory,
  deleteCategory,
} = require("../controllers/projectController");
const requireAuth = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", getProjects);
router.post("/", createProject);
router.post("/:projectId/categories", createCategory);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

module.exports = router;
