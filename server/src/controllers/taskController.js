const { Op } = require("sequelize");
const { Category, Project, Task } = require("../models");

const ALLOWED_STATUSES = ["todo", "in-progress", "done"];
const ALLOWED_PRIORITIES = ["low", "medium", "high"];
const SORTS = {
  newest: [["createdAt", "DESC"]],
  oldest: [["createdAt", "ASC"]],
  dueSoon: [
    ["dueDate", "ASC"],
    ["createdAt", "DESC"],
  ],
  priority: [
    ["priority", "DESC"],
    ["createdAt", "DESC"],
  ],
};

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

// GET /api/tasks — filter, sort, and paginate the task list.
exports.getTasks = async (req, res, next) => {
  try {
    const {
      status,
      priority,
      search,
      sort = "newest",
      projectId,
      categoryId,
    } = req.query;
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 9, 1),
      50,
    );

    if (status && !ALLOWED_STATUSES.includes(status)) {
      throw badRequest("Status must be todo, in-progress or done");
    }
    if (priority && !ALLOWED_PRIORITIES.includes(priority)) {
      throw badRequest("Priority must be low, medium or high");
    }
    if (!SORTS[sort]) {
      throw badRequest("Sort must be newest, oldest, dueSoon or priority");
    }

    const where = {};
    if (!projectId)
      return res
        .status(200)
        .json({
          data: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        });
    const project = await Project.findOne({
      where: { id: projectId, userId: req.user.id },
    });
    if (!project)
      throw Object.assign(new Error("Project not found"), { statusCode: 404 });
    where.projectId = project.id;
    if (categoryId) {
      const category = await Category.findOne({
        where: { id: categoryId, projectId: project.id },
      });
      if (!category)
        throw Object.assign(new Error("List not found"), { statusCode: 404 });
      where.categoryId = category.id;
    }
    if (status) {
      where.status = status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (search?.trim()) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search.trim()}%` } },
        { description: { [Op.iLike]: `%${search.trim()}%` } },
      ];
    }

    const { rows, count } = await Task.findAndCountAll({
      where,
      order: SORTS[sort],
      limit,
      offset: (page - 1) * limit,
    });

    res.status(200).json({
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id — read one
exports.getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Project,
          as: "project",
          where: { userId: req.user.id },
          required: true,
        },
      ],
    });
    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = 404;
      throw error;
    }
    res.status(200).json({ data: task });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks — create
exports.createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      assignedTo,
      status,
      priority,
      dueDate,
      projectId,
      categoryId,
    } = req.body;
    if (!projectId || !categoryId)
      throw badRequest("Project and list are required");
    const project = await Project.findOne({
      where: { id: projectId, userId: req.user.id },
    });
    const category = await Category.findOne({
      where: { id: categoryId, projectId },
    });
    if (!project || !category)
      throw badRequest("Project or list is not available");
    const task = await Task.create({
      title,
      description,
      assignedTo,
      status,
      priority,
      dueDate,
      projectId,
      categoryId,
    });
    res.status(201).json({ data: task });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id — update
exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Project,
          as: "project",
          where: { userId: req.user.id },
          required: true,
        },
      ],
    });
    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = 404;
      throw error;
    }
    const {
      title,
      description,
      assignedTo,
      status,
      priority,
      dueDate,
      projectId,
      categoryId,
    } = req.body;
    if (projectId || categoryId) {
      const project = await Project.findOne({
        where: { id: projectId || task.projectId, userId: req.user.id },
      });
      const category = await Category.findOne({
        where: { id: categoryId || task.categoryId, projectId: project?.id },
      });
      if (!project || !category)
        throw badRequest("Project or list is not available");
    }
    await task.update({
      title,
      description,
      assignedTo,
      status,
      priority,
      dueDate,
      projectId,
      categoryId,
    });
    res.status(200).json({ data: task });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id — delete
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Project,
          as: "project",
          where: { userId: req.user.id },
          required: true,
        },
      ],
    });
    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = 404;
      throw error;
    }
    await task.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
