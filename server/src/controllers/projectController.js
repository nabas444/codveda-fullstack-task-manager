const { Category, Project, Task, sequelize } = require("../models");

exports.getProjects = async (req, res, next) => {
  try {
    const projects = await Project.findAll({
      where: { userId: req.user.id },
      order: [["createdAt", "ASC"]],
      include: [
        {
          model: Category,
          as: "categories",
          order: [["createdAt", "ASC"]],
          include: [{ model: Task, as: "tasks", attributes: ["id"] }],
        },
      ],
    });
    const data = projects.map((project) => {
      const plain = project.toJSON();
      plain.taskCount = (plain.categories || []).reduce(
        (total, category) => total + (category.tasks?.length || 0),
        0,
      );
      delete plain.tasks;
      plain.categories = (plain.categories || []).map((category) => ({
        ...category,
        taskCount: category.tasks?.length || 0,
        tasks: undefined,
      }));
      return plain;
    });
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
};

exports.createProject = async (req, res, next) => {
  try {
    const project = await Project.create({
      userId: req.user.id,
      name: req.body.name,
      description: req.body.description,
    });
    res.status(201).json({ data: project });
  } catch (err) {
    next(err);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      where: { id: req.params.projectId, userId: req.user.id },
    });
    if (!project) {
      const error = new Error("Project not found");
      error.statusCode = 404;
      throw error;
    }
    const category = await Category.create({
      projectId: project.id,
      name: req.body.name,
    });
    res.status(201).json({ data: category });
  } catch (err) {
    next(err);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!project)
      throw Object.assign(new Error("Project not found"), { statusCode: 404 });
    await project.update({
      name: req.body.name,
      description: req.body.description,
    });
    res.status(200).json({ data: project });
  } catch (err) {
    next(err);
  }
};

exports.deleteProject = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const project = await Project.findOne({
      where: { id: req.params.id, userId: req.user.id },
      transaction,
    });
    if (!project)
      throw Object.assign(new Error("Project not found"), { statusCode: 404 });
    await Task.destroy({ where: { projectId: project.id }, transaction });
    await Category.destroy({ where: { projectId: project.id }, transaction });
    await project.destroy({ transaction });
    await transaction.commit();
    res.status(204).send();
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      include: [
        {
          model: Project,
          as: "project",
          where: { userId: req.user.id },
          required: true,
        },
      ],
      where: { id: req.params.id },
    });
    if (!category)
      throw Object.assign(new Error("List not found"), { statusCode: 404 });
    await category.update({ name: req.body.name });
    res.status(200).json({ data: category });
  } catch (err) {
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const category = await Category.findOne({
      include: [
        {
          model: Project,
          as: "project",
          where: { userId: req.user.id },
          required: true,
        },
      ],
      where: { id: req.params.id },
      transaction,
    });
    if (!category)
      throw Object.assign(new Error("List not found"), { statusCode: 404 });
    await Task.destroy({ where: { categoryId: category.id }, transaction });
    await category.destroy({ transaction });
    await transaction.commit();
    res.status(204).send();
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
};
