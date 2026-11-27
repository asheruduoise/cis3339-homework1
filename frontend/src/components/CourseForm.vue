<script setup>
import { reactive, ref } from 'vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';
import { normalizeCourseId, validateCourse } from '@/utils/validators';

const courseStore = useCourseStore();
const notifications = useNotificationStore();

const emptyForm = () => ({ courseId: '', courseName: '' });
const form = reactive(emptyForm());
const errors = ref({});
const serverError = ref('');
const submitting = ref(false);

async function handleSubmit() {
  serverError.value = '';
  errors.value = validateCourse(form);
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const course = await courseStore.addCourse({
      courseId: normalizeCourseId(form.courseId),
      courseName: form.courseName.trim(),
    });
    notifications.success(`Added ${course.courseId}: ${course.courseName}.`);
    Object.assign(form, emptyForm());
  } catch (err) {
    serverError.value = err.message;
    if (err.status === 409) errors.value = { courseId: 'This course ID is already taken.' };
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="handleSubmit">
    <StatusMessage type="error" :message="serverError" />
    <div class="form-grid form-grid--course">
      <FormField
        id="course-id"
        v-model="form.courseId"
        label="Course ID"
        :error="errors.courseId"
        required
        hint="e.g. CIS 3339"
      />
      <FormField
        id="course-name"
        v-model="form.courseName"
        label="Course name"
        :error="errors.courseName"
        required
        hint="e.g. Enterprise Applications Development"
      />
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        {{ submitting ? 'Adding...' : 'Add Course' }}
      </button>
    </div>
  </form>
</template>
