import { Router } from 'express';
import mongoose from 'mongoose';
import Enrollment from '../models/Enrollment.js';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import { HttpError, validateObjectId } from '../middleware/errors.js';

const router = Router();

const byStudentName = (a, b) => a.student.name.localeCompare(b.student.name);

// GET /api/enrollments?course=<courseObjectId>  -> roster for one course
// GET /api/enrollments                          -> every enrollment
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.course !== undefined) {
    if (!mongoose.isValidObjectId(req.query.course)) throw new HttpError(400, 'Invalid course id.');
    const exists = await Course.exists({ _id: req.query.course });
    if (!exists) throw new HttpError(404, 'Course not found.');
    filter.course = req.query.course;
  }

  const enrollments = await Enrollment.find(filter).populate('student').populate('course').lean();
  // Skip any record whose student/course no longer exists (defensive).
  res.json(enrollments.filter((e) => e.student && e.course).sort(byStudentName));
});

// POST /api/enrollments  { student: <studentObjectId>, course: <courseObjectId> }
router.post('/', async (req, res) => {
  const { student: studentRef, course: courseRef } = req.body ?? {};

  if (!studentRef || !courseRef) throw new HttpError(400, 'Both a student and a course are required.');
  if (!mongoose.isValidObjectId(studentRef)) throw new HttpError(400, 'Invalid student id.');
  if (!mongoose.isValidObjectId(courseRef)) throw new HttpError(400, 'Invalid course id.');

  // Referential integrity: both sides must exist.
  const [student, course] = await Promise.all([
    Student.findById(studentRef).lean(),
    Course.findById(courseRef).lean(),
  ]);
  if (!student) throw new HttpError(404, 'Student not found.');
  if (!course) throw new HttpError(404, 'Course not found.');

  const duplicate = await Enrollment.exists({ student: student._id, course: course._id });
  if (duplicate) throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}.`);

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({ ...enrollment.toObject(), student, course });
});

// DELETE /api/enrollments/:id  -> unenroll
router.delete('/:id', validateObjectId, async (req, res) => {
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found.');
  res.json({ message: 'Enrollment removed.', enrollment });
});

export default router;
