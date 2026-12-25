import express from "express";
import "dotenv/config";
import cors from "cors";

import db from "./db/db.config.js";
import mainRouter from "./src/api/main.routes.js";
import { errorHandler } from "./src/middleware/error.handler.js";

const app = express();

const PORT = process.env.PORT || 3777;

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://chatgpt-clone.addiszemenerget.workers.dev/",
    ],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "ChatGPT Clone API is running",
  });
});

app.use("/api", mainRouter);

app.use(errorHandler);

async function startServer() {
  try {
    const connection = await db.getConnection();

    console.log("Database connected successfully");

    connection.release();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}

startServer();
