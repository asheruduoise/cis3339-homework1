<script setup>
import { computed, ref } from 'vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const emit = defineEmits(['enrolled']);

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const notifications = useNotificationStore();

const studentId = ref('');
const courseId = ref('');
const errors = ref({});
const serverError = ref('');
const submitting = ref(false);

const canEnroll = computed(() => studentStore.count > 0 && courseStore.count > 0);

async function handleSubmit() {
  serverError.value = '';
  errors.value = {};
  if (!studentId.value) errors.value.student = 'Select a student.';
  if (!courseId.value) errors.value.course = 'Select a course.';
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const enrollment = await enrollmentStore.enroll(studentId.value, courseId.value);
    notifications.success(`Enrolled ${enrollment.student.name} in ${enrollment.course.courseId}.`);
    emit('enrolled', courseId.value);
    studentId.value = '';
  } catch (err) {
    serverError.value = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="handleSubmit">
    <StatusMessage v-if="!canEnroll" type="info">
      You need at least one student and one course before you can enroll.
      <RouterLink v-if="!studentStore.count" to="/students">Add a student</RouterLink>
      <template v-if="!studentStore.count && !courseStore.count"> &middot; </template>
      <RouterLink v-if="!courseStore.count" to="/courses">Add a course</RouterLink>
    </StatusMessage>
    <StatusMessage type="error" :message="serverError" />

    <div class="form-grid form-grid--course">
      <div class="field" :class="{ 'field--invalid': errors.student }">
        <label for="enroll-student">Student<span class="required" aria-hidden="true"> *</span></label>
        <select
          id="enroll-student"
          v-model="studentId"
          required
          :disabled="!studentStore.count"
          :aria-invalid="errors.student ? 'true' : 'false'"
          :aria-describedby="errors.student ? 'enroll-student-error' : undefined"
        >
          <option value="">-- Select Student --</option>
          <option v-for="s in studentStore.students" :key="s._id" :value="s._id">
            {{ s.name }} ({{ s.studentId }})
          </option>
        </select>
        <small v-if="errors.student" id="enroll-student-error" class="field__error">{{ errors.student }}</small>
      </div>

      <div class="field" :class="{ 'field--invalid': errors.course }">
        <label for="enroll-course">Course<span class="required" aria-hidden="true"> *</span></label>
        <select
          id="enroll-course"
          v-model="courseId"
          required
          :disabled="!courseStore.count"
          :aria-invalid="errors.course ? 'true' : 'false'"
          :aria-describedby="errors.course ? 'enroll-course-error' : undefined"
        >
          <option value="">-- Select Course --</option>
          <option v-for="c in courseStore.courses" :key="c._id" :value="c._id">
            {{ c.courseName }} ({{ c.courseId }})
          </option>
        </select>
        <small v-if="errors.course" id="enroll-course-error" class="field__error">{{ errors.course }}</small>
      </div>
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting || !canEnroll">
        {{ submitting ? 'Enrolling...' : 'Enroll Student' }}
      </button>
    </div>
  </form>
</template>
