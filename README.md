# 个人主页

基于 Vue 3 + Vite 的纯前端个人网站。定位是长期经营的"个人主页"：介绍自己、展示作品、聚合常用工具，并链接最近在写的 CSDN 文章。没有后端和登录，内容全部由本地数据文件驱动。

- GitHub：<https://github.com/ACYok/yok-vue>
- Gitee：<https://gitee.com/jiang-feng-yok/yok-vue>

## 技术栈

- Vue 3.5 + Vite 8
- Vue Router 4（history 模式）
- 测试：Vitest + @vue/test-utils + jsdom
- 样式：手写 CSS + CSS 变量；未使用 UI 组件库
- Element Plus 与 Pinia 仍在依赖中，但当前版本未使用

## 页面

| 路径 | 页面 |
| --- | --- |
| `/` | 首页：个人信息卡、精选项目、常用工具、最近在写 |
| `/about` | 关于 |
| `/works` | 作品列表 |
| `/works/:slug` | 项目详情 |
| `/contact` | 联系（邮箱可复制） |
| `/tools` | 常用工具 |
| `/interests` | 喜好 |
| — | 博客跳转 CSDN，新标签页打开 |
| 其他 | 404 页面 |

## 本地运行

需要 Node.js 20+（Vite 8 的要求）。

```bash
npm install
npm run dev
```

默认访问 <http://localhost:5173>。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本到 `dist/` |
| `npm run preview` | 本地预览构建产物 |
| `npm test` | 运行全部测试 |
| `npm run test:watch` | 监听模式运行测试 |

## 内容维护

所有可替换内容集中在 `src/data/`，修改后页面会自动更新：

- `profile.js`：姓名、账号名、首字母、头像路径、简介、城市、个人网站、邮箱、GitHub、CSDN、简历路径
- `projects.js`：项目列表，字段包括 slug、名称、简介、详细描述、负责部分、技术要点、主语言、语言色、标签、封面、年份、外链
- `posts.js`：首页「最近在写」的文章，字段为标题、日期、链接
- `tools.js`：工具页与首页工具条的分组和条目
- `about.js`：关于页的自我介绍、技能、经历、现在
- `contact.js`：联系页文案与微信占位
- `interests.js`：喜好页分组

静态资源：

- 头像放在 `public/avatar.jpg`，并在 `profile.js` 中设置 `avatar: '/avatar.jpg'`；图片缺失或加载失败时会回退到 `initials`
- 简历放在 `public/resume.pdf`，替换同名文件即可；导航栏的「简介下载」指向它

## 目录结构

```
yok-vue/
├── public/                     # 静态资源，构建时原样复制到 dist
│   ├── avatar.jpg              # 头像
│   ├── favicon.svg             # 站点图标
│   ├── icons.svg               # 模板遗留资源
│   └── resume.pdf              # 简历下载
├── scripts/
│   └── make-placeholder-resume.mjs   # 生成占位简历
├── src/
│   ├── assets/
│   │   ├── main.css            # 全局变量与基础样式
│   │   ├── hero.png            # 模板遗留资源
│   │   ├── vite.svg            # 模板遗留资源
│   │   └── vue.svg             # 模板遗留资源
│   ├── components/
│   │   ├── AppHeader.vue       # 顶部导航
│   │   ├── AppFooter.vue       # 页脚
│   │   ├── ProfileCard.vue     # 个人信息卡
│   │   └── ProjectCard.vue     # 项目卡片
│   ├── data/                   # 所有可替换内容
│   │   ├── profile.js          # 个人信息
│   │   ├── projects.js         # 项目列表
│   │   ├── posts.js            # 最近在写
│   │   ├── tools.js            # 常用工具
│   │   ├── about.js            # 关于页
│   │   ├── contact.js          # 联系页
│   │   └── interests.js        # 喜好页
│   ├── router/
│   │   └── index.js            # 路由与滚动行为
│   ├── views/                  # 页面
│   │   ├── HomeView.vue
│   │   ├── AboutView.vue
│   │   ├── WorksView.vue
│   │   ├── ProjectDetailView.vue
│   │   ├── ContactView.vue
│   │   ├── ToolsView.vue
│   │   ├── InterestsView.vue
│   │   └── NotFoundView.vue
│   ├── App.vue
│   └── main.js
├── tests/
│   └── unit/                   # Vitest 单元测试
│       ├── setup.js
│       ├── app.spec.js
│       ├── data.spec.js
│       ├── header-footer.spec.js
│       ├── cards.spec.js
│       ├── home.spec.js
│       ├── works-detail.spec.js
│       ├── about-contact.spec.js
│       ├── tools-interests.spec.js
│       └── accessibility.spec.js
├── docs/
│   └── superpowers/
│       ├── specs/
│       │   └── 2026-12-07-personal-site-design.md
│       └── plans/
│           └── 2026-12-07-personal-site.md
├── .vscode/
│   └── extensions.json
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── vitest.config.js
├── .gitignore
└── README.md
```

`hero.png`、`vite.svg`、`vue.svg`、`icons.svg` 是模板遗留资源，当前没有被引用，可以按需删除。

## 测试

```bash
npm test
```

当前覆盖数据完整性、路由与 404、顶栏与页脚、个人信息卡、项目卡片、首页、作品与详情、关于与联系、工具与喜好，以及可访问性约束（对比度、触控高度、外链读屏说明）。

## 部署

```bash
npm run build
```

将 `dist/` 部署到任意静态托管即可（Vercel、Netlify、GitHub Pages、Gitee Pages 等）。

路由使用 `createWebHistory`，部署平台需要支持 SPA 回退：

- Vercel / Netlify：通常无需额外配置
- GitHub Pages / Gitee Pages：需要配置 404 回退，或把路由改为 hash 模式

纯前端限制：CSDN 文章无法自动同步，首页「最近在写」需要在 `src/data/posts.js` 中手动维护；头像与简历由站主自行提供。
