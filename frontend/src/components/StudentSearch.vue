<script setup>
import { ref } from 'vue';

defineProps({
  searching: { type: Boolean, default: false },
  active: { type: Boolean, default: false },
});
const emit = defineEmits(['search', 'clear']);

const query = ref('');
const error = ref('');

function submit() {
  if (!query.value.trim()) {
    error.value = 'Enter a name or student ID to search.';
    return;
  }
  error.value = '';
  emit('search', query.value.trim());
}

function clear() {
  query.value = '';
  error.value = '';
  emit('clear');
}
</script>

<template>
  <form class="search" role="search" novalidate @submit.prevent="submit">
    <div class="field" :class="{ 'field--invalid': error }">
      <label for="student-search">Name or student ID</label>
      <div class="search__row">
        <input
          id="student-search"
          v-model="query"
          type="search"
          placeholder="e.g. John or 1001"
          :aria-invalid="error ? 'true' : 'false'"
          :aria-describedby="error ? 'student-search-error' : undefined"
        />
        <button type="submit" class="btn btn--primary" :disabled="searching">
          {{ searching ? 'Searching...' : 'Search' }}
        </button>
        <button v-if="active" type="button" class="btn" @click="clear">Show all</button>
      </div>
      <small v-if="error" id="student-search-error" class="field__error">{{ error }}</small>
    </div>
  </form>
</template>
