const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Project = sequelize.define(
  "Project",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: true, field: "user_id" },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
      validate: {
        notEmpty: { msg: "Project name is required" },
        len: { args: [1, 120], msg: "Project name must be 1-120 characters" },
      },
    },
    description: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: "projects", timestamps: true },
);

module.exports = Project;
