<script setup>
import { useNotificationStore } from '@/stores/notifications';

const notifications = useNotificationStore();
</script>

<template>
  <!-- aria-live region: screen readers announce new messages -->
  <div class="toasts" role="status" aria-live="polite">
    <div v-for="item in notifications.items" :key="item.id" class="toast" :class="`toast--${item.type}`">
      <span>{{ item.message }}</span>
      <button type="button" class="toast__close" aria-label="Dismiss message" @click="notifications.dismiss(item.id)">
        &times;
      </button>
    </div>
  </div>
</template>
