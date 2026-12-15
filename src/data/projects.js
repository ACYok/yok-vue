export const projects = [
  {
    slug: 'pathwise',
    name: '智径课堂',
    category: 'AI 应用',
    summary: '基于 LangGraph 多智能体与 RAG 知识库的 AI Native 个性化学习系统，支持学习路径规划、多模态资源生成与自适应评估。',
    description: '面向高校教育场景的 AI Native 学习系统，基于 LangGraph 搭建多智能体协同架构，结合 RAG 知识库与知识图谱，实现个性化学习路径规划、多模态资源生成与自适应学习评估，支持多课程隔离与全链路流式交互。',
    role: '负责多智能体编排与统一 Agent 基类、RAG 知识增强链路、个性化学习闭环及多课程社区体系；设计基于 LangGraph 的事件总线与 13 个 Agent 协作流程，接入 Milvus 向量检索与 Neo4j 知识图谱，并实现 SSE 实时编排看板。',
    highlights: [
      'LangGraph 编排 13 个 Agent，支持分阶段执行、失败自动重试与 SSE 实时状态推送',
      '教材 PDF/PPT 经 MinerU 结构化解析后写入 Milvus，按 course_id 分区隔离，并结合 Neo4j 构建知识图谱',
      '融合学习者画像、知识图谱与 BKT 掌握度的路径规划，以及 DQN 强化学习路径规划实验模块',
      '项目获第 15 届“中国软件杯”大学生软件设计大赛国家三等奖',
    ],
    languages: [
      { name: 'Python', color: '#3572A5' },
      { name: 'Vue', color: '#41b883' },
      { name: 'TypeScript', color: '#3178c6' },
    ],
    tags: ['Vue 3', 'FastAPI', 'LangGraph', 'Milvus', 'Neo4j'],
    // 支持多张图片，按顺序展示；仅一张时显示为单张大图
    images: ['../projects/pathwise.png', '../projects/pathwise-1.png', '../projects/pathwise-2.png', '../projects/pathwise-3.png'],
    year: '2026',
    links: { github: 'https://github.com/ACYok/pathwise', demo: 'http://pathwise.jiangyijiu.cn' },
  },
  {
    slug: 'agent',
    name: 'Mini Agent',
    category: 'AI 应用',
    summary: '从零手写 Agent 原理的 Python 项目，包含 CLI 命令行与 Electron + React 桌面工作助手，支持工具调用、工作区操作、命令执行与 MCP 工具接入。',
    description: '一个从零手写、用于学习 Agent 原理的项目，包含 CLI 与桌面两个可运行形态。CLI 版是 Python 命令行 Agent，手写 tool-use 循环并内置计算器与查时间工具；桌面版使用 Electron + React，通过 stdio JSONL 驱动同一套 Python Agent 核心，支持工作区文件操作、命令执行与 MCP 工具接入（危险操作需审批），并提供审批 diff 视图与三档主题。项目不依赖任何 Agent 框架，核心循环、工具协议与消息转换均为手写实现。',
    role: '负责整体架构与核心开发：设计 Python Agent 核心循环、工具协议与消息转换；实现 CLI 与桌面端桥接（stdio JSONL）、会话存储、文件与命令工具、MCP 客户端、审批机制，以及 Electron + React 桌面界面。',
    highlights: [
      '手写 tool-use 循环、工具协议与消息转换，不依赖任何 Agent 框架',
      'CLI 版提供 Python 命令行 Agent，内置计算器与查时间工具',
      '桌面版使用 Electron + React，通过 stdio JSONL 驱动同一套 Python Agent 核心',
      '支持工作区文件操作、命令执行与 MCP 工具接入，危险操作需审批并提供 diff 视图',
      '支持亮色 / 深色 / 跟随系统三档主题，会话历史使用 SQLite 持久化',
    ],
    languages: [
      { name: 'Python', color: '#3572A5' },
      { name: 'TypeScript', color: '#3178c6' },
    ],
    tags: ['Python', 'Electron', 'React', 'MCP'],
    images: ['../projects/agent.jpg', '../projects/agent-1.jpg'],
    year: '2026',
    links: { github: 'https://github.com/ACYok/agent', demo: '' },
  },
  {
    slug: 'nongxin-smartlink',
    name: '农芯智联',
    category: '物联网',
    summary:'一套面向农业温室/大棚场景的端到端物联网监测系统，由 ESP32 硬件终端、Flask 后端服务 与 Web 可视化控制台 三部分组成，实现环境数据的采集、上报、存储、告警与可视化分析。',
    description:'一套面向农业温室/大棚场景的端到端物联网监测系统，由 ESP32 硬件终端、Flask 后端服务 与 Web 可视化控制台 三部分组成，实现环境数据的采集、上报、存储、告警与可视化分析。硬件终端通过传感器采集温湿度、光照强度、土壤水分等环境数据，并通过 Wi-Fi 将数据发送至后端服务；后端服务使用 Flask 框架处理数据请求，存储在 MySQL 数据库中，并提供 RESTful API 接口供前端调用；Web 控制台使用 Vue.js 构建，提供实时数据展示、历史数据查询、告警通知和设备管理功能。',
    role:'负责整体系统设计与核心开发：设计硬件终端的数据采集与传输方案，实现 Flask 后端服务的数据处理与存储逻辑，以及 Vue.js 前端控制台的实时数据展示与告警功能。',
    highlights:[
      'ESP32 硬件终端通过传感器采集环境数据，并通过 Wi-Fi 将数据发送至后端服务',
      'Flask 后端服务处理数据请求，存储在 MySQL 数据库中，并提供 RESTful API 接口',
      'Web 控制台使用 Vue.js 构建，提供实时数据展示、历史数据查询、告警通知和设备管理功能',
      '实现了端到端的物联网监测系统，适用于农业温室/大棚场景',
    ],
    languages:[
      { name: 'Python', color: '#3572A5' },
      { name: 'Vue', color: '#41b883' },
      { name: 'C++', color: '#f34b7d' },
    ],
    tags:['IoT','Flask','Vue.js','ESP32'],
    images:['../projects/smartlink.jpg','../projects/smartlink-1.jpg','../projects/smartlink-2.jpg','../projects/smartlink-3.jpg'],
    year:'2026',
    links:{ github:'https://github.com/ACYok/nongxin-smartlink', demo: '' },
  },
]

export function getProjectBySlug(slug) {
  return projects.find((p) => p.slug === slug)
}
