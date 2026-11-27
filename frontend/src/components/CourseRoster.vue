<script setup>
import { computed, ref, watch } from 'vue';
import StudentTable from './StudentTable.vue';
import LoadingIndicator from './LoadingIndicator.vue';
import StatusMessage from './StatusMessage.vue';
import EmptyState from './EmptyState.vue';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

// v-model:courseId lets the parent pick the course (e.g. right after enrolling).
const selectedCourseId = defineModel('courseId', { type: String, default: '' });

const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const notifications = useNotificationStore();

const loading = ref(false);
const error = ref('');
const removingId = ref('');

const selectedCourse = computed(() => courseStore.courses.find((c) => c._id === selectedCourseId.value));

// Flatten enrollments into rows the StudentTable understands.
const rows = computed(() =>
  (enrollmentStore.rosters[selectedCourseId.value] ?? []).map((enrollment) => ({
    ...enrollment.student,
    rowKey: enrollment._id,
    enrollment,
  })),
);

async function loadRoster() {
  if (!selectedCourseId.value) return;
  loading.value = true;
  error.value = '';
  try {
    await enrollmentStore.fetchRoster(selectedCourseId.value);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

// Load automatically whenever the selected course changes.
watch(selectedCourseId, loadRoster, { immediate: true });

// If the selected course gets deleted elsewhere, reset the dropdown.
watch(
  () => courseStore.courses,
  (courses) => {
    if (selectedCourseId.value && !courses.some((c) => c._id === selectedCourseId.value)) {
      selectedCourseId.value = '';
    }
  },
);

async function unenroll(row) {
  if (!window.confirm(`Remove ${row.name} from ${selectedCourse.value?.courseId}?`)) return;
  removingId.value = row.enrollment._id;
  try {
    await enrollmentStore.unenroll(row.enrollment);
    notifications.success(`Removed ${row.name} from ${selectedCourse.value?.courseId}.`);
  } catch (err) {
    notifications.error(err.message);
  } finally {
    removingId.value = '';
  }
}
</script>

<template>
  <div>
    <form class="search" novalidate @submit.prevent="loadRoster">
      <div class="field">
        <label for="roster-course">Course</label>
        <div class="search__row">
          <select id="roster-course" v-model="selectedCourseId" :disabled="!courseStore.count">
            <option value="">-- Select Course --</option>
            <option v-for="c in courseStore.courses" :key="c._id" :value="c._id">
              {{ c.courseName }} ({{ c.courseId }})
            </option>
          </select>
          <button type="submit" class="btn" :disabled="!selectedCourseId || loading">List Students</button>
        </div>
      </div>
    </form>

    <EmptyState v-if="!courseStore.count" message="No courses yet. Add a course to see its roster." />
    <p v-else-if="!selectedCourseId" class="muted">Select a course to see the students enrolled in it.</p>
    <LoadingIndicator v-else-if="loading" label="Loading roster..." />
    <StatusMessage v-else-if="error" type="error" :message="error" />
    <EmptyState v-else-if="!rows.length" :message="`No students are enrolled in ${selectedCourse?.courseId} yet.`" />
    <template v-else>
      <p class="muted">
        {{ rows.length }} student{{ rows.length === 1 ? '' : 's' }} enrolled in
        <strong>{{ selectedCourse?.courseId }}</strong> &ndash; {{ selectedCourse?.courseName }}
      </p>
      <StudentTable :students="rows" :caption="`Students enrolled in ${selectedCourse?.courseId}`">
        <template #actions="{ student }">
          <button
            type="button"
            class="btn btn--small"
            :disabled="removingId === student.enrollment._id"
            :aria-label="`Remove ${student.name} from this course`"
            @click="unenroll(student)"
          >
            Unenroll
          </button>
        </template>
      </StudentTable>
    </template>
  </div>
</template>
