<script setup>
import { onMounted, ref } from 'vue';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';
import LoadingIndicator from '@/components/LoadingIndicator.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notifications = useNotificationStore();
const deletingId = ref('');

onMounted(() => courseStore.fetchCourses({ force: true }));

async function handleDelete(course) {
  if (!window.confirm(`Delete ${course.courseId} (${course.courseName})? All enrollments in it will also be removed.`)) return;
  deletingId.value = course._id;
  try {
    const result = await courseStore.deleteCourse(course._id);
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
      <h1>Courses</h1>
      <p class="muted">Add, list, and delete courses.</p>
    </header>

    <section class="card" aria-labelledby="add-course-heading">
      <h2 id="add-course-heading">Add a Course</h2>
      <CourseForm />
    </section>

    <section class="card" aria-labelledby="course-list-heading">
      <h2 id="course-list-heading">
        All Courses
        <span v-if="!courseStore.loading" class="badge">{{ courseStore.count }}</span>
      </h2>

      <LoadingIndicator v-if="courseStore.loading" label="Loading courses..." />
      <StatusMessage v-else-if="courseStore.error" type="error">
        {{ courseStore.error }}
        <button type="button" class="btn btn--small" @click="courseStore.fetchCourses({ force: true })">Try again</button>
      </StatusMessage>
      <EmptyState v-else-if="!courseStore.count" message="No courses yet. Add one above." />
      <CourseTable v-else :courses="courseStore.courses" :deleting-id="deletingId" @delete="handleDelete" />
    </section>
  </div>
</template>
