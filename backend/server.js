import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

import { connectDatabase, disconnectDatabase, isDatabaseConnected } from './config/db.js';
import { apiNotFound, errorHandler, requireDatabase } from './middleware/errors.js';
import studentRoutes from './routes/students.js';
import courseRoutes from './routes/courses.js';
import enrollmentRoutes from './routes/enrollments.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

// Load the .env file from the project root, no matter where node is started from.
dotenv.config({ path: path.join(projectRoot, '.env'), quiet: true });

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const distDir = path.join(projectRoot, 'dist');

const app = express();
app.use(express.json());

// ---------- REST API ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: isDatabaseConnected() ? 'connected' : 'disconnected' });
});

app.use('/api', requireDatabase);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api', apiNotFound);

// ---------- Built Vue app (npm run build -> dist/) ----------
const indexHtml = path.join(distDir, 'index.html');

app.use(express.static(distDir));

// History-mode fallback: /students, /courses, /enrollments (and refreshes on
// them) all return index.html so Vue Router can show the right page.
app.use((req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method) || path.extname(req.path)) return next();

  if (!fs.existsSync(indexHtml)) {
    return res
      .status(503)
      .type('text')
      .send('The frontend has not been built yet. Run "npm run build", then "npm start".');
  }
  res.sendFile(indexHtml);
});

app.use(errorHandler);

// ---------- Start ----------
async function start() {
  try {
    await connectDatabase(MONGODB_URI);
  } catch (error) {
    console.error(`\nCould not connect to MongoDB (${MONGODB_URI}).`);
    console.error('Make sure MongoDB Community Edition is installed and running, then try again.');
    console.error(`Details: ${error.message}\n`);
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDatabase();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
