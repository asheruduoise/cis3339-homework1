<script setup>
import { reactive, ref } from 'vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';
import { validateStudent } from '@/utils/validators';

const emit = defineEmits(['created']);

const studentStore = useStudentStore();
const notifications = useNotificationStore();

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());
const errors = ref({});
const serverError = ref('');
const submitting = ref(false);

async function handleSubmit() {
  serverError.value = '';
  errors.value = validateStudent(form);
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const student = await studentStore.addStudent({
      name: form.name.trim(),
      studentId: form.studentId.trim(),
      phone: form.phone.trim(),
      zip: form.zip.trim(),
    });
    notifications.success(`Added ${student.name} (ID ${student.studentId}).`);
    Object.assign(form, emptyForm());
    emit('created', student);
  } catch (err) {
    serverError.value = err.message;
    if (err.status === 409) errors.value = { studentId: 'This student ID is already taken.' };
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="handleSubmit">
    <StatusMessage type="error" :message="serverError" />
    <div class="form-grid">
      <FormField id="student-name" v-model="form.name" label="Name" :error="errors.name" required autocomplete="name" />
      <FormField
        id="student-id"
        v-model="form.studentId"
        label="Student ID"
        :error="errors.studentId"
        required
        inputmode="numeric"
        hint="Digits only, e.g. 1001"
      />
      <FormField
        id="student-phone"
        v-model="form.phone"
        type="tel"
        label="Phone"
        :error="errors.phone"
        required
        autocomplete="tel"
        hint="e.g. 555-1234"
      />
      <FormField
        id="student-zip"
        v-model="form.zip"
        label="ZIP code"
        :error="errors.zip"
        required
        inputmode="numeric"
        autocomplete="postal-code"
        hint="e.g. 77001"
      />
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        {{ submitting ? 'Adding...' : 'Add Student' }}
      </button>
    </div>
  </form>
</template>
