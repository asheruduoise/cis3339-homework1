<script setup>
import AppHeader from '@/components/AppHeader.vue';
import NotificationList from '@/components/NotificationList.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <AppHeader />
  <main id="main" class="container" tabindex="-1">
    <RouterView />
  </main>
  <footer class="site-footer container">CIS 3339 Homework 1 &middot; Vue 3 + Express + MongoDB</footer>
  <NotificationList />
</template>
