# 搜索补全、暗色模式与路由懒加载设计文档

- 日期：2026-12-30
- 状态：待用户确认
- 范围：三项独立小改动的合集，共用一次提交

## 1. 背景与目标

站点主体功能已完整。本轮做三项打磨：

1. 首页快捷搜索目前只索引项目、站点、文章和页面入口，刚上线的「动态」和「日志」搜不到；
2. 站点只有浅色主题，CSS 变量体系已具备，补一套深色主题成本低、观感提升大；
3. 路由把 11 个页面全部静态引入，首屏加载了不需要的页面代码。

## 2. 非目标

- 不做移动端导航改版、不改页面视觉布局。
- 不做三态主题菜单，不增加设置页。
- 不改动 `moments.js`、`updates.js` 等数据文件结构。
- 不恢复的 SEO 项（OG/Twitter 标签、sitemap、robots）。

## 3. 约束

- 纯前端静态站，无后端；主题偏好只存 `localStorage`。
- 现有 65+ 项单元测试需保持通过；jsdom 没有 `matchMedia`，主题初始化的测试需提供 mock。
- 现有搜索的交互（↑/↓、Enter、Esc、`/` 聚焦、自动高亮）保持不变。

## 4. 方案

### 4.1 搜索纳入动态与日志

在 [HomeView.vue](../../../src/views/HomeView.vue) 的 `searchItems` 中追加两类条目：

- **动态**：每条动态一条结果。`title` 用 `moment.title || moment.date`，`subtitle` 用 `moment.date` + 正文摘要（复用列表页 90 字截断的思路），关键词覆盖标题、正文段落、日期、slug；点击跳 `/moments/<slug>`（站内跳转，不改详情页）。
- **日志**：每条日志一条结果。`title` 用日志标题，`subtitle` 用 `date · desc`（或 `tag`），关键词覆盖日期、标签、标题、描述；点击跳 `/updates`。

类型标签色调沿用现有语义色，不新增颜色变量：动态用紫色（`done`，与文章同属内容）、日志用琥珀色（`attention`，与页面同属元信息），页面入口改为中性灰；项目蓝、站点绿保持原样。`.result-type` 上为「动态」「日志」各加一个修饰类。

### 4.2 暗色模式（方案 A：跟随系统 + 手动切换）

**选型**：A 已由用户确认。

- **首次访问**：无 `localStorage` 记录时跟随 `prefers-color-scheme`，系统切换时实时跟随。
- **手动切换**：顶栏右侧「简介下载」旁加一个太阳/月亮图标按钮；点击后切到另一套主题并写入 `localStorage`（键名 `yok-theme`，值 `light` / `dark`），之后以手动选择为准。窄屏下「简介下载」隐藏时按钮保留。
- **防闪烁**：`index.html` 的 `<head>` 内加一段内联脚本，在渲染前根据 `localStorage` / `matchMedia` 设置 `document.documentElement.dataset.theme`；`<meta name="color-scheme">` 改为 `light dark`。
- **状态管理**：新增 `src/composables/useTheme.js`，模块级状态（与 `useMusicPlayer.js` 同风格），暴露 `theme`、`toggleTheme`、`setTheme`；未手动选择时监听 `matchMedia('(prefers-color-scheme: dark)')` 变化。同时同步 `<meta name="theme-color">`（浅色 `#1296db`，深色用深色底）。
- **样式**：`main.css` 的 `:root` 保持浅色；新增 `[data-theme='dark']` 覆盖变量，参考 GitHub Primer Dark：`--canvas: #0d1117`、`--bg: #161b22`、`--soft`、`--text`、`--text-secondary`、`--muted`、`--border`、`--accent-*`、`--success/done/attention/danger-*`、`--header-bg`、`--shadow-*`。`:root` 设 `color-scheme: light`，`[data-theme='dark']` 设 `color-scheme: dark`。
- **硬编码颜色收敛**：把组件里散落的浅色字面量提取成变量并在深色下给值：
  - 各页的浅蓝渐变/底色（`#f0f9fe`、`#f5fbfe`、`#f7fbfe`、`#f4fafe`、`#ddf1fb`、`#d8eefb`）→ 统一的浅色强调底变量（如 `--accent-tint` / `--accent-tint-strong`），深色下为深蓝灰；
  - `AboutView.vue` 的 `#0b4f75` → 改用 `--accent-fg` 或新增对应变量；
  - `MiniPlayer.vue` 的 `rgba(255, 255, 255, 0.94)` → `--bg-glass`；
  - `main.css` 的 body 径向光晕 → 深色下降低透明度或覆盖。
  - 深色遮罩类（灯箱、图片上的白字等）保持不变。

### 4.3 路由懒加载

[router/index.js](../../../src/router/index.js) 中 `HomeView` 保持静态引入，其余 10 个页面改为 `() => import('../views/XxxView.vue')`。测试中的 `router.push` + `router.isReady()` 会自动等待异步组件解析；改完跑全量测试和 `npm run build`，确认不再出现包含所有页面的单一入口 chunk。

## 5. 影响文件

- `src/views/HomeView.vue`（搜索条目与类型色调）
- `src/components/AppHeader.vue`（主题切换按钮）
- `src/composables/useTheme.js`（新增）
- `src/assets/main.css`（深色变量、公共变量）
- `index.html`（防闪烁内联脚本、`color-scheme`）
- 若干视图组件（硬编码浅色改变量：`ProfileCard.vue`、`ProjectCard.vue`、`AboutView.vue`、`ContactView.vue`、`InterestsView.vue`、`NotFoundView.vue`、`ProjectDetailView.vue`、`WorksView.vue`、`MiniPlayer.vue`、`MomentDetailView.vue` 按需）
- `src/router/index.js`（懒加载）
- `tests/unit/` 新增主题与搜索用例；`README.md` 同步功能说明

## 6. 验证

- `npm test` 全量通过；新增用例覆盖：
  - 搜索输入动态标题/正文关键词命中动态条目并指向 `/moments/<slug>`；输入日志关键词命中日志条目并指向 `/updates`；
  - 主题默认跟随系统（mock `matchMedia`）、点击切换写 `localStorage` 并更新 `data-theme`。
- `npm run build` 成功，产物中路由页面已拆分为独立 chunk。
