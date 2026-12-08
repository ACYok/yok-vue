<script setup>
import { computed } from 'vue'
import { interests } from '../data/interests.js'

const props = defineProps({
  groups: { type: Array, default: () => interests },
})

const visibleGroups = computed(() => props.groups.filter((group) => group.items.length > 0))
</script>

<template>
  <div class="container page">
    <h1>喜好</h1>
    <p class="intro">工作之外，会花时间在这些东西上。</p>

    <section v-for="group in visibleGroups" :key="group.group">
      <h2>{{ group.group }}</h2>
      <ul class="interest-list">
        <li v-for="item in group.items" :key="item.title">
          <span class="title">{{ item.title }}</span>
          <span class="note">{{ item.note }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
h1 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 700;
}

.intro {
  margin: 0 0 28px;
  font-size: 13.5px;
  color: var(--muted);
}

section {
  margin-bottom: 32px;
}

section h2 {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 650;
}

.interest-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.interest-list li {
  display: flex;
  align-items: baseline;
  gap: 14px;
  padding: 12px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.interest-list .title {
  font-size: 14px;
  font-weight: 600;
}

.interest-list .note {
  font-size: 12.5px;
  color: var(--muted);
}
</style>
