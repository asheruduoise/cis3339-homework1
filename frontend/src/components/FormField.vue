<script setup>
import { computed } from 'vue';

// Labeled text input with an accessible error message.
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  type: { type: String, default: 'text' },
  required: { type: Boolean, default: false },
});

const model = defineModel({ type: String, default: '' });

const describedBy = computed(() =>
  [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(' ') || undefined,
);
</script>

<template>
  <div class="field" :class="{ 'field--invalid': error }">
    <label :for="id">
      {{ label }}<span v-if="required" class="required" aria-hidden="true"> *</span>
    </label>
    <input
      :id="id"
      v-model="model"
      :type="type"
      :required="required"
      :aria-invalid="error ? 'true' : 'false'"
      :aria-describedby="describedBy"
      v-bind="$attrs"
    />
    <small v-if="hint" :id="`${id}-hint`" class="field__hint">{{ hint }}</small>
    <small v-if="error" :id="`${id}-error`" class="field__error">{{ error }}</small>
  </div>
</template>
