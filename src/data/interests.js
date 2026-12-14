// 音乐：src 填音频地址（推荐放到 public/music/ 下，如 '/music/song.mp3'），cover 可填封面图地址
// 其余分类统一为图文卡片：cover 填图片地址（推荐放到 public/games/、public/images/ 下），desc 为介绍，tags 为可选标签
// 每个分类独立为一个分组，可按同样格式复制新增，修改 group、unit 与 items 即可
export const interests = [
  {
    group: '音乐',
    type: 'music',
    unit: '首',
    items: [
      {
        title: '（歌曲名占位）',
        artist: '（音乐人占位）',
        cover: '',
        src: '',
      },
    ],
  },
  {
    group: '游戏',
    type: 'cards',
    unit: '款',
    items: [
      {
        title: '（游戏名占位）',
        tags: ['（类型占位）'],
        cover: '',
        desc: '（游戏介绍占位）',
      },
    ],
  },
  {
    group: '动漫',
    type: 'cards',
    unit: '部',
    items: [
      { title: '（名称占位）', tags: ['（标签占位）'], cover: '', desc: '（介绍占位）' },
      { title: '（名称占位）', tags: ['（标签占位）'], cover: '', desc: '（介绍占位）' },
      { title: '（名称占位）', tags: ['（标签占位）'], cover: '', desc: '（介绍占位）' },
    ],
  },
]
