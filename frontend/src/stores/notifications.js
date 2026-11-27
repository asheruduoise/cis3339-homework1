import { ref } from 'vue';
import { defineStore } from 'pinia';

// App-wide success/error toasts, shown by <NotificationList> in App.vue.
export const useNotificationStore = defineStore('notifications', () => {
  const items = ref([]);
  let nextId = 1;

  function dismiss(id) {
    items.value = items.value.filter((item) => item.id !== id);
  }

  function notify(message, type = 'success', timeout = 4000) {
    const id = nextId++;
    // Keep at most 3 messages on screen.
    items.value = [...items.value, { id, message, type }].slice(-3);
    if (timeout) setTimeout(() => dismiss(id), timeout);
  }

  const success = (message) => notify(message, 'success');
  const error = (message) => notify(message, 'error', 7000);

  return { items, notify, success, error, dismiss };
});
