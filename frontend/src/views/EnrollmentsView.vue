<script setup>
import { computed, onMounted, ref } from 'vue';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import LoadingIndicator from '@/components/LoadingIndicator.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';

const studentStore = useStudentStore();
const courseStore = useCourseStore();

const rosterCourseId = ref('');

const loading = computed(() => studentStore.loading || courseStore.loading);
const loadError = computed(() => studentStore.error || courseStore.error);

// Dropdown options come from the backend, not hard-coded values.
function loadOptions() {
  return Promise.all([studentStore.fetchStudents({ force: true }), courseStore.fetchCourses({ force: true })]);
}

onMounted(loadOptions);

// After enrolling, show that course's roster so the change is visible.
function handleEnrolled(courseId) {
  rosterCourseId.value = courseId;
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Enrollments</h1>
      <p class="muted">Enroll students in courses and see who is in each course.</p>
    </header>

    <LoadingIndicator v-if="loading" label="Loading students and courses..." />
    <StatusMessage v-else-if="loadError" type="error">
      {{ loadError }}
      <button type="button" class="btn btn--small" @click="loadOptions">Try again</button>
    </StatusMessage>

    <template v-else>
      <section class="card" aria-labelledby="enroll-heading">
        <h2 id="enroll-heading">Enroll Student in Course</h2>
        <EnrollmentForm @enrolled="handleEnrolled" />
      </section>

      <section class="card" aria-labelledby="roster-heading">
        <h2 id="roster-heading">Students in Course</h2>
        <CourseRoster v-model:course-id="rosterCourseId" />
      </section>
    </template>
  </div>
</template>
