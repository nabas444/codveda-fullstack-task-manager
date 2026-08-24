const sequelize = require("../config/database");
const Task = require("./Task");
const Project = require("./Project");
const Category = require("./Category");
const User = require("./User");

User.hasMany(Project, {
  foreignKey: "userId",
  as: "projects",
  onDelete: "CASCADE",
});
Project.belongsTo(User, { foreignKey: "userId", as: "owner" });

Project.hasMany(Category, {
  foreignKey: "projectId",
  as: "categories",
  onDelete: "CASCADE",
});
Category.belongsTo(Project, { foreignKey: "projectId", as: "project" });
Project.hasMany(Task, { foreignKey: "projectId", as: "tasks" });
Task.belongsTo(Project, { foreignKey: "projectId", as: "project" });
Category.hasMany(Task, { foreignKey: "categoryId", as: "tasks" });
Task.belongsTo(Category, { foreignKey: "categoryId", as: "category" });

module.exports = {
  sequelize,
  Task,
  Project,
  Category,
  User,
};
