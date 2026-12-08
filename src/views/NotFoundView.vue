<template>
  <section class="container page not-found">
    <h1>404</h1>
    <p>页面不存在或已被移动。</p>
    <RouterLink to="/">返回首页</RouterLink>
  </section>
</template>

<style scoped>
h1 {
  margin: 0 0 10px;
  font-size: 30px;
  font-weight: 700;
}

p {
  margin: 0 0 16px;
  font-size: 14.5px;
  color: var(--muted);
}

a {
  font-size: 14px;
  color: var(--accent);
}

a:hover {
  text-decoration: underline;
}
</style>
