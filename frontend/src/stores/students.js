import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useEnrollmentStore } from './enrollments';

const byName = (a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId);

// Shared by the Students view and the Enrollments view (student dropdown).
export const useStudentStore = defineStore('students', () => {
  const students = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');

  const count = computed(() => students.value.length);

  async function fetchStudents({ force = false } = {}) {
    if (loaded.value && !force) return;
    loading.value = true;
    error.value = '';
    try {
      students.value = (await api.students.list()).sort(byName);
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  // Returns matching students; throws on error so the caller can show it.
  function searchStudents(query) {
    return api.students.list(query.trim());
  }

  async function addStudent(data) {
    const created = await api.students.create(data);
    students.value = [...students.value, created].sort(byName);
    return created;
  }

  async function deleteStudent(id) {
    const result = await api.students.remove(id);
    students.value = students.value.filter((s) => s._id !== id);
    // The server removed this student's enrollments; keep cached rosters in sync.
    useEnrollmentStore().forgetStudent(id);
    return result;
  }

  return { students, loading, loaded, error, count, fetchStudents, searchStudents, addStudent, deleteStudent };
});
