// Small wrapper around fetch for talking to the Express REST API.
// The same "/api" path works in development (Vite proxy) and production
// (Express serves both the app and the API on one port).
const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Make sure the backend is running.', 0);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error ?? `Request failed (${response.status}).`, response.status, data?.details);
  }
  return data;
}

export const api = {
  students: {
    list: (search = '') => request(`/students${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    create: (student) => request('/students', { method: 'POST', body: student }),
    remove: (id) => request(`/students/${id}`, { method: 'DELETE' }),
  },
  courses: {
    list: () => request('/courses'),
    create: (course) => request('/courses', { method: 'POST', body: course }),
    remove: (id) => request(`/courses/${id}`, { method: 'DELETE' }),
  },
  enrollments: {
    byCourse: (courseId) => request(`/enrollments?course=${encodeURIComponent(courseId)}`),
    create: (studentId, courseId) =>
      request('/enrollments', { method: 'POST', body: { student: studentId, course: courseId } }),
    remove: (id) => request(`/enrollments/${id}`, { method: 'DELETE' }),
  },
};
