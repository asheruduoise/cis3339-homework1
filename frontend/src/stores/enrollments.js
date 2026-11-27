import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';

const byStudentName = (a, b) => a.student.name.localeCompare(b.student.name);

// Course rosters, cached by course _id: { [courseId]: Enrollment[] }
export const useEnrollmentStore = defineStore('enrollments', () => {
  const rosters = ref({});

  async function fetchRoster(courseId) {
    const list = await api.enrollments.byCourse(courseId);
    rosters.value[courseId] = list;
    return list;
  }

  async function enroll(studentId, courseId) {
    const enrollment = await api.enrollments.create(studentId, courseId);
    if (rosters.value[courseId]) {
      rosters.value[courseId] = [...rosters.value[courseId], enrollment].sort(byStudentName);
    }
    return enrollment;
  }

  async function unenroll(enrollment) {
    await api.enrollments.remove(enrollment._id);
    const courseId = enrollment.course._id;
    rosters.value[courseId] = (rosters.value[courseId] ?? []).filter((e) => e._id !== enrollment._id);
  }

  // Called after a student or course is deleted (cascade on the client side).
  function forgetStudent(studentId) {
    for (const courseId of Object.keys(rosters.value)) {
      rosters.value[courseId] = rosters.value[courseId].filter((e) => e.student._id !== studentId);
    }
  }

  function forgetCourse(courseId) {
    delete rosters.value[courseId];
  }

  return { rosters, fetchRoster, enroll, unenroll, forgetStudent, forgetCourse };
});
