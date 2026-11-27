import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useEnrollmentStore } from './enrollments';

const byCourseId = (a, b) => a.courseId.localeCompare(b.courseId);

// Shared by the Courses view and the Enrollments view (course dropdowns).
export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');

  const count = computed(() => courses.value.length);

  async function fetchCourses({ force = false } = {}) {
    if (loaded.value && !force) return;
    loading.value = true;
    error.value = '';
    try {
      courses.value = (await api.courses.list()).sort(byCourseId);
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(data) {
    const created = await api.courses.create(data);
    courses.value = [...courses.value, created].sort(byCourseId);
    return created;
  }

  async function deleteCourse(id) {
    const result = await api.courses.remove(id);
    courses.value = courses.value.filter((c) => c._id !== id);
    // The server removed this course's enrollments; drop the cached roster.
    useEnrollmentStore().forgetCourse(id);
    return result;
  }

  return { courses, loading, loaded, error, count, fetchCourses, addCourse, deleteCourse };
});
