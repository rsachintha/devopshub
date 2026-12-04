import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./database/prisma.js";

async function startServer() {
  try {
    await prisma.$connect();

    console.log("Database connected successfully");

    app.listen(env.PORT, () => {
      console.log(`DevOpsHub API running at http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
