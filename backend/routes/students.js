import { Router } from 'express';
import Student from '../models/Student.js';
import Enrollment from '../models/Enrollment.js';
import { HttpError, validateObjectId } from '../middleware/errors.js';

const router = Router();

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/students?search=jo  -> all students, or those whose name contains
// the text (case-insensitive) or whose student ID matches exactly.
router.get('/', async (req, res) => {
  const search = String(req.query.search ?? '').trim();
  const filter = search
    ? { $or: [{ name: new RegExp(escapeRegex(search), 'i') }, { studentId: search }] }
    : {};

  const students = await Student.find(filter).sort({ name: 1, studentId: 1 }).lean();
  res.json(students);
});

// GET /api/students/:id
router.get('/:id', validateObjectId, async (req, res) => {
  const student = await Student.findById(req.params.id).lean();
  if (!student) throw new HttpError(404, 'Student not found.');
  res.json(student);
});

// POST /api/students  { name, studentId, phone, zip }
router.post('/', async (req, res) => {
  const { name, studentId, phone, zip } = req.body ?? {};

  // Friendly duplicate check; the unique index is the real guarantee.
  if (typeof studentId === 'string' || typeof studentId === 'number') {
    const exists = await Student.exists({ studentId: String(studentId).trim() });
    if (exists) throw new HttpError(409, 'A student with that student ID already exists.');
  }

  const student = await Student.create({ name, studentId, phone, zip });
  res.status(201).json(student);
});

// DELETE /api/students/:id  -> also removes the student's enrollments
router.delete('/:id', validateObjectId, async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) throw new HttpError(404, 'Student not found.');

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();

  res.json({
    message: `Deleted ${student.name} and ${deletedCount} enrollment(s).`,
    student,
    removedEnrollments: deletedCount,
  });
});

export default router;
