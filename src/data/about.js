export const about = {
  meta: ['计算机科学与技术 · 2023 级', '方向：全栈开发与 AI 应用工程化'],
  intro: [
    '我是蒋峰，张家界学院计算机科学与技术专业 2023 级本科生，专注于全栈开发与 AI 应用工程化。习惯把业务需求拆解成可落地的技术方案，也乐于在 CSDN 记录实践与思考。',
    '后端以 Python / FastAPI 为主，前端使用 Vue 3 / React + TypeScript；AI 方向有 RAG 检索增强、LangGraph 多智能体编排、向量数据库与知识图谱的实践经验，也做过工具调用、流式输出与多模态解析等工程落地。',
    '曾在企业参与 AI 应用开发实习，参与 AI 合同全生命周期管理平台与自研对话式 Agent 桌面端开发；独立开发的「智径课堂」获第 15 届中国软件杯国家三等奖，并获多项中国大学生计算机设计大赛省级奖项。',
  ],
  skills: [
    { group: '前端', items: ['Vue 2 / Vue 3', 'React', 'TypeScript', 'Pinia', 'Ant Design Vue', 'UniApp', 'ECharts'] },
    { group: '后端', items: ['Python', 'FastAPI', 'Flask / Django', 'Java', 'Spring Boot', 'SQLAlchemy', 'MySQL', 'Redis', 'SQLite'] },
    { group: 'AI 应用', items: ['LangChain / LangGraph', 'RAG', 'Milvus', 'Qdrant', 'Neo4j', 'Tool Calling', 'MCP', 'Prompt Engineering', 'SSE'] },
    { group: '工具链', items: ['Electron', 'Vite', 'Docker Compose', 'Git', 'Postman'] },
  ],
  timeline: [
    {
      time: '2026.09 — 2026.12',
      title: '广州数极人工智能技术有限公司 · AI 应用开发实习生',
      desc: '参与自研桌面 Agent（Electron 直连 DSH 运行时）、AI 合同全生命周期平台 v2.0 与合同审查 MCP server 开发，负责合同 AI 解析流水线、法规 RAG、提醒待办引擎及多租户权限等模块。',
    },
    {
      time: '2023.09 — 2027.06',
      title: '张家界学院 · 计算机科学与技术（本科）',
      desc: '主修 Java、数据结构与算法、数据库、Python 等课程；自学 Spring Boot、Vue 技术栈与大模型应用工程化，获中国软件杯国家三等奖及多项计算机设计大赛省级奖项。',
    },
  ],
  // 奖项：work 为对应作品名；link 可填站内路径（如 /works/ai-knowledge-base）或外部完整链接，留空则卡片不可点击
  awards: [
    {
      time: '2026.08',
      title: '第 15 届“中国软件杯”大学生软件设计大赛',
      level: '国家三等奖',
      work: '智径课堂——基于大模型的个性化资源生成与学习多智能体系统',
      link: '/works/pathwise',
    },
    { time: '2026.06', title: '第十九届中国大学生计算机设计大赛', track: '物联网应用类', level: '省级二等奖', work: '农芯智联', link: '/works/nongxin-smartlink' },
    { time: '2025.06', title: '第十八届中国大学生计算机设计大赛', track: '软件应用与开发类', level: '省级三等奖', work: '睿医慧管-AIot医疗数据智能管理系统'},
    { time: '2025.06', title: '第十八届中国大学生计算机设计大赛', track: '人工智能实践赛', level: '省级二等奖', work: '基于低压吸附超声波探伤爬壁机器人的智慧控制平台', link: '/works/wallcheck' },
    { time: '2024.06', title: '第十七届中国大学生计算机设计大赛', track: '软件应用与开发类', level: '省级二等奖', work: '智引医途', link: '/works/MediGuide' },
    { time: '2024.06', title: '第十七届中国大学生计算机设计大赛', track: '人工智能实践赛', level: '省级二等奖', work: '基于大模型的服务机器人', link:'' },
    { time: '2024.04', title: '第十四届蓝桥杯全国软件赛',track:'个人赛', level: '省级三等奖', work: '', link: '' },
  ],
  now: '近期在持续推进桌面 Agent 项目，打磨工具调用、MCP 接入与交互细节；同时整理「智径课堂」多智能体学习系统的项目沉淀。持续关注大模型 Agent、RAG 与 AI 原生应用，并在 CSDN 记录实践与思考。',
}
