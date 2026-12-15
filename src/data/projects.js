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
    language: 'TypeScript',
    languageColor: '#3178c6',
    tags: ['Vue 3', 'FastAPI', 'LangGraph', 'Milvus', 'Neo4j'],
    // 支持多张图片，按顺序展示；仅一张时显示为单张大图
    images: ['../projects/pathwise.png', '../projects/pathwise-1.png', '../projects/pathwise-2.png', '../projects/pathwise-3.png'],
    year: '2026',
    links: { github: 'https://github.com/ACYok/pathwise', demo: 'http://pathwise.jiangyijiu.cn' },
  },
]

export function getProjectBySlug(slug) {
  return projects.find((p) => p.slug === slug)
}
