// 最近动态 / 更新日志：记录站点与项目更新，按时间倒序展示
// 教育、实习经历与获奖情况分别维护在 about.js 中，避免重复
export const updates = [
  {
    date: '2026.12',
    tag: '项目',
    title: '农芯智联支持账号绑定设备并按照设备隔离数据与阈值',
    desc: 'Web 控制台新增账号绑定设备功能，支持不同账号隔离数据与阈值设置，提升多用户使用体验。',
  },
  {
    date: '2026.12',
    tag: '项目',
    title: '农芯智联新增three.js 3D可视化功能',
    desc: '在 Web 控制台中新增 three.js 3D 可视化功能，支持设备状态与植株生长情况的三维展示，提升用户体验。',
  },
  {
    date: '2026.12',
    tag: '项目',
    title: '优化农芯智联 Web 控制台与硬件终端',
    desc: 'Web 控制台优化前端页面布局，新增功能；硬件终端更新设备固件，改用PCB板设计',
  },
  {
    date: '2026.12',
    tag: '站点',
    title: '音乐播放器支持跨页面播放与悬浮小卡片',
    desc: '播放状态改为全局管理，切换页面不中断播放；离开喜好页后展示可拖拽悬浮卡片，支持播放控制、进度调节、展开收起与贴边停靠。',
  },
  {
    date: '2026.12',
    tag: '站点',
    title: '补全站点图标与 PWA 清单，整理静态资源目录',
    desc: '补充各尺寸 favicon、apple-touch-icon 与 manifest.webmanifest；public 资源按 icons、images、files、music、projects 分类存放并同步更新引用路径。',
  },
  {
    date: '2026.12',
    tag: '站点',
    title: '开发分组新增 CrewAI 站点',
    desc: '在常用站点开发分组中加入 CrewAI，方便访问开源多智能体平台。',
  },
  {
    date: '2026.12',
    tag: '站点',
    title: '常用站点扩充并新增工具分组',
    desc: '新增 Vue 文档、ChatGPT、Kimi、掘金、力扣、知乎、飞书等站点，补充各站点图标，并新增 AI 编程工具分组。',
  },
  {
    date: '2026.12',
    tag: '站点',
    title: '首页新增快捷搜索与最近动态',
    desc: '支持本地搜索项目、工具、文章与页面，提供键盘快捷操作；新增独立的更新日志页面。',
  },
  {
    date: '2026.12',
    tag: '站点',
    title: '关于、作品、联系、工具、喜好与 404 页面完成改版',
    desc: '统一全站视觉与 1400px 内容宽度，重做各页面布局，作品页支持分类筛选与多语言展示。',
  },
  {
    date: '2026.12',
    tag: '项目',
    title: '项目详情支持多图画廊与大图预览',
    desc: '项目图片改为数组配置，详情页按原始比例等高排布多张图片，并支持点击放大与左右切换。',
  },
  {
    date: '2026.11',
    tag: '项目',
    title: '新增 Mini Agent 桌面应用',
    desc: '基于 Electron + FastAPI 的桌面应用，支持工作区文件操作、命令执行与 MCP 工具接入，危险操作需审批并提供 diff 视图。',
  },
  {
    date: '2026.07',
    tag: '项目',
    title: '智径课堂正式上线',
    desc: '完成多智能体编排、RAG 知识增强与个性化学习闭环，站点部署上线。',
  },
  {
    date: '2026.04',
    tag: '项目',
    title: '农芯智联完成 MVP',
    desc: '完成 ESP32 硬件终端、Flask 后端服务与 Vue.js Web 控制台的端到端物联网监测系统。',
  },
]

export const sortedUpdates = [...updates].sort((a, b) => b.date.localeCompare(a.date))
