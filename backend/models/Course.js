import mongoose from 'mongoose';

// "cis  3339" and "CIS 3339" are treated as the same course ID.
const normalizeCourseId = (value) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().toUpperCase() : value;

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required.'],
      unique: true, // MongoDB unique index -> no duplicate course IDs
      set: normalizeCourseId,
      match: [/^[A-Z0-9][A-Z0-9 -]{1,19}$/, 'Course ID must be 2-20 letters, numbers, spaces or dashes (e.g. CIS 3339).'],
    },
    courseName: {
      type: String,
      required: [true, 'Course name is required.'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer.'],
    },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model('Course', courseSchema);
