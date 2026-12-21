# 个人主页

基于 Vue 3 + Vite 的纯前端个人网站。定位是长期经营的“个人主页”：介绍自己、展示作品与项目、聚合常用站点、记录喜好与更新动态，并链接最近在写的 CSDN 文章。没有后端和登录，内容全部由本地数据文件驱动。

- 在线访问：<https://www.jiangyijiu.cn>
- GitHub：<https://github.com/ACYok/yok-vue>
- Gitee：<https://gitee.com/jiang-feng-yok/yok-vue>

## 技术栈

- Vue 3.5 + Vite 8
- Vue Router 4（history 模式）
- 测试：Vitest + @vue/test-utils + jsdom
- 样式：手写 CSS + CSS 变量；未使用 UI 组件库

## 页面

| 路径 | 页面 |
| --- | --- |
| `/` | 首页：个人信息卡、快捷搜索、精选项目、常用站点、最近在写、最近动态 |
| `/about` | 关于：简介、现在、技能、经历时间线、奖项、简介下载 |
| `/updates` | 更新日志：站点与项目更新记录 |
| `/works` | 作品列表：分类筛选与项目索引 |
| `/works/:slug` | 项目详情：信息卡、多图画廊与大图预览、职责与要点 |
| `/contact` | 联系：邮箱、电话 / 微信、GitHub、CSDN、话题与提示 |
| `/sites` | 常用站点：分组卡片、站点 favicon 与域名（`/tools` 自动跳转到此） |
| `/interests` | 喜好：音乐播放器与游戏、动漫等图文卡片 |
| — | 博客跳转 CSDN，新标签页打开 |
| 其他 | 404 页面：错误提示与常用页面入口 |

顶部导航顺序：首页 / 关于 / 博客↗ / 作品 / 联系 / 站点 / 喜好 / 动态。

## 主要功能

- **首页快捷搜索**：本地检索项目、站点、文章与页面，支持 `↑ / ↓` 选择、`Enter` 打开、`Esc` 清空、`/` 快速聚焦。
- **项目展示**：项目支持分类、多语言 `languages` 数组、标签与多张图片；作品页支持分类筛选。
- **项目详情**：多图按原始比例等高排布，点击打开大图预览，支持左右切换与 `Esc` 关闭；从首页、作品页、关于页进入时会携带 `from` 参数，返回按钮回到对应来源页。
- **关于页**：独立的简介 / 现在 / 技能 / 经历 / 奖项结构，页头展示身份信息，奖项卡片支持跳转站内作品详情。
- **联系页**：邮箱与手机号支持复制，手机号支持点击拨打；可生成预填邮件的快速留言、复制留言内容、打开 163 邮箱网页入口，并可将联系方式保存为 vCard 联系人名片；另提供 GitHub、CSDN 外链与联系提示。
- **喜好页**：音乐播放器支持播放 / 暂停、上一首 / 下一首、进度拖动与歌单切换；其他喜好分类使用封面图 + 标签 + 介绍卡片。
- **更新日志**：`updates.js` 维护全部动态，首页展示最近 3 条，完整列表在 `/updates`。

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

- `profile.js`：姓名、账号名、首字母、头像路径、简介、城市、电话、个人网站、邮箱、网页邮箱、GitHub、CSDN、简历路径
- `projects.js`：项目列表，字段包括：
  - `slug`、`name`、`category`、`summary`、`description`、`role`、`highlights`、`tags`、`year`
  - `languages`：多语言数组，每项为 `{ name, color }`
  - `images`：项目图片数组，支持多张；仅一张时显示大图，多张时显示画廊（兼容旧 `cover` 字段）
  - `links`：`{ github, demo }`
- `posts.js`：首页「最近在写」的文章，字段为 `title`、`date`、`url`
- `sites.js`：站点页与首页常用站点的分组和条目，条目字段为 `name`、`desc`、`url`，可选 `icon` 覆盖默认 favicon 地址
- `about.js`：关于页的页头信息 `meta`、简介 `intro`、技能 `skills`、经历 `timeline`、奖项 `awards`、现在 `now`
  - 页头「所在地」取自 `profile.js` 的 `location`，`meta` 为其余身份信息，会与所在地一起显示在页头
  - 奖项字段：`time`、`title`、`track`、`level`、`work`、`link`（支持站内路径或外部链接）
- `contact.js`：联系页 intro、可聊话题 `topics`、联系提示 `tips`
- `interests.js`：喜好分组
  - 音乐分组：`type: 'music'`，条目字段 `title`、`artist`、`cover`、`src`（音频地址）
  - 图文分类：`type: 'cards'`，条目字段 `title`、`tags`、`cover`、`desc`，分组可配置 `unit`
- `updates.js`：更新日志，字段为 `date`、`tag`、`title`、`desc`，按日期倒序自动排序

静态资源：

- 头像放在 `public/images/avatar.jpg`，在 `profile.js` 中设置 `avatar: '/images/avatar.jpg'`；图片缺失或加载失败时回退到 `initials`
- 简历放在 `public/files/resume.pdf`，替换同名文件即可；导航栏和关于页的「简介下载」指向它
- 项目图片放在 `public/projects/`，喜好图片放在 `public/images/`，音乐文件可放在 `public/music/`
- 站点图标与 manifest 放在 `public/icons/`，`index.html` 中引用 `/icons/` 下的文件
- 项目图片、喜好图片路径推荐使用 `/projects/xxx.png` 或 `/images/xxx.jpg`

## 目录结构

```
yok-vue/
├── public/                     # 静态资源，构建时原样复制到 dist
│   ├── CNAME                   # GitHub Pages 自定义域名
│   ├── robots.txt              # 搜索引擎抓取规则
│   ├── sitemap.xml             # 站点地图，新增项目后可同步补充
│   ├── files/
│   │   └── resume.pdf          # 简历下载
│   ├── icons/                  # 站点图标与 manifest
│   ├── images/                 # 头像与喜好图片
│   ├── music/                  # 音乐文件
│   └── projects/               # 项目图片
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions 自动部署到 GitHub Pages
├── scripts/
├── src/
│   ├── assets/
│   │   └── main.css            # 全局变量与基础样式
│   ├── components/
│   │   ├── AppHeader.vue       # 顶部导航
│   │   ├── AppFooter.vue       # 页脚
│   │   ├── ProfileCard.vue     # 个人信息卡
│   │   ├── ProjectCard.vue     # 项目卡片
│   │   └── UpdateList.vue      # 更新动态列表（首页与更新日志页共用）
│   ├── data/                   # 所有可替换内容
│   │   ├── profile.js          # 个人信息
│   │   ├── projects.js         # 项目列表
│   │   ├── posts.js            # 最近在写
│   │   ├── sites.js            # 常用站点
│   │   ├── about.js            # 关于页
│   │   ├── contact.js          # 联系页
│   │   ├── interests.js        # 喜好页
│   │   └── updates.js          # 更新日志
│   ├── router/
│   │   └── index.js            # 路由与滚动行为
│   ├── views/                  # 页面
│   │   ├── HomeView.vue
│   │   ├── AboutView.vue
│   │   ├── UpdatesView.vue
│   │   ├── WorksView.vue
│   │   ├── ProjectDetailView.vue
│   │   ├── ContactView.vue
│   │   ├── SitesView.vue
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
│       ├── sites-interests.spec.js
│       ├── mini-player.spec.js
│       └── accessibility.spec.js
├── docs/
│   └── superpowers/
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

## 测试

```bash
npm test
```

当前共 65 项单元测试，覆盖数据完整性、路由与 404（含路由标题与描述）、顶栏与页脚、个人信息卡、项目卡片、首页与快捷搜索、作品筛选与详情多图/来源返回、关于与联系页、站点与喜好页（含音乐播放器与分类卡片）、全局迷你播放器、更新日志页，以及可访问性约束（对比度、触控高度、外链读屏说明）。

## 部署

站点通过 **GitHub Pages + GitHub Actions** 自动部署，线上地址：<https://www.jiangyijiu.cn>。

```bash
npm run build
```

`npm run build` 会在 `vite build` 之后把 `dist/index.html` 复制为 `dist/404.html`，用于 GitHub Pages 上 history 路由（如直接访问 `/works/:slug` 或刷新页面）的回退；同时把 `public/icons/favicon.ico` 复制到 `dist/favicon.ico`，满足浏览器/搜索引擎默认请求根目录 `/favicon.ico` 的行为。

### 自动部署流程

- 推送到 `master` 分支（或在 Actions 页面手动触发 `Deploy to GitHub Pages`）后，`.github/workflows/deploy.yml` 使用 Node 22 执行 `npm ci`、`npm run build`，并将 `dist/` 发布到 GitHub Pages
- 仓库 Settings → Pages → Build and deployment → Source 需设置为 **GitHub Actions**
- 自定义域名：`public/CNAME` 内容为 `www.jiangyijiu.cn`；DNS 配置 `www` CNAME 指向 `ACYok.github.io`，裸域 `@` 配置 GitHub Pages 的 A 记录（`185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`），裸域与 HTTP 会由 GitHub 自动 301 跳转到 `https://www.jiangyijiu.cn`
- 在 Settings → Pages 中填写 Custom domain 并开启 Enforce HTTPS

### 其他静态托管

`dist/` 也可部署到任意静态托管（Vercel、Netlify、Gitee Pages 等）。路由使用 `createWebHistory`，部署平台需要支持 SPA 回退（将未匹配路径回退到 `index.html`），或把路由改为 hash 模式。

纯前端限制：CSDN 文章无法自动同步，首页「最近在写」需要在 `src/data/posts.js` 中手动维护；更新日志通过 `src/data/updates.js` 手动维护；头像、简历、项目图片与音频素材由站主自行提供。
