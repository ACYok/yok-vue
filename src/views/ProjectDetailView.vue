<script setup>
defineProps({ slug: { type: String, required: true } })
</script>

<template>
  <section class="page">
    <h1>项目详情</h1>
    <p>{{ slug }}</p>
  </section>
</template>
