import mongoose from 'mongoose';
import { isDatabaseConnected } from '../config/db.js';

/** An error that already knows which HTTP status it should return. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Returns 503 instead of hanging if MongoDB is down. */
export function requireDatabase(req, res, next) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({ error: 'Database is not available. Make sure MongoDB is running.' });
  }
  next();
}

/** Rejects malformed MongoDB ids (route param :id) with 400. */
export function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid id.' });
  }
  next();
}

export function apiNotFound(req, res) {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
}

const duplicateMessages = {
  studentId: 'A student with that student ID already exists.',
  courseId: 'A course with that course ID already exists.',
  'student,course': 'That student is already enrolled in this course.',
};

/** Central error handler: turns every error into a JSON response. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }

  // Bad JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }

  // Schema validation failed (missing field, bad format, ...)
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: details.join(' '), details });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}.` });
  }

  // Unique index violation (duplicate record)
  if (err.code === 11000) {
    const key = Object.keys(err.keyPattern ?? {}).join(',');
    return res.status(409).json({ error: duplicateMessages[key] ?? 'That record already exists.' });
  }

  // Lost the database connection mid-request
  if (/^Mongo(Network|ServerSelection|NotConnected)/.test(err.name ?? '')) {
    return res.status(503).json({ error: 'Database is not available. Make sure MongoDB is running.' });
  }

  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
}
