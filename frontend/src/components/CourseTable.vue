<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: '' },
});
const emit = defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="table">
      <caption class="sr-only">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course name</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course._id">
          <td data-label="Course ID">{{ course.courseId }}</td>
          <td data-label="Course name">{{ course.courseName }}</td>
          <td class="table__actions">
            <button
              type="button"
              class="btn btn--danger btn--small"
              :disabled="deletingId === course._id"
              :aria-label="`Delete ${course.courseId}`"
              @click="emit('delete', course)"
            >
              {{ deletingId === course._id ? 'Deleting...' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
