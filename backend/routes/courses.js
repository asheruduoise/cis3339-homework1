import { Router } from 'express';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { HttpError, validateObjectId } from '../middleware/errors.js';

const router = Router();

// GET /api/courses
router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 }).lean();
  res.json(courses);
});

// GET /api/courses/:id
router.get('/:id', validateObjectId, async (req, res) => {
  const course = await Course.findById(req.params.id).lean();
  if (!course) throw new HttpError(404, 'Course not found.');
  res.json(course);
});

// POST /api/courses  { courseId, courseName }
router.post('/', async (req, res) => {
  const { courseId, courseName } = req.body ?? {};

  if (typeof courseId === 'string') {
    const normalized = courseId.replace(/\s+/g, ' ').trim().toUpperCase();
    const exists = await Course.exists({ courseId: normalized });
    if (exists) throw new HttpError(409, 'A course with that course ID already exists.');
  }

  const course = await Course.create({ courseId, courseName });
  res.status(201).json(course);
});

// DELETE /api/courses/:id  -> also removes the course's enrollments
router.delete('/:id', validateObjectId, async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new HttpError(404, 'Course not found.');

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();

  res.json({
    message: `Deleted ${course.courseId} and ${deletedCount} enrollment(s).`,
    course,
    removedEnrollments: deletedCount,
  });
});

export default router;
