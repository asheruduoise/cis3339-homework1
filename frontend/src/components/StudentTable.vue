<script setup>
// Reusable student table. The parent decides what goes in the Action column
// through the "actions" slot (Delete on the Students page, Unenroll on rosters).
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, required: true },
});
</script>

<template>
  <div class="table-wrap">
    <table class="table">
      <caption class="sr-only">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th v-if="$slots.actions" scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.rowKey ?? student._id">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="Student ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="ZIP">{{ student.zip }}</td>
          <td v-if="$slots.actions" class="table__actions">
            <slot name="actions" :student="student" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
