<template>
  <section class="container page not-found">
    <div class="not-found-card">
      <div class="not-found-main">
        <p class="eyebrow">ERROR</p>
        <p class="code">404</p>
        <h1>页面不存在或已被移动</h1>
        <p class="desc">你访问的页面可能已被删除、改名，或者链接输入有误。</p>
        <RouterLink class="home-link" to="/">返回首页</RouterLink>
      </div>

      <nav class="quick-links" aria-label="常用页面">
        <p class="quick-title">或者去这些页面看看</p>
        <ul>
          <li><RouterLink to="/works">作品</RouterLink></li>
          <li><RouterLink to="/about">关于</RouterLink></li>
          <li><RouterLink to="/updates">日志</RouterLink></li>
          <li><RouterLink to="/sites">站点</RouterLink></li>
          <li><RouterLink to="/interests">喜好</RouterLink></li>
          <li><RouterLink to="/contact">联系</RouterLink></li>
        </ul>
      </nav>
    </div>
  </section>
</template>

<style scoped>
.not-found-card {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 48px;
  align-items: center;
  padding: 56px;
  background: linear-gradient(160deg, var(--bg) 0%, var(--tint-bg) 60%, var(--accent-subtle) 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-sm);
}

.eyebrow {
  margin: 0 0 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--accent-fg);
}

.code {
  margin: 0 0 10px;
  font-family: var(--font-mono);
  font-size: 96px;
  font-weight: 700;
  line-height: 0.95;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
  color: var(--accent-fg);
  background: linear-gradient(135deg, var(--accent) 0%, var(--done-fg) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

h1 {
  margin: 0 0 12px;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.desc {
  max-width: 420px;
  margin: 0 0 24px;
  font-size: 14.5px;
  line-height: 1.8;
  color: var(--muted);
}

.home-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  padding: 0 18px;
  font-size: 13.5px;
  font-weight: 500;
  color: #ffffff;
  background: var(--accent-emphasis);
  border: 1px solid var(--accent-emphasis);
  border-radius: var(--radius-button);
  box-shadow: var(--shadow-sm);
  transition: background 0.14s, border-color 0.14s;
}

.home-link:hover {
  background: var(--accent-button-hover);
  border-color: var(--accent-button-hover);
}

.quick-links {
  padding-left: 40px;
  border-left: 1px solid var(--border);
}

.quick-title {
  margin: 0 0 16px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--muted);
}

.quick-links ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.quick-links a {
  display: flex;
  align-items: center;
  min-height: 42px;
  padding: 0 14px;
  font-size: 14px;
  color: var(--text);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.quick-links a:hover {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-soft);
}

@media (max-width: 900px) {
  .not-found-card {
    grid-template-columns: 1fr;
    gap: 32px;
    padding: 32px 28px;
  }

  .quick-links {
    padding-top: 28px;
    padding-left: 0;
    border-top: 1px solid var(--border);
    border-left: none;
  }
}

@media (max-width: 560px) {
  .not-found-card {
    padding: 24px 20px;
  }

  .code {
    font-size: 72px;
  }

  h1 {
    font-size: 23px;
  }
}
</style>
