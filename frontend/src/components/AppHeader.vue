<script setup>
const links = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
];
</script>

<template>
  <header class="app-header">
    <div class="container app-header__inner">
      <RouterLink to="/students" class="brand">Student Management</RouterLink>
      <nav aria-label="Main">
        <ul class="nav-list">
          <li v-for="link in links" :key="link.to">
            <!-- RouterLink adds aria-current="page" to the active link -->
            <RouterLink :to="link.to" class="nav-link">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>
