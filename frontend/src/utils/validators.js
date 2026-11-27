// Client-side validation. Mirrors the rules in the Mongoose schemas so users
// get instant feedback; the server still validates everything.

const patterns = {
  studentId: /^\d{1,10}$/,
  phone: /^[0-9()+\-.\s]{7,20}$/,
  zip: /^\d{5}(-\d{4})?$/,
  courseId: /^[A-Z0-9][A-Z0-9 -]{1,19}$/,
};

export const normalizeCourseId = (value) => value.replace(/\s+/g, ' ').trim().toUpperCase();

export function validateStudent({ name, studentId, phone, zip }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required.';
  else if (name.trim().length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (!studentId.trim()) errors.studentId = 'Student ID is required.';
  else if (!patterns.studentId.test(studentId.trim())) errors.studentId = 'Student ID must be 1-10 digits.';

  if (!phone.trim()) errors.phone = 'Phone number is required.';
  else if (!patterns.phone.test(phone.trim())) errors.phone = 'Use 7-20 digits, spaces, ( ) + - or .';

  if (!zip.trim()) errors.zip = 'ZIP code is required.';
  else if (!patterns.zip.test(zip.trim())) errors.zip = 'ZIP code must be 5 digits (or ZIP+4).';

  return errors;
}

export function validateCourse({ courseId, courseName }) {
  const errors = {};
  if (!courseId.trim()) errors.courseId = 'Course ID is required.';
  else if (!patterns.courseId.test(normalizeCourseId(courseId)))
    errors.courseId = 'Use 2-20 letters, numbers, spaces or dashes (e.g. CIS 3339).';

  if (!courseName.trim()) errors.courseName = 'Course name is required.';
  else if (courseName.trim().length > 150) errors.courseName = 'Course name must be 150 characters or fewer.';

  return errors;
}
