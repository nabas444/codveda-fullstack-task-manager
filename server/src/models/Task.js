const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

// Task { title, description, status, priority, dueDate, createdAt } — per §6/§9 of CVD-WD-3.1
const Task = sequelize.define(
  "Task",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "project_id",
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "category_id",
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        notEmpty: { msg: "Title is required" },
        len: { args: [1, 150], msg: "Title must be 1-150 characters" },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 2000],
          msg: "Description must be under 2000 characters",
        },
      },
    },
    assignedTo: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: "assigned_to",
      validate: {
        len: { args: [0, 120], msg: "Assignee must be under 120 characters" },
      },
    },
    status: {
      type: DataTypes.ENUM("todo", "in-progress", "done"),
      allowNull: false,
      defaultValue: "todo",
      validate: {
        isIn: {
          args: [["todo", "in-progress", "done"]],
          msg: "Status must be todo, in-progress or done",
        },
      },
    },
    priority: {
      type: DataTypes.ENUM("low", "medium", "high"),
      allowNull: false,
      defaultValue: "medium",
      validate: {
        isIn: {
          args: [["low", "medium", "high"]],
          msg: "Priority must be low, medium or high",
        },
      },
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: "due_date",
    },
  },
  {
    tableName: "tasks",
    timestamps: true, // gives us createdAt / updatedAt automatically
  },
);

module.exports = Task;
