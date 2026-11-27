<script setup>
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <div class="page">
    <section class="card empty">
      <h1>Page not found</h1>
      <p class="muted">There is no page at <code>{{ route.fullPath }}</code>.</p>
      <RouterLink to="/students" class="btn btn--primary">Go to Students</RouterLink>
    </section>
  </div>
</template>
