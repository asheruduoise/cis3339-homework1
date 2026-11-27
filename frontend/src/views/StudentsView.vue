<script setup>
import { computed, onMounted, ref } from 'vue';
import StudentForm from '@/components/StudentForm.vue';
import StudentSearch from '@/components/StudentSearch.vue';
import StudentTable from '@/components/StudentTable.vue';
import LoadingIndicator from '@/components/LoadingIndicator.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notifications = useNotificationStore();

// Search state (local to this page)
const searchQuery = ref('');
const searchResults = ref([]);
const searching = ref(false);
const searchError = ref('');
const deletingId = ref('');

const searchActive = computed(() => searchQuery.value !== '');
const visibleStudents = computed(() => (searchActive.value ? searchResults.value : studentStore.students));
const heading = computed(() => (searchActive.value ? `Results for "${searchQuery.value}"` : 'All Students'));

onMounted(() => studentStore.fetchStudents({ force: true }));

async function handleSearch(query) {
  searching.value = true;
  searchError.value = '';
  searchQuery.value = query;
  try {
    searchResults.value = await studentStore.searchStudents(query);
  } catch (err) {
    searchError.value = err.message;
    searchResults.value = [];
  } finally {
    searching.value = false;
  }
}

function clearSearch() {
  searchQuery.value = '';
  searchResults.value = [];
  searchError.value = '';
}

async function handleDelete(student) {
  if (!window.confirm(`Delete ${student.name} (ID ${student.studentId})? Their enrollments will also be removed.`)) return;
  deletingId.value = student._id;
  try {
    const result = await studentStore.deleteStudent(student._id);
    searchResults.value = searchResults.value.filter((s) => s._id !== student._id);
    notifications.success(result.message);
  } catch (err) {
    notifications.error(err.message);
  } finally {
    deletingId.value = '';
  }
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Students</h1>
      <p class="muted">Add, search for, and delete students.</p>
    </header>

    <section class="card" aria-labelledby="add-student-heading">
      <h2 id="add-student-heading">Add a Student</h2>
      <StudentForm />
    </section>

    <section class="card" aria-labelledby="student-list-heading">
      <h2 id="student-list-heading">Search for a Student</h2>
      <StudentSearch :searching="searching" :active="searchActive" @search="handleSearch" @clear="clearSearch" />

      <h3 class="list-heading">
        {{ heading }}
        <span v-if="!searching && !studentStore.loading" class="badge">{{ visibleStudents.length }}</span>
      </h3>

      <LoadingIndicator v-if="studentStore.loading || searching" :label="searching ? 'Searching...' : 'Loading students...'" />
      <StatusMessage v-else-if="searchError" type="error" :message="searchError" />
      <StatusMessage v-else-if="!searchActive && studentStore.error" type="error">
        {{ studentStore.error }}
        <button type="button" class="btn btn--small" @click="studentStore.fetchStudents({ force: true })">Try again</button>
      </StatusMessage>
      <EmptyState
        v-else-if="!visibleStudents.length"
        :message="searchActive ? `Cannot find a student matching &quot;${searchQuery}&quot;.` : 'No students yet. Add one above.'"
      />
      <StudentTable v-else :students="visibleStudents" :caption="heading">
        <template #actions="{ student }">
          <button
            type="button"
            class="btn btn--danger btn--small"
            :disabled="deletingId === student._id"
            :aria-label="`Delete ${student.name}`"
            @click="handleDelete(student)"
          >
            {{ deletingId === student._id ? 'Deleting...' : 'Delete' }}
          </button>
        </template>
      </StudentTable>
    </section>
  </div>
</template>
