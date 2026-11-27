<script setup>
// Inline message box for errors, successes, and info.
defineProps({
  type: { type: String, default: 'info' }, // 'info' | 'success' | 'error'
  message: { type: String, default: '' },
});
</script>

<template>
  <div v-if="message || $slots.default" class="status" :class="`status--${type}`" :role="type === 'error' ? 'alert' : 'status'">
    <slot>{{ message }}</slot>
  </div>
</template>
