const app = require("./app");
const { sequelize } = require("./models");
require("dotenv").config();

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log("PostgreSQL connection established.");

    // Creates the tasks table if it doesn't exist yet, and keeps it in sync
    // with the model. Data persists across restarts (PostgreSQL, not memory).
    await sequelize.sync();
    await sequelize.query(
      `ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "user_id" INTEGER`,
    );
    // Add hierarchy fields to databases created before the project/list feature.
    await sequelize.query(`
      ALTER TABLE "tasks"
        ADD COLUMN IF NOT EXISTS "project_id" INTEGER,
        ADD COLUMN IF NOT EXISTS "category_id" INTEGER,
        ADD COLUMN IF NOT EXISTS "assigned_to" VARCHAR(120)
    `);
    console.log("Database synced.");

    app.listen(PORT, () => {
      console.log(`Task Manager API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Unable to start server:", err.message);
    process.exit(1);
  }
}

start();
