<template>
  <section class="container page not-found">
    <h1>404</h1>
    <p>页面不存在或已被移动。</p>
    <RouterLink to="/">返回首页</RouterLink>
  </section>
</template>

<style scoped>
h1 {
  margin: 0 0 8px;
  font-size: 26px;
  font-weight: 700;
}

p {
  margin: 0 0 14px;
  font-size: 13.5px;
  color: var(--muted);
}

a {
  font-size: 13px;
  color: var(--accent);
}

a:hover {
  text-decoration: underline;
}
</style>
