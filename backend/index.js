import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import db from './db/db.config.js';
import mainRouter from './src/api/main.routes.js';
import {errorHandler} from './src/middleware/error.handler.js';
const app = express();
const PORT = process.env.PORT || 3777;
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api', mainRouter);
app.use(errorHandler);

async function startServer() {
  try {
    // Test the database connection
    const connection = await db.getConnection();
    console.log('Database connected successfully');
    connection.release();

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
}

startServer();

